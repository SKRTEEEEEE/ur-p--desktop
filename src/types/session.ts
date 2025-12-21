/**
 * Session types for the Centro de Control
 *
 * Represents CLI sessions being observed by UR-P.
 */

/**
 * Session status types
 * - active: Currently running (En ejecución)
 * - pending: Queued/waiting (Por ejecutar)
 * - evaluated: Completed and evaluated (Evaluada)
 * - completed: Finished successfully (Por evaluar)
 * - error: Failed with errors
 */
export type SessionStatus =
  | 'active'
  | 'pending'
  | 'evaluated'
  | 'completed'
  | 'error'

/**
 * Session interface representing a CLI session
 */
export interface Session {
  id: string
  title: string // CLI command or description
  status: SessionStatus
  startTime: Date
  endTime?: Date // Only present for completed/error/evaluated sessions
  duration?: number // Duration in milliseconds
  hasAgent666Config: boolean // Whether this session uses Agent666 configuration
}

/**
 * Session filter options
 */
export interface SessionFilters {
  searchText?: string
  status?: SessionStatus
  hasAgent666Config?: boolean
}

/**
 * Format session duration from milliseconds to readable string
 * @param durationMs Duration in milliseconds
 * @returns Formatted string (e.g., "2:30", "1:45:30")
 */
export function formatSessionDuration(durationMs: number): string {
  const totalSeconds = Math.floor(durationMs / 1000)
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
  }

  return `${minutes}:${seconds.toString().padStart(2, '0')}`
}

/**
 * Get relative time string for a date
 * @param date Date to format
 * @returns Relative time string (e.g., "2 min ago", "3 hours ago")
 */
export function getSessionTimeAgo(date: Date): string {
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMinutes = Math.floor(diffMs / 60000)

  if (diffMinutes < 1) {
    return 'just now'
  }

  if (diffMinutes < 60) {
    return `${diffMinutes} min ago`
  }

  const diffHours = Math.floor(diffMinutes / 60)
  if (diffHours < 24) {
    return `${diffHours} ${diffHours === 1 ? 'hour' : 'hours'} ago`
  }

  const diffDays = Math.floor(diffHours / 24)
  return `${diffDays} ${diffDays === 1 ? 'day' : 'days'} ago`
}

/**
 * Calculate current duration for an active session
 * @param session Session to calculate duration for
 * @returns Duration in milliseconds
 */
export function getSessionDuration(session: Session): number {
  if (session.duration) {
    return session.duration
  }

  const endTime = session.endTime || new Date()
  return endTime.getTime() - session.startTime.getTime()
}
