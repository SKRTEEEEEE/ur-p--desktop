/**
 * Stats types for Agent666 Dashboard
 *
 * Represents global and daily statistics for Agent666 task execution.
 */

/**
 * Today's daily statistics
 */
export interface TodayStats {
  tasks: number // Total tasks executed today
  success: number // Successfully completed tasks today
  errors: number // Failed tasks today
  totalTimeMs: number // Total AI time spent today (milliseconds)
}

/**
 * Global statistics across all time
 */
export interface GlobalStats {
  totalTasks: number // Total tasks ever executed
  completed: number // Total successfully completed tasks
  errors: number // Total failed tasks
  avgDurationMs: number // Average task duration in milliseconds
  tokenEstimate: number // Estimated total tokens used
  sessionReuseRate: number // Session reuse rate (0.0 - 1.0)
  mostActiveRepo: string // Repository name with most activity
  todayStats: TodayStats // Today's statistics
}

/**
 * Format milliseconds to human readable duration
 * @param ms Duration in milliseconds
 * @returns Formatted string like "2h 30m" or "45m" or "30s"
 */
export function formatDuration(ms: number): string {
  const seconds = Math.floor(ms / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)

  if (hours > 0) {
    const remainingMinutes = minutes % 60
    return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}m` : `${hours}h`
  }

  if (minutes > 0) {
    return `${minutes}m`
  }

  return `${seconds}s`
}

/**
 * Format large numbers with thousands separator
 * @param num Number to format
 * @returns Formatted string like "125,000"
 */
export function formatNumber(num: number): string {
  return num.toLocaleString('en-US')
}

/**
 * Calculate success rate percentage
 * @param success Number of successful items
 * @param total Total number of items
 * @returns Percentage as number (0-100)
 */
export function calculateSuccessRate(success: number, total: number): number {
  if (total === 0) return 0
  return Math.round((success / total) * 100)
}

/**
 * Format percentage for display
 * @param value Percentage value (0-100)
 * @returns Formatted string like "85%"
 */
export function formatPercentage(value: number): string {
  return `${Math.round(value)}%`
}
