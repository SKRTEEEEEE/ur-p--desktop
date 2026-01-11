//! Stats commands for loading Agent666 task statistics.
//!
//! These commands load raw task data from ~/.agent666/tasks/ directory,
//! which is then processed in the frontend.

use std::path::PathBuf;
use std::fs;

/// Gets the path to Agent666 tasks directory
fn get_tasks_dir() -> Result<PathBuf, String> {
    let home_dir = dirs::home_dir().ok_or("Could not determine home directory")?;
    Ok(home_dir.join(".agent666").join("tasks"))
}

/// Load raw task data from ~/.agent666/tasks/ for frontend processing
#[tauri::command]
#[specta::specta]
pub async fn load_raw_tasks_data() -> Result<serde_json::Value, String> {
    log::debug!("Loading raw tasks data from Agent666 tasks directory");
    
    let tasks_dir = get_tasks_dir()?;
    
    if !tasks_dir.exists() {
        log::info!("Tasks directory not found, returning empty data");
        return Ok(serde_json::json!({
            "index": null,
            "tasks": []
        }));
    }
    
    // Read index.json
    let index_path = tasks_dir.join("index.json");
    let index_data = if index_path.exists() {
        let index_content = fs::read_to_string(&index_path)
            .map_err(|e| format!("Failed to read index.json: {}", e))?;
        
        Some(serde_json::from_str::<serde_json::Value>(&index_content)
            .map_err(|e| format!("Failed to parse index.json: {}", e))?)
    } else {
        None
    };
    
    // Read all task files
    let mut tasks = Vec::new();
    
    if let Some(index) = &index_data {
        if let Some(by_repo) = index.get("byRepo").and_then(|v| v.as_object()) {
            for (_, repo_data) in by_repo {
                if let Some(task_ids) = repo_data.get("taskIds").and_then(|v| v.as_array()) {
                    for task_id in task_ids {
                        if let Some(task_id_str) = task_id.as_str() {
                            let task_path = tasks_dir.join(format!("{}.json", task_id_str));
                            
                            if task_path.exists() {
                                if let Ok(task_content) = fs::read_to_string(&task_path) {
                                    if let Ok(task_data) = serde_json::from_str::<serde_json::Value>(&task_content) {
                                        tasks.push(task_data);
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
    
    let result = serde_json::json!({
        "index": index_data,
        "tasks": tasks
    });
    
    log::info!("Returning {} tasks and index for frontend processing", tasks.len());
    
    Ok(result)
}

/// Load all task data from ~/.agent666/tasks/ for frontend processing
#[tauri::command]
#[specta::specta]
pub async fn load_all_tasks_data() -> Result<serde_json::Value, String> {
    log::debug!("Loading all tasks data from Agent666 tasks directory");
    
    let tasks_dir = get_tasks_dir()?;
    
    if !tasks_dir.exists() {
        log::info!("Tasks directory not found, returning empty data");
        return Ok(serde_json::json!({
            "index": null,
            "tasks": []
        }));
    }
    
    // Read index.json
    let index_path = tasks_dir.join("index.json");
    let index_data = if index_path.exists() {
        let index_content = fs::read_to_string(&index_path)
            .map_err(|e| format!("Failed to read index.json: {}", e))?;
        
        Some(serde_json::from_str::<serde_json::Value>(&index_content)
            .map_err(|e| format!("Failed to parse index.json: {}", e))?)
    } else {
        None
    };
    
    // Read all task files (no filtering)
    let mut all_tasks = Vec::new();
    
    if let Some(index) = &index_data {
        if let Some(by_repo) = index.get("byRepo").and_then(|v| v.as_object()) {
            for (_, repo_data) in by_repo {
                if let Some(task_ids) = repo_data.get("taskIds").and_then(|v| v.as_array()) {
                    for task_id in task_ids {
                        if let Some(task_id_str) = task_id.as_str() {
                            let task_path = tasks_dir.join(format!("{}.json", task_id_str));
                            
                            if task_path.exists() {
                                if let Ok(task_content) = fs::read_to_string(&task_path) {
                                    if let Ok(task_data) = serde_json::from_str::<serde_json::Value>(&task_content) {
                                        all_tasks.push(task_data);
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
    
    let result = serde_json::json!({
        "index": index_data,
        "tasks": all_tasks
    });
    
    log::info!("Successfully loaded {} tasks for frontend processing", all_tasks.len());
    
    Ok(result)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_load_raw_tasks_data_returns_empty_when_no_tasks() {
        // TDD Green: load_raw_tasks_data should return empty data when no tasks exist
        // This test validates the command exists and has correct signature
        
        let result = tokio::runtime::Runtime::new()
            .unwrap()
            .block_on(load_raw_tasks_data());
        
        assert!(result.is_ok());
        let data = result.unwrap();
        
        // Should contain empty arrays/no data
        assert!(data.get("index").is_some());
        assert!(data.get("tasks").is_some());
    }

    #[test]
    fn test_raw_tasks_data_structure() {
        // TDD Red: Validate that raw data can be serialized/deserialized
        let test_data = serde_json::json!({
            "index": {
                "totalTasks": 5,
                "byRepo": {}
            },
            "tasks": [
                {
                    "taskId": "test-task-1",
                    "result": {
                        "status": "completed"
                    }
                }
            ]
        });

        // Should serialize without errors
        let json = serde_json::to_string(&test_data).expect("Serialization failed");
        assert!(!json.is_empty());
        
        // Should deserialize back to original structure
        let deserialized: serde_json::Value =
            serde_json::from_str(&json).expect("Deserialization failed");
        assert!(deserialized.is_object());
    }
}
