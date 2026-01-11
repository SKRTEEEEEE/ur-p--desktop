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
 * Loads global statistics from Agent666 task history.
 * Reads raw data from backend and processes it in the frontend.
 *
 * @returns Promise resolving to GlobalStats or null on error
 */
export async function getGlobalStats(): Promise<GlobalStats | null> {
  try {
    console.log('[statsService] Loading raw tasks data from Agent666 backend')
    const result = await commands.loadAllTasksData()

    if (result.status === 'ok') {
      console.log('[statsService] Raw data loaded successfully, processing...')
      
      // Process raw data in the frontend
      const rawData = result.data
      const processedStats = processRawTasksData(rawData)
      
      console.log('[statsService] Stats processed successfully:', processedStats)
      return processedStats
    } else {
      console.error('[statsService] Failed to load raw tasks data:', result.error)
      return null
    }
  } catch (error) {
    console.error('[statsService] Error loading global stats:', error)
    return null
  }
}

/**
 * Process raw tasks data from backend into statistics
 * @param rawData Raw data from backend containing index and tasks
 * @returns Processed GlobalStats
 */
function processRawTasksData(rawData: any): GlobalStats | null {
  if (!rawData || !rawData.index || !rawData.tasks) {
    console.warn('[statsService] Invalid raw data format')
    return null
  }

  const index = rawData.index
  const tasks = rawData.tasks

  // Initialize counters
  let completed = 0
  let errors = 0
  let totalDuration = 0
  let totalTokens = 0
  let totalSessions = 0
  let reusedSessions = 0
  const repoTaskCounts: { [key: string]: number } = {}

  // Today's stats
  const today = new Date().toISOString().split('T')[0]
  let todayTasks = 0
  let todaySuccess = 0
  let todayErrors = 0
  let todayDuration = 0

  // Process each task
  for (const task of tasks) {
    if (!task.taskId) continue

    // Count repository tasks
    if (task.repoName) {
      repoTaskCounts[task.repoName] = (repoTaskCounts[task.repoName] || 0) + 1
    }

    // Handle task status
    if (task.result && task.result.status) {
      switch (task.result.status) {
        case 'completed':
          completed++
          if (isFromToday(task)) {
            todaySuccess++
          }
          break
        case 'failed':
        case 'error':
          errors++
          if (isFromToday(task)) {
            todayErrors++
          }
          break
      }
    }

    // Handle sessions
    if (task.sessions) {
      for (const sessionData of Object.values(task.sessions)) {
        if (sessionData && typeof sessionData === 'object') {
          totalSessions++
          
          if ((sessionData as any).reuseCount > 0) {
            reusedSessions++
          }
          
          if ((sessionData as any).durationMs) {
            totalDuration += (sessionData as any).durationMs
          }
        }
      }
    }

    // Handle tokens
    if (task.metrics && task.metrics.tokenEstimate) {
      totalTokens += task.metrics.tokenEstimate
    }

    // Count today's tasks
    if (isFromToday(task)) {
      todayTasks++
      if (task.metrics && task.metrics.tokenEstimate) {
        todayDuration += task.metrics.tokenEstimate
      }
    }
  }

  // Calculate derived stats
  const sessionReuseRate = totalSessions > 0 ? reusedSessions / totalSessions : 0
  const avgDurationMs = completed > 0 ? totalDuration / completed : 0

  // Find most active repo
  const mostActiveRepo = Object.entries(repoTaskCounts)
    .sort(([, a], [, b]) => b - a)[0]?.[0] || ''

  return {
    totalTasks: index.totalTasks || 0,
    completed,
    errors,
    avgDurationMs: Math.round(avgDurationMs),
    tokenEstimate: totalTokens,
    sessionReuseRate: Math.round(sessionReuseRate * 100) / 100,
    mostActiveRepo,
    todayStats: {
      tasks: todayTasks,
      success: todaySuccess,
      errors: todayErrors,
      totalTimeMs: todayDuration,
    },
  }
}

/**
 * Check if a task was created today
 * @param task Task object with timeline
 * @returns True if task is from today
 */
function isFromToday(task: any): boolean {
  if (!task.timeline || !task.timeline.createdAt) return false
  
  const today = new Date().toISOString().split('T')[0]
  const taskDate = new Date(task.timeline.createdAt).toISOString().split('T')[0]
  
  return today === taskDate
}

/**
 * Loads today's statistics from Agent666 task history.
 * Always filters task files by current date (UTC)
 *
 * @returns Promise resolving to TodayStats or null on error
 */
export async function getTodayStats(): Promise<TodayStats | null> {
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
 * Always sets up file watcher on ~/.agent666/tasks/
 *
 * @returns Promise resolving when watcher is set up
 */
export async function watchTasksFolder(): Promise<void> {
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
