//! Ping command for basic IPC communication verification.
//!
//! This is a simple command to verify that the Tauri IPC bridge works correctly.
//! Task: 🧩 Skeleton Tauri + React #2.1

/// Simple ping command that returns "pong".
/// Used to verify basic IPC communication between React and Rust.
#[tauri::command]
#[specta::specta]
pub fn ping() -> Result<String, String> {
    log::debug!("Ping command received");
    Ok("pong".into())
}
