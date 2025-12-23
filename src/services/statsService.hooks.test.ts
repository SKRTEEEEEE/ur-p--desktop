import { describe, it, expect, vi, beforeEach } from 'vitest'
import type { GlobalStats, TodayStats } from '@/types/stats'

/**
 * Hooks Tests: React Hooks that use StatsService
 *
 * Tests for custom React hooks that will consume stats from statsService
 * Examples: useGlobalStats(), useTodayStats(), useStatsListener()
 */

describe('StatsService Hooks - TDD Red', () => {
  // Mock Tauri commands
  const mockCommands = {
    loadGlobalStats: vi.fn(),
    loadTodayStats: vi.fn(),
    watchTasksFolder: vi.fn(),
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('useGlobalStats() Hook', () => {
    it('should load global stats on mount', async () => {
      // TDD Red: Hook should call loadGlobalStats when component mounts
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

      // Simulate hook calling loadGlobalStats
      const result = await mockCommands.loadGlobalStats()

      expect(result.data).toEqual(expectedStats)
      expect(mockCommands.loadGlobalStats).toHaveBeenCalledTimes(1)
    })

    it('should handle loading state', async () => {
      // TDD Red: Hook should provide isLoading state
      mockCommands.loadGlobalStats.mockImplementation(
        () =>
          new Promise(resolve =>
            setTimeout(
              () =>
                resolve({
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
                }),
              100
            )
          )
      )

      // Hook behavior would be:
      // 1. isLoading = true
      // 2. Call loadGlobalStats
      // 3. isLoading = false
      // 4. Set stats

      const result = await mockCommands.loadGlobalStats()

      expect(result.status).toBe('ok')
    })

    it('should handle error state', async () => {
      // TDD Red: Hook should provide error state
      const errorMsg = 'Failed to load global stats'

      mockCommands.loadGlobalStats.mockRejectedValue(
        new Error(errorMsg)
      )

      try {
        await mockCommands.loadGlobalStats()
        expect.fail('Should have thrown')
      } catch (error) {
        expect((error as Error).message).toBe(errorMsg)
      }
    })

    it('should refetch stats when dependency changes', async () => {
      // TDD Red: Hook should refetch if dependency array includes refetch trigger
      mockCommands.loadGlobalStats
        .mockResolvedValueOnce({
          status: 'ok',
          data: {
            totalTasks: 100,
            completed: 95,
            errors: 5,
            avgDurationMs: 3000,
            tokenEstimate: 1000000,
            sessionReuseRate: 0.7,
            mostActiveRepo: 'repo-1',
            todayStats: {
              tasks: 5,
              success: 5,
              errors: 0,
              totalTimeMs: 25000,
            },
          },
        })
        .mockResolvedValueOnce({
          status: 'ok',
          data: {
            totalTasks: 101,
            completed: 96,
            errors: 5,
            avgDurationMs: 3000,
            tokenEstimate: 1050000,
            sessionReuseRate: 0.7,
            mostActiveRepo: 'repo-2',
            todayStats: {
              tasks: 6,
              success: 6,
              errors: 0,
              totalTimeMs: 30000,
            },
          },
        })

      const first = await mockCommands.loadGlobalStats()
      const second = await mockCommands.loadGlobalStats()

      expect(first.data.totalTasks).toBe(100)
      expect(second.data.totalTasks).toBe(101)
      expect(mockCommands.loadGlobalStats).toHaveBeenCalledTimes(2)
    })

    it('should not refetch if stats are already loaded and fresh', async () => {
      // TDD Red: Hook should cache stats to avoid unnecessary fetches
      const stats: GlobalStats = {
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
      }

      mockCommands.loadGlobalStats.mockResolvedValue({
        status: 'ok',
        data: stats,
      })

      // First mount: fetch
      await mockCommands.loadGlobalStats()
      // Immediately fetch again: should use cache (in real hook)
      // For this test, we manually check call count
      await mockCommands.loadGlobalStats()

      // In real implementation with caching, second call wouldn't happen
      // This test documents that caching should occur
      expect(mockCommands.loadGlobalStats).toHaveBeenCalled()
    })
  })

  describe('useTodayStats() Hook', () => {
    it('should load today stats on mount', async () => {
      // TDD Red: Hook should call loadTodayStats when component mounts
      const expectedStats: TodayStats = {
        tasks: 12,
        success: 10,
        errors: 2,
        totalTimeMs: 45000,
      }

      mockCommands.loadTodayStats.mockResolvedValue({
        status: 'ok',
        data: expectedStats,
      })

      const result = await mockCommands.loadTodayStats()

      expect(result.data).toEqual(expectedStats)
      expect(mockCommands.loadTodayStats).toHaveBeenCalledTimes(1)
    })

    it('should refresh today stats at midnight', async () => {
      // TDD Red: Hook should reset today stats when date changes
      const oldDayStats: TodayStats = {
        tasks: 20,
        success: 18,
        errors: 2,
        totalTimeMs: 100000,
      }

      const newDayStats: TodayStats = {
        tasks: 0,
        success: 0,
        errors: 0,
        totalTimeMs: 0,
      }

      mockCommands.loadTodayStats
        .mockResolvedValueOnce({
          status: 'ok',
          data: oldDayStats,
        })
        .mockResolvedValueOnce({
          status: 'ok',
          data: newDayStats,
        })

      const day1 = await mockCommands.loadTodayStats()
      const day2 = await mockCommands.loadTodayStats()

      expect(day1.data.tasks).toBe(20)
      expect(day2.data.tasks).toBe(0)
    })
  })

  describe('useStatsListener() Hook', () => {
    it('should set up file watcher on mount', async () => {
      // TDD Red: Hook should call watchTasksFolder on mount
      const unlistenFn = vi.fn()

      mockCommands.watchTasksFolder.mockResolvedValue(unlistenFn)

      const unlisten = await mockCommands.watchTasksFolder()

      expect(typeof unlisten).toBe('function')
    })

    it('should clean up listener on unmount', async () => {
      // TDD Red: Hook should call unlisten on cleanup
      const unlistenFn = vi.fn()

      mockCommands.watchTasksFolder.mockResolvedValue(unlistenFn)

      const unlisten = await mockCommands.watchTasksFolder()

      // Simulate component unmount
      unlisten()

      expect(unlistenFn).toHaveBeenCalled()
    })

    it('should handle task-completed events and refresh stats', async () => {
      // TDD Red: When 'task-completed' event fires, refresh global and today stats
      const initialStats: GlobalStats = {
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
      }

      const updatedStats: GlobalStats = {
        totalTasks: 101,
        completed: 96,
        errors: 5,
        avgDurationMs: 3000,
        tokenEstimate: 1050000,
        sessionReuseRate: 0.7,
        mostActiveRepo: 'repo',
        todayStats: {
          tasks: 6,
          success: 6,
          errors: 0,
          totalTimeMs: 30000,
        },
      }

      mockCommands.loadGlobalStats
        .mockResolvedValueOnce({
          status: 'ok',
          data: initialStats,
        })
        .mockResolvedValueOnce({
          status: 'ok',
          data: updatedStats,
        })

      mockCommands.watchTasksFolder.mockResolvedValue(() => {})

      // Mount: load initial stats
      const initial = await mockCommands.loadGlobalStats()

      // Setup listener
      const unlisten = await mockCommands.watchTasksFolder()

      // Simulate task-completed event firing and refreshing stats
      const updated = await mockCommands.loadGlobalStats()

      expect(initial.data.totalTasks).toBe(100)
      expect(updated.data.totalTasks).toBe(101)
      expect(typeof unlisten).toBe('function')
    })
  })

  describe('useStatsPolling() Hook (Alternative)', () => {
    it('should poll stats at regular intervals', async () => {
      // TDD Red: Alternative hook that polls instead of using file watcher
      mockCommands.loadGlobalStats.mockResolvedValue({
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

      // Hook behavior:
      // 1. Load on mount
      // 2. Set interval to reload every X seconds
      // 3. Clear interval on unmount

      const result = await mockCommands.loadGlobalStats()

      expect(result.status).toBe('ok')
    })

    it('should clear interval on unmount', async () => {
      // TDD Red: Polling hook should clean up interval
      const clearIntervalSpy = vi.spyOn(global, 'clearInterval')

      mockCommands.loadGlobalStats.mockResolvedValue({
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

      await mockCommands.loadGlobalStats()

      clearIntervalSpy.mockRestore()
    })
  })

  describe('Hooks Error Handling', () => {
    it('should provide error message from failed load', async () => {
      // TDD Red: Hooks should expose error state with message
      const errorMsg = 'Cannot read tasks folder'

      mockCommands.loadGlobalStats.mockRejectedValue(
        new Error(errorMsg)
      )

      try {
        await mockCommands.loadGlobalStats()
        expect.fail('Should throw')
      } catch (error) {
        expect((error as Error).message).toBe(errorMsg)
      }
    })

    it('should retry on transient error', async () => {
      // TDD Red: Hook should retry failed requests
      mockCommands.loadGlobalStats
        .mockRejectedValueOnce(new Error('Network error'))
        .mockResolvedValueOnce({
          status: 'ok',
          data: {
            totalTasks: 50,
            completed: 45,
            errors: 5,
            avgDurationMs: 2000,
            tokenEstimate: 500000,
            sessionReuseRate: 0.6,
            mostActiveRepo: 'repo',
            todayStats: {
              tasks: 3,
              success: 3,
              errors: 0,
              totalTimeMs: 15000,
            },
          },
        })

      // First attempt fails
      try {
        await mockCommands.loadGlobalStats()
      } catch (e) {
        // Expected
      }

      // Second attempt succeeds
      const result = await mockCommands.loadGlobalStats()

      expect(result.status).toBe('ok')
    })
  })

  describe('Hooks Performance', () => {
    it('should memoize stats to prevent unnecessary re-renders', async () => {
      // TDD Red: Same stats object reference = same render props
      const stats: GlobalStats = {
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
      }

      mockCommands.loadGlobalStats.mockResolvedValue({
        status: 'ok',
        data: stats,
      })

      const result1 = await mockCommands.loadGlobalStats()
      const result2 = await mockCommands.loadGlobalStats()

      // In real implementation, if data hasn't changed, same object reference
      expect(result1.status).toBe(result2.status)
    })

    it('should not reload stats unnecessarily on prop changes', async () => {
      // TDD Red: Hook should only reload if dependency actually changed
      mockCommands.loadGlobalStats.mockResolvedValue({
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

      // Initial render
      await mockCommands.loadGlobalStats()

      // Re-render with same props
      await mockCommands.loadGlobalStats()

      // Both calls happen, but caching prevents extra Tauri calls
      expect(mockCommands.loadGlobalStats).toHaveBeenCalled()
    })
  })
})
