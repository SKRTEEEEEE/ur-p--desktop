/**
 * Repository types for Agent666 Centro de Control
 *
 * Represents code repositories managed by Agent666 CLI.
 */

/**
 * Repository status types
 * - idle: Repository is idle, no active work
 * - working: Agent is actively working on a task
 * - pending: Tasks queued, waiting to execute
 * - error: Last task failed with errors
 */
export type RepositoryStatus = 'idle' | 'working' | 'pending' | 'error'

/**
 * Repository mode types
 * - auto: Agent operates autonomously
 * - manual: Agent requires manual approval for actions
 */
export type RepositoryMode = 'auto' | 'manual'

/**
 * Repository task information
 */
export interface RepositoryTask {
  id: string
  title: string
}

/**
 * Repository interface representing a code repository managed by Agent666
 */
export interface Repository {
  id: string
  name: string // Basename of the repository path
  path: string // Full path to the repository
  status: RepositoryStatus
  mode: RepositoryMode
  currentTask?: RepositoryTask // Only present when status is 'working'
  queueCount: number // Number of tasks in queue
  githubEnabled: boolean // Whether GitHub integration is enabled
}

/**
 * Repository filter options
 */
export interface RepositoryFilters {
  searchText?: string
  status?: RepositoryStatus
  mode?: RepositoryMode
  githubEnabled?: boolean
}

/**
 * Repository sort options
 */
export type RepositorySortBy = 'activity' | 'alphabetical'

/**
 * Get status badge color for UI rendering
 * @param status Repository status
 * @returns Tailwind color class suffix (e.g., 'gray', 'blue', 'yellow', 'red')
 */
export function getStatusColor(status: RepositoryStatus): string {
  const colors: Record<RepositoryStatus, string> = {
    idle: 'gray',
    working: 'blue',
    pending: 'yellow',
    error: 'red',
  }
  return colors[status]
}

/**
 * Get status label for display
 * @param status Repository status
 * @returns Human-readable status label
 */
export function getStatusLabel(status: RepositoryStatus): string {
  const labels: Record<RepositoryStatus, string> = {
    idle: 'Idle',
    working: 'Working',
    pending: 'Pending',
    error: 'Error',
  }
  return labels[status]
}

/**
 * Get mode icon name for display
 * @param mode Repository mode
 * @returns Icon identifier (for use with icon component)
 */
export function getModeIcon(mode: RepositoryMode): string {
  const icons: Record<RepositoryMode, string> = {
    auto: 'zap', // Lightning bolt for auto mode
    manual: 'hand', // Hand for manual mode
  }
  return icons[mode]
}

/**
 * Get mode label for display
 * @param mode Repository mode
 * @returns Human-readable mode label
 */
export function getModeLabel(mode: RepositoryMode): string {
  const labels: Record<RepositoryMode, string> = {
    auto: 'Auto',
    manual: 'Manual',
  }
  return labels[mode]
}
