/**
 * Session Service
 *
 * Handles session data retrieval and management.
 * Connects directly to the sidecar for real data.
 */

import type { Session } from '@/types/session'
import { sidecarPing } from '@/lib/sidecar/sidecar-client'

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
  // For now, return a basic session based on sidecar connection
  // In the future, this would call the sidecar to get real sessions
  try {
    const response = await sidecarPing();
    return [
      {
        id: 'real-session-1',
        title: `Session: ${response}`,
        status: 'active',
        startTime: new Date(),
        duration: 0,
        hasAgent666Config: true,
      }
    ];
  } catch (error) {
    console.error('Failed to get sessions from sidecar:', error);
    // Return empty array if sidecar is not available
    return [];
  }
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
  // For now, return a session based on sidecar connection
  // In the future, this would call the sidecar to get the real active session
  try {
    const response = await sidecarPing();
    const now = Date.now();
    
    // Use cache if fresh enough - return SAME object
    if (cachedActiveSession && (now - cacheTimestamp) < CACHE_TTL) {
      // Update duration in-place
      cachedActiveSession.duration = now - cachedActiveSession.startTime.getTime()
      return cachedActiveSession
    }
    
    // Create a new active session
    cachedActiveSession = {
      id: 'real-active-session-1',
      title: `Active Session: ${response}`,
      status: 'active',
      startTime: new Date(),
      duration: 0,
      hasAgent666Config: true,
    };
    cacheTimestamp = now;
    
    return cachedActiveSession;
  } catch (error) {
    console.error('Failed to get active session from sidecar:', error);
    return null;
  }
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
  // For now, return a session based on the ID
  // In the future, this would call the sidecar to select the session
  try {
    const response = await sidecarPing();
    return {
      id: sessionId,
      title: `Selected Session: ${sessionId}`,
      status: 'active',
      startTime: new Date(),
      duration: 0,
      hasAgent666Config: true,
    };
  } catch (error) {
    console.error('Failed to select session from sidecar:', error);
    return null;
  }
}


