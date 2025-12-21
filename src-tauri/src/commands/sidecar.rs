//! Sidecar process management and communication.
//!
//! This module handles spawning and communicating with the Go sidecar process
//! via JSON-RPC 2.0 over stdin/stdout.
//!
//! Task: 🧩 Integración Tauri ↔ Sidecar #2.3

use serde::{Deserialize, Serialize};
use std::io::{BufRead, BufReader, Write};
use std::path::PathBuf;
use std::process::{Child, Command, Stdio};
use std::sync::{atomic::AtomicU64, atomic::Ordering, Mutex};
use tauri::Manager;

/// JSON-RPC 2.0 request structure
#[derive(Debug, Serialize)]
pub struct JsonRpcRequest {
    pub jsonrpc: String,
    pub method: String,
    pub id: u64,
}

/// JSON-RPC 2.0 response structure
#[derive(Debug, Deserialize)]
pub struct JsonRpcResponse {
    pub jsonrpc: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub result: Option<serde_json::Value>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub error: Option<JsonRpcError>,
    #[allow(dead_code)]
    pub id: u64,
}

/// JSON-RPC 2.0 error structure
#[derive(Debug, Deserialize)]
pub struct JsonRpcError {
    pub code: i32,
    pub message: String,
}

/// Global sidecar process handle (protected by mutex for thread safety)
static SIDECAR_PROCESS: Mutex<Option<SidecarHandle>> = Mutex::new(None);

/// Global request ID counter for JSON-RPC requests
static REQUEST_ID: AtomicU64 = AtomicU64::new(1);

/// Handle to the running sidecar process
struct SidecarHandle {
    child: Child,
}

/// Sends a JSON-RPC request to the sidecar and waits for response.
///
/// # Arguments
/// * `method` - The JSON-RPC method name to call
/// * `id` - Unique request ID
///
/// # Returns
/// * `Ok(String)` - The result from the JSON-RPC response
/// * `Err(String)` - Error if sidecar is not running or JSON-RPC error occurs
pub fn send_jsonrpc_request(method: &str, id: u64) -> Result<String, String> {
    let mut process_guard = SIDECAR_PROCESS
        .lock()
        .map_err(|e| format!("Failed to lock sidecar process: {e}"))?;

    let handle = process_guard
        .as_mut()
        .ok_or("Sidecar process not running")?;

    // Construct JSON-RPC request
    let request = JsonRpcRequest {
        jsonrpc: "2.0".to_string(),
        method: method.to_string(),
        id,
    };

    let request_json = serde_json::to_string(&request)
        .map_err(|e| format!("Failed to serialize JSON-RPC request: {e}"))?;

    // Write request to sidecar's stdin
    let stdin = handle
        .child
        .stdin
        .as_mut()
        .ok_or("Failed to access sidecar stdin")?;

    writeln!(stdin, "{request_json}")
        .map_err(|e| format!("Failed to write to sidecar stdin: {e}"))?;

    stdin
        .flush()
        .map_err(|e| format!("Failed to flush sidecar stdin: {e}"))?;

    // Read response from sidecar's stdout
    let stdout = handle
        .child
        .stdout
        .as_mut()
        .ok_or("Failed to access sidecar stdout")?;

    let mut reader = BufReader::new(stdout);
    let mut response_line = String::new();

    reader
        .read_line(&mut response_line)
        .map_err(|e| format!("Failed to read from sidecar stdout: {e}"))?;

    // Parse JSON-RPC response
    let response: JsonRpcResponse = serde_json::from_str(&response_line)
        .map_err(|e| format!("Failed to parse JSON-RPC response: {e}"))?;

    // Verify JSON-RPC version
    if response.jsonrpc != "2.0" {
        return Err(format!("Invalid JSON-RPC version: {}", response.jsonrpc));
    }

    // Check for JSON-RPC error
    if let Some(error) = response.error {
        return Err(format!(
            "JSON-RPC error ({}): {}",
            error.code, error.message
        ));
    }

    // Extract result
    let result = response
        .result
        .ok_or("JSON-RPC response missing result field")?;

    result
        .as_str()
        .map(|s| s.to_string())
        .ok_or_else(|| format!("Expected string result, got: {result}"))
}

/// Spawns the sidecar process and initializes communication.
///
/// # Arguments
/// * `app_handle` - Tauri app handle to resolve sidecar binary path
///
/// # Returns
/// * `Ok(())` - Sidecar spawned successfully
/// * `Err(String)` - Error if sidecar binary not found or failed to start
pub fn init_sidecar(app_handle: &tauri::AppHandle) -> Result<(), String> {
    log::info!("🚀 Attempting to initialize sidecar process...");
    
    let mut process_guard = SIDECAR_PROCESS
        .lock()
        .map_err(|e| format!("Failed to lock sidecar process: {e}"))?;

    // Check if sidecar is already running
    if process_guard.is_some() {
        log::info!("✅ Sidecar already running");
        return Ok(());
    }

    // Determine sidecar binary path
    // In development: services/sidecar/cmd/urp-sidecar/test-urp-sidecar
    // In production: bundled resource (future implementation)
    log::debug!("Resolving sidecar binary path...");
    let sidecar_path = if cfg!(debug_assertions) {
        // Development path - relative to Cargo manifest directory
        // In dev, we're in apps/desktop-tauri/src-tauri, need to go to monorepo root
        let manifest_dir = std::env::var("CARGO_MANIFEST_DIR")
            .map_err(|e| format!("Failed to get CARGO_MANIFEST_DIR: {e}"))?;
        
        let src_tauri_dir = PathBuf::from(manifest_dir);
        log::debug!("CARGO_MANIFEST_DIR: {}", src_tauri_dir.display());
        
        // Go up from src-tauri/ -> desktop-tauri/ -> apps/ -> ur-p/
        let project_root = src_tauri_dir
            .parent() // desktop-tauri/
            .and_then(|p| p.parent()) // apps/
            .and_then(|p| p.parent()) // ur-p/
            .ok_or("Failed to resolve monorepo root")?;
        
        log::debug!("Monorepo root: {}", project_root.display());

        #[cfg(target_os = "windows")]
        let binary_name = "test-urp-sidecar.exe";
        #[cfg(not(target_os = "windows"))]
        let binary_name = "test-urp-sidecar";

        let sidecar_path = project_root
            .join("services")
            .join("sidecar")
            .join("cmd")
            .join("urp-sidecar")
            .join(binary_name);
        
        log::debug!("Expected sidecar path: {}", sidecar_path.display());
        sidecar_path
    } else {
        // Production: use bundled sidecar binary from resources
        let resource_dir = app_handle
            .path()
            .resource_dir()
            .map_err(|e| format!("Failed to get resource dir: {e}"))?;

        #[cfg(target_os = "windows")]
        let binary_name = "urp-sidecar.exe";
        #[cfg(not(target_os = "windows"))]
        let binary_name = "urp-sidecar";

        resource_dir.join("binaries").join(binary_name)
    };

    // Verify sidecar binary exists
    log::debug!("Checking if sidecar binary exists at: {}", sidecar_path.display());
    if !sidecar_path.exists() {
        let err_msg = format!("❌ Sidecar binary not found at: {}", sidecar_path.display());
        log::error!("{}", err_msg);
        return Err(err_msg);
    }

    log::info!("✅ Sidecar binary found, spawning process...");
    
    // Spawn sidecar process with stdin/stdout pipes
    let child = Command::new(&sidecar_path)
        .stdin(Stdio::piped())
        .stdout(Stdio::piped())
        .stderr(Stdio::inherit()) // Inherit stderr for debugging
        .spawn()
        .map_err(|e| {
            let err_msg = format!("❌ Failed to spawn sidecar process: {e}");
            log::error!("{}", err_msg);
            err_msg
        })?;

    log::info!("✅ Sidecar process spawned with PID: {:?}", child.id());

    // Store process handle
    *process_guard = Some(SidecarHandle { child });

    Ok(())
}

/// Shuts down the sidecar process gracefully.
#[allow(dead_code)]
pub fn shutdown_sidecar() -> Result<(), String> {
    let mut process_guard = SIDECAR_PROCESS
        .lock()
        .map_err(|e| format!("Failed to lock sidecar process: {e}"))?;

    if let Some(mut handle) = process_guard.take() {
        // Try to kill the process
        handle
            .child
            .kill()
            .map_err(|e| format!("Failed to kill sidecar process: {e}"))?;

        // Wait for process to exit
        handle
            .child
            .wait()
            .map_err(|e| format!("Failed to wait for sidecar process: {e}"))?;

        log::info!("Sidecar process terminated");
    }

    Ok(())
}

/// Tauri command that sends a ping to the sidecar via JSON-RPC.
///
/// # Returns
/// * `Ok(String)` - "pong" if sidecar responds successfully
/// * `Err(String)` - Error message if sidecar not available or RPC fails
#[tauri::command]
#[specta::specta]
pub fn sidecar_ping() -> Result<String, String> {
    let id = REQUEST_ID.fetch_add(1, Ordering::SeqCst);
    send_jsonrpc_request("ping", id)
}

#[cfg(test)]
mod tests {
    use super::*;

    /// TDD Red: Test that sidecar_ping fails when sidecar is not initialized
    #[test]
    fn test_sidecar_ping_not_initialized() {
        let result = sidecar_ping();

        assert!(result.is_err());
        let err = result.unwrap_err();
        assert!(err.contains("not running") || err.contains("Not implemented"));
    }

    /// TDD Red: Test that send_jsonrpc_request handles method name correctly
    #[test]
    fn test_send_jsonrpc_request_formats_correctly() {
        // This will fail because send_jsonrpc_request is not implemented
        let result = send_jsonrpc_request("ping", 1);

        // Should fail with "Not implemented" in Red phase
        assert!(result.is_err());
    }

    /// TDD Red: Test that init_sidecar fails when binary not found
    #[test]
    fn test_init_sidecar_binary_not_found() {
        // This will fail because init_sidecar is not implemented
        // Can't create real AppHandle in tests, so we expect failure
        // Real implementation should check for binary existence

        // For now, just verify the function exists and has correct signature
        let _ = init_sidecar;
    }

    /// TDD Red: Test that shutdown_sidecar handles non-running sidecar
    #[test]
    fn test_shutdown_sidecar_not_running() {
        let result = shutdown_sidecar();

        // Should handle gracefully - either Ok or error saying not running
        // In Red phase, returns "Not implemented"
        assert!(result.is_err());
    }

    /// TDD Red: Test JSON-RPC request structure serialization
    #[test]
    fn test_jsonrpc_request_serialization() {
        let request = JsonRpcRequest {
            jsonrpc: "2.0".to_string(),
            method: "ping".to_string(),
            id: 1,
        };

        let json = serde_json::to_string(&request).unwrap();

        assert!(json.contains(r#""jsonrpc":"2.0""#));
        assert!(json.contains(r#""method":"ping""#));
        assert!(json.contains(r#""id":1"#));
    }

    /// TDD Red: Test JSON-RPC response deserialization - success case
    #[test]
    fn test_jsonrpc_response_success_deserialization() {
        let json = r#"{"jsonrpc":"2.0","result":"pong","id":1}"#;

        let response: JsonRpcResponse = serde_json::from_str(json).unwrap();

        assert_eq!(response.jsonrpc, "2.0");
        assert!(response.result.is_some());
        assert_eq!(response.result.unwrap().as_str().unwrap(), "pong");
        assert!(response.error.is_none());
        assert_eq!(response.id, 1);
    }

    /// TDD Red: Test JSON-RPC response deserialization - error case
    #[test]
    fn test_jsonrpc_response_error_deserialization() {
        let json =
            r#"{"jsonrpc":"2.0","error":{"code":-32601,"message":"Method not found"},"id":1}"#;

        let response: JsonRpcResponse = serde_json::from_str(json).unwrap();

        assert_eq!(response.jsonrpc, "2.0");
        assert!(response.result.is_none());
        assert!(response.error.is_some());

        let error = response.error.unwrap();
        assert_eq!(error.code, -32601);
        assert_eq!(error.message, "Method not found");
    }
}
