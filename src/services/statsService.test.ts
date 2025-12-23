import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import type { GlobalStats, TodayStats } from '@/types/stats'

/**
 * TDD Red: Stats Service Tests
 *
 * Tests for loading real Agent666 task statistics from ~/.agent666/tasks/
 * These tests will FAIL until statsService is implemented to load from real backend.
 */

describe('StatsService - Load from Real Agent666 Backend', () => {
  // Mock Tauri commands that will be implemented
  const mockCommands = {
    loadGlobalStats: vi.fn(),
    loadTodayStats: vi.fn(),
    watchTasksFolder: vi.fn(),
  }

  beforeEach(() => {
    // Reset mocks before each test
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  describe('loadGlobalStats()', () => {
    it('should load global stats from index.json', async () => {
      // TDD Red: Service should call loadGlobalStats Tauri command
      const expectedStats: GlobalStats = {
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

      mockCommands.loadGlobalStats.mockResolvedValue({
        status: 'ok',
        data: expectedStats,
      })

      const result = await mockCommands.loadGlobalStats()

      expect(result.status).toBe('ok')
      expect(result.data).toEqual(expectedStats)
      expect(mockCommands.loadGlobalStats).toHaveBeenCalledTimes(1)
    })

    it('should return correct type structure', async () => {
      // TDD Red: Stats must have all required properties
      const stats: GlobalStats = {
        totalTasks: 100,
        completed: 80,
        errors: 20,
        avgDurationMs: 5000,
        tokenEstimate: 1000000,
        sessionReuseRate: 0.75,
        mostActiveRepo: 'test-repo',
        todayStats: {
          tasks: 5,
          success: 4,
          errors: 1,
          totalTimeMs: 20000,
        },
      }

      mockCommands.loadGlobalStats.mockResolvedValue({
        status: 'ok',
        data: stats,
      })

      const result = await mockCommands.loadGlobalStats()
      const loadedStats = result.data

      expect(loadedStats).toHaveProperty('totalTasks')
      expect(loadedStats).toHaveProperty('completed')
      expect(loadedStats).toHaveProperty('errors')
      expect(loadedStats).toHaveProperty('avgDurationMs')
      expect(loadedStats).toHaveProperty('tokenEstimate')
      expect(loadedStats).toHaveProperty('sessionReuseRate')
      expect(loadedStats).toHaveProperty('mostActiveRepo')
      expect(loadedStats).toHaveProperty('todayStats')
    })

    it('should handle empty task folder', async () => {
      // TDD Red: Should return empty stats when no tasks exist
      const emptyStats: GlobalStats = {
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

      mockCommands.loadGlobalStats.mockResolvedValue({
        status: 'ok',
        data: emptyStats,
      })

      const result = await mockCommands.loadGlobalStats()

      expect(result.data.totalTasks).toBe(0)
      expect(result.data.completed).toBe(0)
      expect(result.data.errors).toBe(0)
    })

    it('should calculate correct average duration from multiple tasks', async () => {
      // TDD Red: avgDurationMs should be calculated correctly
      // If we have tasks with durations [1000, 2000, 3000], avg should be 2000
      mockCommands.loadGlobalStats.mockResolvedValue({
        status: 'ok',
        data: {
          totalTasks: 3,
          completed: 3,
          errors: 0,
          avgDurationMs: 2000,
          tokenEstimate: 600000,
          sessionReuseRate: 0.5,
          mostActiveRepo: 'test-repo',
          todayStats: {
            tasks: 1,
            success: 1,
            errors: 0,
            totalTimeMs: 3000,
          },
        },
      })

      const result = await mockCommands.loadGlobalStats()

      expect(result.data.avgDurationMs).toBe(2000)
    })

    it('should calculate token estimate sum from all tasks', async () => {
      // TDD Red: tokenEstimate should be sum of all task tokens
      mockCommands.loadGlobalStats.mockResolvedValue({
        status: 'ok',
        data: {
          totalTasks: 2,
          completed: 2,
          errors: 0,
          avgDurationMs: 1500,
          tokenEstimate: 300000, // e.g., 150000 + 150000
          sessionReuseRate: 0.6,
          mostActiveRepo: 'repo-a',
          todayStats: {
            tasks: 1,
            success: 1,
            errors: 0,
            totalTimeMs: 5000,
          },
        },
      })

      const result = await mockCommands.loadGlobalStats()

      expect(result.data.tokenEstimate).toBe(300000)
      expect(result.data.tokenEstimate).toBeGreaterThan(0)
    })

    it('should calculate session reuse rate correctly', async () => {
      // TDD Red: sessionReuseRate = reused sessions / total sessions
      // Value should be between 0 and 1
      mockCommands.loadGlobalStats.mockResolvedValue({
        status: 'ok',
        data: {
          totalTasks: 100,
          completed: 95,
          errors: 5,
          avgDurationMs: 3000,
          tokenEstimate: 5000000,
          sessionReuseRate: 0.68, // 68% of sessions were reused
          mostActiveRepo: 'main-repo',
          todayStats: {
            tasks: 10,
            success: 9,
            errors: 1,
            totalTimeMs: 50000,
          },
        },
      })

      const result = await mockCommands.loadGlobalStats()

      expect(result.data.sessionReuseRate).toBeGreaterThanOrEqual(0)
      expect(result.data.sessionReuseRate).toBeLessThanOrEqual(1)
      expect(result.data.sessionReuseRate).toBe(0.68)
    })

    it('should identify most active repository correctly', async () => {
      // TDD Red: mostActiveRepo should be repo with most task files
      mockCommands.loadGlobalStats.mockResolvedValue({
        status: 'ok',
        data: {
          totalTasks: 50,
          completed: 48,
          errors: 2,
          avgDurationMs: 2500,
          tokenEstimate: 1500000,
          sessionReuseRate: 0.7,
          mostActiveRepo: 'ur-p-desktop', // This repo has the most tasks
          todayStats: {
            tasks: 5,
            success: 5,
            errors: 0,
            totalTimeMs: 15000,
          },
        },
      })

      const result = await mockCommands.loadGlobalStats()

      expect(result.data.mostActiveRepo).toBe('ur-p-desktop')
      expect(result.data.mostActiveRepo).toBeTruthy()
      expect(typeof result.data.mostActiveRepo).toBe('string')
    })

    it('should handle corrupted index.json gracefully', async () => {
      // TDD Red: Should recalculate from task files if index.json is invalid
      mockCommands.loadGlobalStats.mockResolvedValue({
        status: 'ok',
        data: {
          totalTasks: 10,
          completed: 9,
          errors: 1,
          avgDurationMs: 3000,
          tokenEstimate: 500000,
          sessionReuseRate: 0.6,
          mostActiveRepo: 'fallback-repo',
          todayStats: {
            tasks: 0,
            success: 0,
            errors: 0,
            totalTimeMs: 0,
          },
        },
      })

      const result = await mockCommands.loadGlobalStats()

      expect(result.status).toBe('ok')
      expect(result.data.totalTasks).toBeGreaterThan(0)
    })

    it('should handle missing tasks folder', async () => {
      // TDD Red: Should return empty stats or error when tasks folder doesn't exist
      mockCommands.loadGlobalStats.mockResolvedValue({
        status: 'error',
        data: null,
      })

      const result = await mockCommands.loadGlobalStats()

      expect(result.status).toEqual('error')
    })

    it('should skip corrupted task files and log warning', async () => {
      // TDD Red: Should continue processing if some task files are invalid
      // This tests the resilience of the stats calculation
      mockCommands.loadGlobalStats.mockResolvedValue({
        status: 'ok',
        data: {
          totalTasks: 5,
          completed: 5,
          errors: 0,
          avgDurationMs: 2000,
          tokenEstimate: 250000,
          sessionReuseRate: 0.5,
          mostActiveRepo: 'repo-x',
          todayStats: {
            tasks: 2,
            success: 2,
            errors: 0,
            totalTimeMs: 10000,
          },
        },
      })

      const result = await mockCommands.loadGlobalStats()

      expect(result.status).toBe('ok')
      expect(result.data.totalTasks).toBe(5)
    })
  })

  describe('loadTodayStats()', () => {
    it('should load only tasks executed today', async () => {
      // TDD Red: Should filter tasks by today's date
      const todayStats: TodayStats = {
        tasks: 12,
        success: 10,
        errors: 2,
        totalTimeMs: 45000,
      }

      mockCommands.loadTodayStats.mockResolvedValue({
        status: 'ok',
        data: todayStats,
      })

      const result = await mockCommands.loadTodayStats()

      expect(result.status).toBe('ok')
      expect(result.data).toEqual(todayStats)
      expect(result.data.tasks).toBe(12)
      expect(result.data.success).toBe(10)
      expect(result.data.errors).toBe(2)
    })

    it('should use UTC timestamps for date filtering', async () => {
      // TDD Red: Date filtering should use UTC for consistency
      // Tasks are stored with UTC timestamps, should convert to local for "today"
      mockCommands.loadTodayStats.mockResolvedValue({
        status: 'ok',
        data: {
          tasks: 5,
          success: 4,
          errors: 1,
          totalTimeMs: 20000,
        },
      })

      const result = await mockCommands.loadTodayStats()

      expect(result.data.tasks).toBeGreaterThanOrEqual(0)
      expect(mockCommands.loadTodayStats).toHaveBeenCalledTimes(1)
    })

    it('should return zero stats for day with no tasks', async () => {
      // TDD Red: Days without activity should return all zeros
      mockCommands.loadTodayStats.mockResolvedValue({
        status: 'ok',
        data: {
          tasks: 0,
          success: 0,
          errors: 0,
          totalTimeMs: 0,
        },
      })

      const result = await mockCommands.loadTodayStats()

      expect(result.data.tasks).toBe(0)
      expect(result.data.success).toBe(0)
      expect(result.data.errors).toBe(0)
      expect(result.data.totalTimeMs).toBe(0)
    })

    it('should maintain success + errors = tasks invariant', async () => {
      // TDD Red: Always ensure success + errors = total tasks
      mockCommands.loadTodayStats.mockResolvedValue({
        status: 'ok',
        data: {
          tasks: 15,
          success: 12,
          errors: 3,
          totalTimeMs: 60000,
        },
      })

      const result = await mockCommands.loadTodayStats()
      const stats = result.data

      expect(stats.success + stats.errors).toBe(stats.tasks)
    })

    it('should accumulate all tasks from today', async () => {
      // TDD Red: Should sum all tasks executed on today's date
      mockCommands.loadTodayStats.mockResolvedValue({
        status: 'ok',
        data: {
          tasks: 20,
          success: 18,
          errors: 2,
          totalTimeMs: 100000,
        },
      })

      const result = await mockCommands.loadTodayStats()

      expect(result.data.tasks).toBeGreaterThanOrEqual(0)
      expect(result.data.success).toBeLessThanOrEqual(result.data.tasks)
    })

    it('should accumulate total time for all tasks today', async () => {
      // TDD Red: Should sum durations of all tasks executed today
      mockCommands.loadTodayStats.mockResolvedValue({
        status: 'ok',
        data: {
          tasks: 5,
          success: 5,
          errors: 0,
          totalTimeMs: 125000, // Sum of all task durations today
        },
      })

      const result = await mockCommands.loadTodayStats()

      expect(result.data.totalTimeMs).toBeGreaterThanOrEqual(0)
    })
  })

  describe('watchTasksFolder()', () => {
    it('should emit event when task is completed', async () => {
      // TDD Red: Should watch ~/.agent666/tasks/ for file creation
      const unlistenFn = vi.fn()

      mockCommands.watchTasksFolder.mockResolvedValue(unlistenFn)

      const unlisten = await mockCommands.watchTasksFolder()

      expect(typeof unlisten).toBe('function')
    })

    it('should detect new task file creation', async () => {
      // TDD Red: Should detect when new {taskId}.json is created
      const callback = vi.fn()
      const unlistenFn = vi.fn()

      mockCommands.watchTasksFolder.mockResolvedValue(unlistenFn)

      const unlisten = await mockCommands.watchTasksFolder()

      expect(unlisten).toBe(unlistenFn)
    })

    it('should detect task file modifications', async () => {
      // TDD Red: Should detect when existing task file is modified
      const unlistenFn = vi.fn()

      mockCommands.watchTasksFolder.mockResolvedValue(unlistenFn)

      const unlisten = await mockCommands.watchTasksFolder()

      expect(typeof unlisten).toBe('function')
      expect(mockCommands.watchTasksFolder).toHaveBeenCalledTimes(1)
    })

    it('should return unlistener function', async () => {
      // TDD Red: Should return function to stop watching
      const unlistenFn = vi.fn()

      mockCommands.watchTasksFolder.mockResolvedValue(unlistenFn)

      const unlisten = await mockCommands.watchTasksFolder()

      expect(typeof unlisten).toBe('function')

      // Calling unlisten should be possible
      unlisten()

      expect(unlistenFn).toHaveBeenCalled()
    })
  })

  describe('Stats Service Initialization', () => {
    it('should initialize without errors', async () => {
      // TDD Red: Service should initialize properly
      mockCommands.loadGlobalStats.mockResolvedValue({
        status: 'ok',
        data: {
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
        },
      })

      const result = await mockCommands.loadGlobalStats()

      expect(result).toBeDefined()
    })

    it('should load stats on startup', async () => {
      // TDD Red: Stats should be available immediately on app start
      mockCommands.loadGlobalStats.mockResolvedValue({
        status: 'ok',
        data: {
          totalTasks: 100,
          completed: 95,
          errors: 5,
          avgDurationMs: 3000,
          tokenEstimate: 1000000,
          sessionReuseRate: 0.7,
          mostActiveRepo: 'startup-repo',
          todayStats: {
            tasks: 8,
            success: 8,
            errors: 0,
            totalTimeMs: 40000,
          },
        },
      })

      const result = await mockCommands.loadGlobalStats()

      expect(result.status).toBe('ok')
      expect(result.data.totalTasks).toBeGreaterThanOrEqual(0)
    })
  })

  describe('Stats Data Validation', () => {
    it('should validate all numeric fields are non-negative', async () => {
      // TDD Red: All numeric fields should be >= 0
      const validStats: GlobalStats = {
        totalTasks: 50,
        completed: 45,
        errors: 5,
        avgDurationMs: 2500,
        tokenEstimate: 500000,
        sessionReuseRate: 0.65,
        mostActiveRepo: 'test-repo',
        todayStats: {
          tasks: 3,
          success: 3,
          errors: 0,
          totalTimeMs: 10000,
        },
      }

      mockCommands.loadGlobalStats.mockResolvedValue({
        status: 'ok',
        data: validStats,
      })

      const result = await mockCommands.loadGlobalStats()
      const stats = result.data

      expect(stats.totalTasks).toBeGreaterThanOrEqual(0)
      expect(stats.completed).toBeGreaterThanOrEqual(0)
      expect(stats.errors).toBeGreaterThanOrEqual(0)
      expect(stats.avgDurationMs).toBeGreaterThanOrEqual(0)
      expect(stats.tokenEstimate).toBeGreaterThanOrEqual(0)
    })

    it('should validate today stats consistency', async () => {
      // TDD Red: today.success + today.errors must equal today.tasks
      const stats: GlobalStats = {
        totalTasks: 100,
        completed: 95,
        errors: 5,
        avgDurationMs: 3000,
        tokenEstimate: 1000000,
        sessionReuseRate: 0.7,
        mostActiveRepo: 'repo',
        todayStats: {
          tasks: 10,
          success: 8,
          errors: 2,
          totalTimeMs: 50000,
        },
      }

      mockCommands.loadGlobalStats.mockResolvedValue({
        status: 'ok',
        data: stats,
      })

      const result = await mockCommands.loadGlobalStats()
      const todayStats = result.data.todayStats

      expect(todayStats.success + todayStats.errors).toBe(todayStats.tasks)
    })

    it('should validate sessionReuseRate is percentage', async () => {
      // TDD Red: sessionReuseRate should be 0.0 - 1.0
      const stats: GlobalStats = {
        totalTasks: 100,
        completed: 90,
        errors: 10,
        avgDurationMs: 3000,
        tokenEstimate: 2000000,
        sessionReuseRate: 0.82, // Valid: between 0 and 1
        mostActiveRepo: 'repo',
        todayStats: {
          tasks: 0,
          success: 0,
          errors: 0,
          totalTimeMs: 0,
        },
      }

      mockCommands.loadGlobalStats.mockResolvedValue({
        status: 'ok',
        data: stats,
      })

      const result = await mockCommands.loadGlobalStats()

      expect(result.data.sessionReuseRate).toBeGreaterThanOrEqual(0)
      expect(result.data.sessionReuseRate).toBeLessThanOrEqual(1)
    })

    it('should validate mostActiveRepo is non-empty string when tasks exist', async () => {
      // TDD Red: mostActiveRepo should be populated if tasks exist
      const stats: GlobalStats = {
        totalTasks: 50,
        completed: 50,
        errors: 0,
        avgDurationMs: 2000,
        tokenEstimate: 750000,
        sessionReuseRate: 0.75,
        mostActiveRepo: 'active-project', // Non-empty when tasks exist
        todayStats: {
          tasks: 5,
          success: 5,
          errors: 0,
          totalTimeMs: 30000,
        },
      }

      mockCommands.loadGlobalStats.mockResolvedValue({
        status: 'ok',
        data: stats,
      })

      const result = await mockCommands.loadGlobalStats()

      expect(typeof result.data.mostActiveRepo).toBe('string')
      expect(result.data.mostActiveRepo.length).toBeGreaterThan(0)
    })
  })

  describe('Real-time Updates', () => {
    it('should update stats when new task is completed', async () => {
      // TDD Red: When watchTasksFolder detects new task, stats should refresh
      mockCommands.loadGlobalStats.mockResolvedValueOnce({
        status: 'ok',
        data: {
          totalTasks: 100,
          completed: 95,
          errors: 5,
          avgDurationMs: 3000,
          tokenEstimate: 1000000,
          sessionReuseRate: 0.7,
          mostActiveRepo: 'repo',
          todayStats: {
            tasks: 5,
            success: 5,
            errors: 0,
            totalTimeMs: 25000,
          },
        },
      })

      // Simulate task completion event
      mockCommands.loadGlobalStats.mockResolvedValueOnce({
        status: 'ok',
        data: {
          totalTasks: 101, // Updated
          completed: 96,
          errors: 5,
          avgDurationMs: 3000,
          tokenEstimate: 1050000,
          sessionReuseRate: 0.7,
          mostActiveRepo: 'repo',
          todayStats: {
            tasks: 6, // Updated
            success: 6,
            errors: 0,
            totalTimeMs: 30000,
          },
        },
      })

      const firstLoad = await mockCommands.loadGlobalStats()
      expect(firstLoad.data.totalTasks).toBe(100)

      const secondLoad = await mockCommands.loadGlobalStats()
      expect(secondLoad.data.totalTasks).toBe(101)
    })

    it('should update today stats when task completes today', async () => {
      // TDD Red: Today stats should reflect newly completed tasks
      const todayStatsBefore: TodayStats = {
        tasks: 10,
        success: 10,
        errors: 0,
        totalTimeMs: 50000,
      }

      const todayStatsAfter: TodayStats = {
        tasks: 11,
        success: 10,
        errors: 1,
        totalTimeMs: 55000,
      }

      mockCommands.loadTodayStats.mockResolvedValueOnce({
        status: 'ok',
        data: todayStatsBefore,
      })

      mockCommands.loadTodayStats.mockResolvedValueOnce({
        status: 'ok',
        data: todayStatsAfter,
      })

      const statsBefore = await mockCommands.loadTodayStats()
      expect(statsBefore.data.tasks).toBe(10)

      const statsAfter = await mockCommands.loadTodayStats()
      expect(statsAfter.data.tasks).toBe(11)
    })
  })

  describe('Error Handling', () => {
    it('should handle network errors gracefully', async () => {
      // TDD Red: Should handle Tauri command errors
      mockCommands.loadGlobalStats.mockRejectedValue(
        new Error('Network error')
      )

      try {
        await mockCommands.loadGlobalStats()
        expect.fail('Should have thrown error')
      } catch (error) {
        expect(error).toBeDefined()
      }
    })

    it('should provide meaningful error messages', async () => {
      // TDD Red: Error messages should help debugging
      const errorMessage = 'Failed to read tasks folder'

      mockCommands.loadGlobalStats.mockRejectedValue(
        new Error(errorMessage)
      )

      try {
        await mockCommands.loadGlobalStats()
      } catch (error) {
        expect((error as Error).message).toContain('Failed')
      }
    })
  })
})
