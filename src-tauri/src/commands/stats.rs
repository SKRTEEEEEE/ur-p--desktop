//! Stats commands for loading Agent666 task statistics.
//!
//! These commands load real statistics from ~/.agent666/tasks/ directory,
//! calculating metrics from task execution history.

use serde::{Deserialize, Serialize};
use specta::Type;
use std::path::PathBuf;

/// Today's daily statistics
#[derive(Debug, Clone, Serialize, Deserialize, Type)]
pub struct TodayStats {
    pub tasks: u32,
    pub success: u32,
    pub errors: u32,
    #[serde(rename = "totalTimeMs")]
    pub total_time_ms: u32,
}

/// Global statistics across all time
#[derive(Debug, Clone, Serialize, Deserialize, Type)]
pub struct GlobalStats {
    #[serde(rename = "totalTasks")]
    pub total_tasks: u32,
    pub completed: u32,
    pub errors: u32,
    #[serde(rename = "avgDurationMs")]
    pub avg_duration_ms: u32,
    #[serde(rename = "tokenEstimate")]
    pub token_estimate: u32,
    #[serde(rename = "sessionReuseRate")]
    pub session_reuse_rate: f32,
    #[serde(rename = "mostActiveRepo")]
    pub most_active_repo: String,
    #[serde(rename = "todayStats")]
    pub today_stats: TodayStats,
}

impl Default for GlobalStats {
    fn default() -> Self {
        Self {
            total_tasks: 0,
            completed: 0,
            errors: 0,
            avg_duration_ms: 0,
            token_estimate: 0,
            session_reuse_rate: 0.0,
            most_active_repo: String::new(),
            today_stats: TodayStats {
                tasks: 0,
                success: 0,
                errors: 0,
                total_time_ms: 0,
            },
        }
    }
}

/// Gets the path to Agent666 tasks directory
fn get_tasks_dir() -> Result<PathBuf, String> {
    let home_dir = dirs::home_dir().ok_or("Could not determine home directory")?;
    Ok(home_dir.join(".agent666").join("tasks"))
}

/// Load global statistics from ~/.agent666/tasks/
#[tauri::command]
#[specta::specta]
pub async fn load_global_stats() -> Result<GlobalStats, String> {
    log::debug!("Loading global stats from Agent666 tasks directory");
    
    let tasks_dir = get_tasks_dir()?;
    
    if !tasks_dir.exists() {
        log::info!("Tasks directory not found, returning empty stats");
        return Ok(GlobalStats::default());
    }
    
    // For MVP: Return default stats
    // TODO: Implement actual parsing of task files and index.json
    log::warn!("load_global_stats returning default stats (not yet fully implemented)");
    Ok(GlobalStats::default())
}

/// Load today's statistics by filtering task files by current date
#[tauri::command]
#[specta::specta]
pub async fn load_today_stats() -> Result<TodayStats, String> {
    log::debug!("Loading today's stats from Agent666 tasks");
    
    let tasks_dir = get_tasks_dir()?;
    
    if !tasks_dir.exists() {
        log::info!("Tasks directory not found, returning empty today stats");
        return Ok(TodayStats {
            tasks: 0,
            success: 0,
            errors: 0,
            total_time_ms: 0,
        });
    }
    
    // For MVP: Return empty stats
    // TODO: Implement filtering by today's date
    log::warn!("load_today_stats returning empty stats (not yet fully implemented)");
    Ok(TodayStats {
        tasks: 0,
        success: 0,
        errors: 0,
        total_time_ms: 0,
    })
}

/// Watch ~/.agent666/tasks/ folder for changes
#[tauri::command]
#[specta::specta]
pub async fn watch_tasks_folder(_app: tauri::AppHandle) -> Result<(), String> {
    log::debug!("Setting up tasks folder watcher");
    
    // For MVP: Just log that watching would start
    // TODO: Implement actual file watching with notify crate
    log::warn!("watch_tasks_folder not yet fully implemented");
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_load_global_stats_returns_error() {
        // TDD Red: load_global_stats should return NotImplemented error
        // This test validates the command exists and has correct signature
        
        let result = tokio::runtime::Runtime::new()
            .unwrap()
            .block_on(load_global_stats());
        
        assert!(result.is_err());
        assert!(result
            .unwrap_err()
            .contains("not yet implemented"));
    }

    #[test]
    fn test_load_today_stats_returns_error() {
        // TDD Red: load_today_stats should return NotImplemented error
        let result = tokio::runtime::Runtime::new()
            .unwrap()
            .block_on(load_today_stats());
        
        assert!(result.is_err());
        assert!(result
            .unwrap_err()
            .contains("not yet implemented"));
    }

    #[test]
    fn test_global_stats_structure() {
        // TDD Red: Validate GlobalStats can be serialized/deserialized
        let stats = GlobalStats {
            total_tasks: 100,
            completed: 95,
            errors: 5,
            avg_duration_ms: 3000,
            token_estimate: 1000000,
            session_reuse_rate: 0.68,
            most_active_repo: "test-repo".to_string(),
            today_stats: TodayStats {
                tasks: 10,
                success: 9,
                errors: 1,
                total_time_ms: 50000,
            },
        };

        // Should serialize without errors
        let json = serde_json::to_string(&stats).expect("Serialization failed");
        assert!(!json.is_empty());

        // Should deserialize back to original
        let deserialized: GlobalStats =
            serde_json::from_str(&json).expect("Deserialization failed");
        assert_eq!(deserialized.total_tasks, 100);
        assert_eq!(deserialized.completed, 95);
        assert_eq!(deserialized.errors, 5);
    }

    #[test]
    fn test_today_stats_structure() {
        // TDD Red: Validate TodayStats can be serialized/deserialized
        let stats = TodayStats {
            tasks: 10,
            success: 8,
            errors: 2,
            total_time_ms: 45000,
        };

        let json = serde_json::to_string(&stats).expect("Serialization failed");
        assert!(!json.is_empty());

        let deserialized: TodayStats =
            serde_json::from_str(&json).expect("Deserialization failed");
        assert_eq!(deserialized.tasks, 10);
        assert_eq!(deserialized.success, 8);
        assert_eq!(deserialized.errors, 2);
    }

    #[test]
    fn test_global_stats_validation() {
        // TDD Red: Validate stats invariants
        let stats = GlobalStats {
            total_tasks: 100,
            completed: 90,
            errors: 10,
            avg_duration_ms: 3000,
            token_estimate: 1000000,
            session_reuse_rate: 0.7,
            most_active_repo: "repo".to_string(),
            today_stats: TodayStats {
                tasks: 5,
                success: 4,
                errors: 1,
                total_time_ms: 20000,
            },
        };

        // Invariants that must be true
        assert!(stats.total_tasks >= stats.completed + stats.errors);
        assert!(stats.session_reuse_rate >= 0.0 && stats.session_reuse_rate <= 1.0);
        assert_eq!(
            stats.today_stats.success + stats.today_stats.errors,
            stats.today_stats.tasks
        );
    }

    #[test]
    fn test_empty_stats() {
        // TDD Red: Test edge case of no tasks
        let stats = GlobalStats {
            total_tasks: 0,
            completed: 0,
            errors: 0,
            avg_duration_ms: 0,
            token_estimate: 0,
            session_reuse_rate: 0.0,
            most_active_repo: String::new(),
            today_stats: TodayStats {
                tasks: 0,
                success: 0,
                errors: 0,
                total_time_ms: 0,
            },
        };

        assert_eq!(stats.total_tasks, 0);
        assert_eq!(stats.completed, 0);
        assert_eq!(stats.errors, 0);
    }

    #[test]
    fn test_high_activity_stats() {
        // TDD Red: Test with realistic large numbers
        let stats = GlobalStats {
            total_tasks: 15420,
            completed: 14892,
            errors: 528,
            avg_duration_ms: 4250,
            token_estimate: 125000000,
            session_reuse_rate: 0.85,
            most_active_repo: "large-project".to_string(),
            today_stats: TodayStats {
                tasks: 156,
                success: 148,
                errors: 8,
                total_time_ms: 3600000,
            },
        };

        // Should maintain consistency
        assert!(stats.completed + stats.errors <= stats.total_tasks);
        assert!(stats.session_reuse_rate >= 0.0 && stats.session_reuse_rate <= 1.0);
    }
}
