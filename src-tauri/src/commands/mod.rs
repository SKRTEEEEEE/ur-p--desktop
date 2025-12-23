//! Tauri command handlers organized by domain.
//!
//! Each submodule contains related commands and their helper functions.
//! Import specific commands via their submodule (e.g., `commands::preferences::greet`).

pub mod notifications;
pub mod ping;
pub mod preferences;
pub mod quick_pane;
pub mod recovery;
pub mod repositories;
pub mod sidecar;
pub mod stats;

// Include sidecar integration tests
#[cfg(test)]
#[path = "sidecar_tests.rs"]
mod sidecar_tests;
