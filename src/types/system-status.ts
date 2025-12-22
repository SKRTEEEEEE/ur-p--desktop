/**
 * System Status types for UR-P Centro de Control
 *
 * Represents the overall system state including sidecar connection
 * and available applications.
 */

/**
 * Sidecar connection status
 * - connected: Successfully connected to sidecar (ur-p backend)
 * - connecting: In process of connecting
 * - disconnected: Not connected
 */
export type SidecarConnectionStatus = 'connected' | 'connecting' | 'disconnected'

/**
 * App status in the system
 * - active: Currently displayed/active app (gray border when disabled button)
 * - enabled: Available and running (green border)
 * - disabled: Not available (red border)
 */
export type AppStatus = 'active' | 'enabled' | 'disabled'

/**
 * Application information
 */
export interface AppInfo {
  id: string
  name: string
  status: AppStatus
  borderColor: string // Hex color for border
}

/**
 * System status information
 */
export interface SystemStatus {
  sidecarConnection: SidecarConnectionStatus
  observedAgentCLI: string // Name of currently observed AgentCLI (e.g., "droid")
  availableApps: AppInfo[]
  timestamp: Date
}

/**
 * Stats for status bar footer
 */
export interface SystemStats {
  sessionsObserved: number
  predictionsToday: number
  accuracyPercent: number
}
