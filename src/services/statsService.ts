/**
 * Stats Service - Load Agent666 task statistics from ~/.agent666/tasks/
 *
 * This service provides access to task execution statistics from the Agent666 CLI.
 * It can operate in two modes:
 * - Real backend mode: Loads stats from ~/.agent666/tasks/ via Tauri commands
 * - Mock mode: Returns predefined mock data for development without Agent666 CLI
 */

import { commands } from '@/lib/bindings'
import type { GlobalStats, TodayStats } from '@/lib/bindings'

/**
 * Flag to control mock vs real backend
 * Set to false to load from real Agent666 task files
 */
const USE_MOCK = false

/**
 * Mock global stats for development
 */
const MOCK_GLOBAL_STATS: GlobalStats = {
  totalTasks: 847,
  completed: 789,
  errors: 58,
  avgDurationMs: 3750,
  tokenEstimate: 2450000,
  sessionReuseRate: 0.68,
  mostActiveRepo: 'agent666-core',
  todayStats: {
    tasks: 12,
    success: 10,
    errors: 2,
    totalTimeMs: 45000,
  },
}

/**
 * Mock today stats for development
 */
const MOCK_TODAY_STATS: TodayStats = {
  tasks: 12,
  success: 10,
  errors: 2,
  totalTimeMs: 45000,
}

/**
 * Loads global statistics from Agent666 task history.
 *
 * In real mode: Reads from ~/.agent666/tasks/index.json and task files
 * In mock mode: Returns predefined mock data
 *
 * @returns Promise resolving to GlobalStats or null on error
 */
export async function getGlobalStats(): Promise<GlobalStats | null> {
  if (USE_MOCK) {
    console.log('[statsService] Using mock global stats')
    return MOCK_GLOBAL_STATS
  }

  try {
    console.log('[statsService] Loading global stats from Agent666 backend')
    const result = await commands.loadGlobalStats()

    if (result.status === 'ok') {
      console.log('[statsService] Global stats loaded successfully')
      return result.data
    } else {
      console.error('[statsService] Failed to load global stats:', result.error)
      return null
    }
  } catch (error) {
    console.error('[statsService] Error loading global stats:', error)
    return null
  }
}

/**
 * Loads today's statistics from Agent666 task history.
 *
 * In real mode: Filters task files by current date (UTC)
 * In mock mode: Returns predefined mock data
 *
 * @returns Promise resolving to TodayStats or null on error
 */
export async function getTodayStats(): Promise<TodayStats | null> {
  if (USE_MOCK) {
    console.log('[statsService] Using mock today stats')
    return MOCK_TODAY_STATS
  }

  try {
    console.log('[statsService] Loading today stats from Agent666 backend')
    const result = await commands.loadTodayStats()

    if (result.status === 'ok') {
      console.log('[statsService] Today stats loaded successfully')
      return result.data
    } else {
      console.error('[statsService] Failed to load today stats:', result.error)
      return null
    }
  } catch (error) {
    console.error('[statsService] Error loading today stats:', error)
    return null
  }
}

/**
 * Starts watching the tasks folder for changes.
 * Emits events when task files are created or modified.
 *
 * In real mode: Sets up file watcher on ~/.agent666/tasks/
 * In mock mode: No-op (returns immediately)
 *
 * @returns Promise resolving when watcher is set up
 */
export async function watchTasksFolder(): Promise<void> {
  if (USE_MOCK) {
    console.log('[statsService] Mock mode - watchTasksFolder is a no-op')
    return
  }

  try {
    console.log('[statsService] Setting up tasks folder watcher')
    const result = await commands.watchTasksFolder()

    if (result.status === 'ok') {
      console.log('[statsService] Tasks folder watcher set up successfully')
    } else {
      console.error('[statsService] Failed to set up tasks folder watcher:', result.error)
    }
  } catch (error) {
    console.error('[statsService] Error setting up tasks folder watcher:', error)
  }
}

/**
 * Service API exported for use by components and stores
 */
export const statsService = {
  getGlobalStats,
  getTodayStats,
  watchTasksFolder,
}
