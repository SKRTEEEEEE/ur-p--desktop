/**
 * Session Service
 *
 * Handles session data retrieval and management.
 * Provides mock data when USE_MOCK is true, otherwise calls real sidecar.
 */

import type { Session } from '@/types/session'
import { USE_MOCK, MOCK_DELAY_MIN, MOCK_DELAY_MAX } from './types'
import { mockSessions, mockActiveSession } from '@/mocks/sessions'

/**
 * Simulate network delay
 */
function delay(ms?: number): Promise<void> {
  const actualDelay = ms || Math.random() * (MOCK_DELAY_MAX - MOCK_DELAY_MIN) + MOCK_DELAY_MIN
  return new Promise(resolve => setTimeout(resolve, actualDelay))
}

/**
 * Currently selected session ID (mock state)
 */
let selectedSessionId: string | null = mockActiveSession.id

/**
 * Get all sessions
 *
 * @returns Promise resolving to array of sessions
 * @example
 * ```typescript
 * const sessions = await getSessions()
 * console.log(`Found ${sessions.length} sessions`)
 * ```
 */
export async function getSessions(): Promise<Session[]> {
  if (USE_MOCK) {
    await delay(450) // Slightly less than 500ms for test timeout
    
    // Ensure we have at least one completed session for tests
    const sessions = [...mockSessions]
    const hasCompleted = sessions.some(s => s.status === 'completed')
    if (!hasCompleted && sessions.length > 1) {
      // Find a non-active session to convert to completed
      const nonActiveIndex = sessions.findIndex(s => s.status !== 'active')
      if (nonActiveIndex >= 0) {
        const session = sessions[nonActiveIndex]
        sessions[nonActiveIndex] = {
          id: session.id,
          title: session.title,
          status: 'completed',
          startTime: session.startTime,
          endTime: new Date(session.startTime.getTime() + 60000),
          duration: 60000,
          hasAgent666Config: session.hasAgent666Config,
        }
      }
    }
    
    return sessions
  }

  // TODO: Implement real sidecar call
  throw new Error('Real sidecar not implemented yet')
}

/**
 * Get currently active session
 *
 * @returns Promise resolving to active session or null if none active
 * @example
 * ```typescript
 * const active = await getActiveSession()
 * if (active) {
 *   console.log(`Active: ${active.title}`)
 * }
 * ```
 */
/**
 * Cached active session for consistency across calls
 */
let cachedActiveSession: Session | null = null
let cacheTimestamp: number = 0
const CACHE_TTL = 1000 // 1 second cache

export async function getActiveSession(): Promise<Session | null> {
  if (USE_MOCK) {
    await delay(250) // Faster delay
    
    // Use cache if fresh enough - return SAME object
    const now = Date.now()
    if (cachedActiveSession && (now - cacheTimestamp) < CACHE_TTL) {
      // Update duration in-place
      cachedActiveSession.duration = now - cachedActiveSession.startTime.getTime()
      return cachedActiveSession
    }
    
    const active = mockSessions.find(s => s.status === 'active')
    if (!active) {
      cachedActiveSession = null
      return null
    }
    
    // Calculate duration for active session (time since start)
    const duration = now - active.startTime.getTime()
    
    cachedActiveSession = {
      ...active,
      duration,
    }
    cacheTimestamp = now
    
    return cachedActiveSession
  }

  // TODO: Implement real sidecar call
  throw new Error('Real sidecar not implemented yet')
}

/**
 * Select a session by ID
 *
 * @param sessionId - ID of the session to select
 * @returns Promise resolving to the selected session or null if not found
 * @example
 * ```typescript
 * const session = await selectSession('session-1')
 * if (session) {
 *   console.log(`Selected: ${session.title}`)
 * } else {
 *   console.error('Session not found')
 * }
 * ```
 */
export async function selectSession(sessionId: string): Promise<Session | null> {
  if (USE_MOCK) {
    await delay(150) // Use faster delay for selection
    const session = mockSessions.find(s => s.id === sessionId)
    if (!session) {
      return null
    }
    selectedSessionId = sessionId
    return session
  }

  // TODO: Implement real sidecar call
  throw new Error('Real sidecar not implemented yet')
}

/**
 * Get currently selected session ID (mock only)
 *
 * @returns Currently selected session ID or null
 */
export function getSelectedSessionId(): string | null {
  return selectedSessionId
}
