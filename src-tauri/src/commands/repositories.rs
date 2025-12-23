//! Repository management commands for Agent666 integration.
//!
//! These commands interact with the Agent666 CLI backend configuration file
//! located at `~/.agent666/.agent666rc.json`.

use serde::{Deserialize, Serialize};
use specta::Type;
use std::path::PathBuf;
use std::sync::Mutex;
use std::time::Duration;
use tauri::{AppHandle, Emitter, Manager};
use notify_debouncer_full::{new_debouncer, notify::*, DebounceEventResult};

// ============================================================================
// Types for Agent666 Backend Config (.agent666rc.json)
// ============================================================================

/// Full Agent666 configuration structure from `.agent666rc.json`
#[derive(Debug, Clone, Serialize, Deserialize, Type)]
pub struct Agent666Config {
    pub version: String,
    #[serde(rename = "agentCommand")]
    pub agent_command: String,
    pub repositories: Vec<Agent666Repository>,
}

impl Default for Agent666Config {
    fn default() -> Self {
        Self {
            version: "1.0.0".to_string(),
            agent_command: "agent666".to_string(),
            repositories: Vec::new(),
        }
    }
}

/// Queue item structure (both checkout and manual queues)
#[derive(Debug, Clone, Serialize, Deserialize, Type)]
pub struct QueueItem {
    #[serde(rename = "issueId")]
    pub issue_id: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub filename: Option<String>,
    #[serde(rename = "taskFile", skip_serializing_if = "Option::is_none")]
    pub task_file: Option<String>,
    #[serde(rename = "addedAt")]
    pub added_at: String,
    #[serde(rename = "branchName", skip_serializing_if = "Option::is_none")]
    pub branch_name: Option<String>,
    #[serde(rename = "type", skip_serializing_if = "Option::is_none")]
    pub queue_type: Option<String>,
}

/// Repository structure from Agent666 backend
#[derive(Debug, Clone, Serialize, Deserialize, Type)]
pub struct Agent666Repository {
    pub id: String,
    pub path: String,
    pub name: String,
    pub status: String, // 'idle' | 'working' | 'pending' | 'error'
    #[serde(rename = "workMode")]
    pub work_mode: String, // 'auto' | 'manual'
    #[serde(rename = "githubEnabled")]
    pub github_enabled: bool,
    #[serde(rename = "checkoutQueue")]
    pub checkout_queue: Vec<QueueItem>,
    #[serde(rename = "manualQueue")]
    pub manual_queue: Vec<QueueItem>,
    #[serde(rename = "currentIssue")]
    pub current_issue: Option<RepositoryIssue>,
}

/// Current issue/task information
#[derive(Debug, Clone, Serialize, Deserialize, Type)]
pub struct RepositoryIssue {
    pub id: String,
    pub title: String,
}

// ============================================================================
// Frontend Types (for UI consumption)
// ============================================================================

/// Repository structure for frontend consumption
/// Simplified and mapped from Agent666Repository
#[derive(Debug, Clone, Serialize, Deserialize, Type)]
pub struct FrontendRepository {
    pub id: String,
    pub name: String,
    pub path: String,
    pub status: String,
    pub mode: String,
    #[serde(rename = "queueCount")]
    pub queue_count: u32,
    #[serde(rename = "githubEnabled")]
    pub github_enabled: bool,
    #[serde(rename = "currentTask")]
    pub current_task: Option<RepositoryTask>,
}

/// Task information for frontend
#[derive(Debug, Clone, Serialize, Deserialize, Type)]
pub struct RepositoryTask {
    pub id: String,
    pub title: String,
}

// ============================================================================
// Helper Functions
// ============================================================================

/// Gets the path to the Agent666 config file (~/.agent666/.agent666rc.json)
fn get_agent666_config_path() -> std::result::Result<PathBuf, String> {
    let home_dir = dirs::home_dir().ok_or("Could not determine home directory")?;
    
    let agent666_dir = home_dir.join(".agent666");
    let config_path = agent666_dir.join(".agent666rc.json");
    
    Ok(config_path)
}

/// Ensures the .agent666 directory exists
fn ensure_agent666_dir_exists() -> std::result::Result<PathBuf, String> {
    let home_dir = dirs::home_dir().ok_or("Could not determine home directory")?;
    let agent666_dir = home_dir.join(".agent666");
    
    if !agent666_dir.exists() {
        std::fs::create_dir_all(&agent666_dir)
            .map_err(|e| format!("Failed to create .agent666 directory: {e}"))?;
        log::info!("Created .agent666 directory at {agent666_dir:?}");
    }
    
    Ok(agent666_dir)
}

/// Maps Agent666Repository to FrontendRepository
fn map_to_frontend_repo(repo: Agent666Repository) -> FrontendRepository {
    FrontendRepository {
        id: repo.id,
        name: repo.name,
        path: repo.path,
        status: repo.status,
        mode: repo.work_mode,
        queue_count: (repo.checkout_queue.len() + repo.manual_queue.len()) as u32,
        github_enabled: repo.github_enabled,
        current_task: repo.current_issue.map(|issue| RepositoryTask {
            id: issue.id,
            title: issue.title,
        }),
    }
}

/// Maps FrontendRepository back to Agent666Repository
/// Note: This preserves queue arrays (doesn't reconstruct them from count)
fn map_from_frontend_repo(frontend: FrontendRepository, existing_queues: Option<(Vec<QueueItem>, Vec<QueueItem>)>) -> Agent666Repository {
    let (checkout_queue, manual_queue) = existing_queues.unwrap_or_default();
    
    Agent666Repository {
        id: frontend.id,
        name: frontend.name,
        path: frontend.path,
        status: frontend.status,
        work_mode: frontend.mode,
        github_enabled: frontend.github_enabled,
        checkout_queue,
        manual_queue,
        current_issue: frontend.current_task.map(|task| RepositoryIssue {
            id: task.id,
            title: task.title,
        }),
    }
}

// ============================================================================
// Tauri Commands
// ============================================================================

/// Loads repositories from ~/.agent666/.agent666rc.json
#[tauri::command]
#[specta::specta]
pub async fn load_repositories(_app: AppHandle) -> std::result::Result<Vec<FrontendRepository>, String> {
    log::debug!("Loading repositories from Agent666 config");
    
    let config_path = get_agent666_config_path()?;
    
    if !config_path.exists() {
        log::info!("Agent666 config file not found, returning empty list");
        return Ok(Vec::new());
    }
    
    let contents = std::fs::read_to_string(&config_path).map_err(|e| {
        log::error!("Failed to read Agent666 config: {e}");
        format!("Failed to read config file: {e}")
    })?;
    
    let config: Agent666Config = serde_json::from_str(&contents).map_err(|e| {
        log::error!("Failed to parse Agent666 config: {e}");
        format!("Failed to parse config file: {e}")
    })?;
    
    let frontend_repos: Vec<FrontendRepository> = config
        .repositories
        .into_iter()
        .map(map_to_frontend_repo)
        .collect();
    
    log::info!("Successfully loaded {} repositories", frontend_repos.len());
    Ok(frontend_repos)
}

/// Saves repositories to ~/.agent666/.agent666rc.json
#[tauri::command]
#[specta::specta]
pub async fn save_repositories(
    _app: AppHandle,
    repositories: Vec<FrontendRepository>,
) -> std::result::Result<(), String> {
    log::debug!("Saving {} repositories to Agent666 config", repositories.len());
    
    ensure_agent666_dir_exists()?;
    let config_path = get_agent666_config_path()?;
    
    // Load existing config to preserve queues and other fields
    let mut config = if config_path.exists() {
        let contents = std::fs::read_to_string(&config_path).map_err(|e| {
            log::error!("Failed to read existing config: {e}");
            format!("Failed to read existing config: {e}")
        })?;
        
        serde_json::from_str::<Agent666Config>(&contents).unwrap_or_default()
    } else {
        Agent666Config::default()
    };
    
    // Map frontend repos back to backend format, preserving existing queues
    config.repositories = repositories
        .into_iter()
        .map(|frontend| {
            // Try to find existing repo to preserve queues
            let existing_queues = config.repositories.iter()
                .find(|r| r.id == frontend.id)
                .map(|r| (r.checkout_queue.clone(), r.manual_queue.clone()));
            
            map_from_frontend_repo(frontend, existing_queues)
        })
        .collect();
    
    let json_content = serde_json::to_string_pretty(&config).map_err(|e| {
        log::error!("Failed to serialize config: {e}");
        format!("Failed to serialize config: {e}")
    })?;
    
    // Atomic write: temp file + rename
    let temp_path = config_path.with_extension("tmp");
    
    std::fs::write(&temp_path, json_content).map_err(|e| {
        log::error!("Failed to write config file: {e}");
        format!("Failed to write config file: {e}")
    })?;
    
    if let Err(rename_err) = std::fs::rename(&temp_path, &config_path) {
        log::error!("Failed to finalize config file: {rename_err}");
        let _ = std::fs::remove_file(&temp_path);
        return Err(format!("Failed to finalize config file: {rename_err}"));
    }
    
    log::info!("Successfully saved repositories to {config_path:?}");
    Ok(())
}

/// Selects a repository by ID (saves selection to config)
#[tauri::command]
#[specta::specta]
pub async fn select_repository(
    _app: AppHandle,
    repository_id: String,
) -> std::result::Result<(), String> {
    log::debug!("Selecting repository: {repository_id}");
    
    // For now, this is a no-op. Selection state could be persisted to preferences
    // or to the Agent666 config if the backend supports it.
    // The UI will manage selection state in the Zustand store.
    
    log::info!("Repository selected: {repository_id}");
    Ok(())
}

/// Gets repository-specific configuration from agent666.json in the repo directory
#[tauri::command]
#[specta::specta]
pub async fn get_repository_config(
    _app: AppHandle,
    repository_path: String,
) -> std::result::Result<Option<String>, String> {
    log::debug!("Getting config for repository at: {repository_path}");
    
    let repo_path = PathBuf::from(&repository_path);
    let config_path = repo_path.join("agent666.json");
    
    if !config_path.exists() {
        log::debug!("No agent666.json found at {config_path:?}");
        return Ok(None);
    }
    
    let contents = std::fs::read_to_string(&config_path).map_err(|e| {
        log::error!("Failed to read agent666.json: {e}");
        format!("Failed to read repository config: {e}")
    })?;
    
    log::info!("Successfully loaded config for repository at {repository_path}");
    Ok(Some(contents))
}

/// Initialize file watcher for Agent666 config changes
/// 
/// This function sets up a file watcher on ~/.agent666/.agent666rc.json
/// and emits a 'repositories-changed' event whenever the file is modified.
/// Must be called during app setup, not as a Tauri command.
pub fn init_repositories_watcher(app: &AppHandle) -> std::result::Result<(), String> {
    log::info!("Initializing file watcher for Agent666 config");
    
    let config_path = get_agent666_config_path()?;
    let config_dir = config_path.parent().ok_or("Invalid config path")?.to_path_buf();
    
    // Ensure the directory exists before watching
    if !config_dir.exists() {
        log::warn!("Agent666 config directory doesn't exist yet, creating it");
        ensure_agent666_dir_exists()?;
    }
    
    // Clone app handle for the event handler
    let app_clone = app.clone();
    
    // Create debounced watcher (300ms debounce)
    let mut debouncer = new_debouncer(
        Duration::from_millis(300),
        None,
        move |result: DebounceEventResult| {
            match result {
                Ok(events) => {
                    for event in events {
                        if event.paths.iter().any(|p| p.ends_with(".agent666rc.json")) {
                            log::info!("Agent666 config file changed, emitting event");
                            
                            // Emit event to frontend
                            if let Err(e) = app_clone.emit("repositories-changed", ()) {
                                log::error!("Failed to emit repositories-changed event: {e}");
                            }
                            
                            // Only emit once per batch
                            break;
                        }
                    }
                }
                Err(errors) => {
                    for error in errors {
                        log::error!("File watcher error: {error:?}");
                    }
                }
            }
        },
    )
    .map_err(|e| format!("Failed to create file watcher: {e}"))?;
    
    // Watch the config directory (not the file directly, as it might not exist yet)
    debouncer
        .watcher()
        .watch(&config_dir, RecursiveMode::NonRecursive)
        .map_err(|e| format!("Failed to watch config directory: {e}"))?;
    
    log::info!("File watcher started for {config_dir:?}");
    
    // Keep the debouncer alive by storing it in app state
    // This prevents it from being dropped and stopping the watch
    app.manage(Mutex::new(debouncer));
    
    Ok(())
}
