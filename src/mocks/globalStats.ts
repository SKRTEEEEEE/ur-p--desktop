/**
 * Mock global statistics for Agent666 Dashboard
 *
 * Provides realistic test data for development and testing.
 */

import type { GlobalStats, TodayStats } from '@/types/stats'

/**
 * Mock today's statistics
 */
export const MOCK_TODAY_STATS: TodayStats = {
  tasks: 12,
  success: 10,
  errors: 2,
  totalTimeMs: 45000, // 45 seconds total AI time today
}

/**
 * Mock global statistics with realistic data
 */
export const MOCK_GLOBAL_STATS: GlobalStats = {
  totalTasks: 847,
  completed: 789,
  errors: 58,
  avgDurationMs: 3750, // ~3.75 seconds average
  tokenEstimate: 2450000, // ~2.45M tokens
  sessionReuseRate: 0.68, // 68% session reuse
  mostActiveRepo: 'agent666-core',
  todayStats: MOCK_TODAY_STATS,
}

/**
 * Mock global statistics with no activity (empty state)
 */
export const MOCK_EMPTY_STATS: GlobalStats = {
  totalTasks: 0,
  completed: 0,
  errors: 0,
  avgDurationMs: 0,
  tokenEstimate: 0,
  sessionReuseRate: 0,
  mostActiveRepo: '',
  todayStats: {
    tasks: 0,
    success: 0,
    errors: 0,
    totalTimeMs: 0,
  },
}

/**
 * Mock global statistics with high activity (stress test)
 */
export const MOCK_HIGH_ACTIVITY_STATS: GlobalStats = {
  totalTasks: 15420,
  completed: 14892,
  errors: 528,
  avgDurationMs: 4250,
  tokenEstimate: 125000000, // 125M tokens
  sessionReuseRate: 0.85,
  mostActiveRepo: 'large-monorepo-project',
  todayStats: {
    tasks: 156,
    success: 148,
    errors: 8,
    totalTimeMs: 3600000, // 1 hour total today
  },
}

/**
 * Mock global statistics with all errors (edge case)
 */
export const MOCK_ALL_ERRORS_STATS: GlobalStats = {
  totalTasks: 25,
  completed: 0,
  errors: 25,
  avgDurationMs: 1500,
  tokenEstimate: 50000,
  sessionReuseRate: 0,
  mostActiveRepo: 'problematic-repo',
  todayStats: {
    tasks: 5,
    success: 0,
    errors: 5,
    totalTimeMs: 7500,
  },
}

/**
 * Get mock global stats (default)
 */
export function getMockGlobalStats(): GlobalStats {
  return { ...MOCK_GLOBAL_STATS }
}

/**
 * Get mock stats with custom today values
 */
export function getMockStatsWithToday(todayStats: Partial<TodayStats>): GlobalStats {
  return {
    ...MOCK_GLOBAL_STATS,
    todayStats: {
      ...MOCK_TODAY_STATS,
      ...todayStats,
    },
  }
}

/**
 * Generate random mock stats for testing
 */
export function generateRandomStats(): GlobalStats {
  const totalTasks = Math.floor(Math.random() * 1000) + 100
  const errors = Math.floor(Math.random() * totalTasks * 0.1)
  const completed = totalTasks - errors

  const todayTasks = Math.floor(Math.random() * 20) + 1
  const todayErrors = Math.floor(Math.random() * todayTasks * 0.2)
  const todaySuccess = todayTasks - todayErrors

  return {
    totalTasks,
    completed,
    errors,
    avgDurationMs: Math.floor(Math.random() * 5000) + 1000,
    tokenEstimate: Math.floor(Math.random() * 10000000) + 100000,
    sessionReuseRate: Math.random() * 0.5 + 0.5, // 50-100%
    mostActiveRepo: ['agent666-core', 'ur-p-desktop', 'cli-tools', 'api-server'][
      Math.floor(Math.random() * 4)
    ],
    todayStats: {
      tasks: todayTasks,
      success: todaySuccess,
      errors: todayErrors,
      totalTimeMs: Math.floor(Math.random() * 120000) + 10000, // 10s - 2min
    },
  }
}
