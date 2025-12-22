import { describe, it, expect } from 'vitest'
import {
  MOCK_GLOBAL_STATS,
  MOCK_TODAY_STATS,
  getMockStatsForDay,
  getMockGlobalStatsWithMetrics,
} from '@/mocks/globalStats'
import type { GlobalStats, TodayStats } from '@/types/stats'

describe('Global Stats Mock Data', () => {
  describe('MOCK_GLOBAL_STATS', () => {
    it('should be defined and have correct structure', () => {
      expect(MOCK_GLOBAL_STATS).toBeDefined()
      expect(MOCK_GLOBAL_STATS).toHaveProperty('totalTasks')
      expect(MOCK_GLOBAL_STATS).toHaveProperty('completed')
      expect(MOCK_GLOBAL_STATS).toHaveProperty('errors')
      expect(MOCK_GLOBAL_STATS).toHaveProperty('avgDurationMs')
      expect(MOCK_GLOBAL_STATS).toHaveProperty('tokenEstimate')
      expect(MOCK_GLOBAL_STATS).toHaveProperty('sessionReuseRate')
      expect(MOCK_GLOBAL_STATS).toHaveProperty('mostActiveRepo')
      expect(MOCK_GLOBAL_STATS).toHaveProperty('todayStats')
    })

    it('should have totalTasks greater than completed', () => {
      expect(MOCK_GLOBAL_STATS.totalTasks).toBeGreaterThan(
        MOCK_GLOBAL_STATS.completed
      )
    })

    it('should have non-negative error count', () => {
      expect(MOCK_GLOBAL_STATS.errors).toBeGreaterThanOrEqual(0)
    })

    it('should have positive average duration', () => {
      expect(MOCK_GLOBAL_STATS.avgDurationMs).toBeGreaterThan(0)
    })

    it('should have positive token estimate', () => {
      expect(MOCK_GLOBAL_STATS.tokenEstimate).toBeGreaterThan(0)
    })

    it('should have session reuse rate between 0 and 1', () => {
      expect(MOCK_GLOBAL_STATS.sessionReuseRate).toBeGreaterThanOrEqual(0)
      expect(MOCK_GLOBAL_STATS.sessionReuseRate).toBeLessThanOrEqual(1)
    })

    it('should have non-empty most active repo', () => {
      expect(MOCK_GLOBAL_STATS.mostActiveRepo).toBeTruthy()
      expect(typeof MOCK_GLOBAL_STATS.mostActiveRepo).toBe('string')
    })

    it('should have todayStats object', () => {
      expect(MOCK_GLOBAL_STATS.todayStats).toBeDefined()
      expect(MOCK_GLOBAL_STATS.todayStats).toHaveProperty('tasks')
      expect(MOCK_GLOBAL_STATS.todayStats).toHaveProperty('success')
      expect(MOCK_GLOBAL_STATS.todayStats).toHaveProperty('errors')
      expect(MOCK_GLOBAL_STATS.todayStats).toHaveProperty('totalTimeMs')
    })

    it('should have realistic values', () => {
      // Total tasks should be at least 10 to be realistic
      expect(MOCK_GLOBAL_STATS.totalTasks).toBeGreaterThanOrEqual(10)
      // Completion rate should be realistic (30-90%)
      const completionRate =
        MOCK_GLOBAL_STATS.completed / MOCK_GLOBAL_STATS.totalTasks
      expect(completionRate).toBeGreaterThanOrEqual(0.3)
      expect(completionRate).toBeLessThanOrEqual(0.9)
    })
  })

  describe('MOCK_TODAY_STATS', () => {
    it('should be defined and have correct structure', () => {
      expect(MOCK_TODAY_STATS).toBeDefined()
      expect(MOCK_TODAY_STATS).toHaveProperty('tasks')
      expect(MOCK_TODAY_STATS).toHaveProperty('success')
      expect(MOCK_TODAY_STATS).toHaveProperty('errors')
      expect(MOCK_TODAY_STATS).toHaveProperty('totalTimeMs')
    })

    it('should have non-negative task count', () => {
      expect(MOCK_TODAY_STATS.tasks).toBeGreaterThanOrEqual(0)
    })

    it('should have success less than or equal to tasks', () => {
      expect(MOCK_TODAY_STATS.success).toBeLessThanOrEqual(
        MOCK_TODAY_STATS.tasks
      )
    })

    it('should have non-negative error count', () => {
      expect(MOCK_TODAY_STATS.errors).toBeGreaterThanOrEqual(0)
    })

    it('should have positive total time if tasks exist', () => {
      if (MOCK_TODAY_STATS.tasks > 0) {
        expect(MOCK_TODAY_STATS.totalTimeMs).toBeGreaterThan(0)
      } else {
        expect(MOCK_TODAY_STATS.totalTimeMs).toBeGreaterThanOrEqual(0)
      }
    })

    it('should have success + errors equal to tasks', () => {
      expect(MOCK_TODAY_STATS.success + MOCK_TODAY_STATS.errors).toBe(
        MOCK_TODAY_STATS.tasks
      )
    })

    it('should have realistic success rate', () => {
      if (MOCK_TODAY_STATS.tasks > 0) {
        const successRate = MOCK_TODAY_STATS.success / MOCK_TODAY_STATS.tasks
        expect(successRate).toBeGreaterThanOrEqual(0)
        expect(successRate).toBeLessThanOrEqual(1)
      }
    })
  })

  describe('getMockStatsForDay()', () => {
    it('should return a TodayStats object', () => {
      const stats = getMockStatsForDay()

      expect(stats).toHaveProperty('tasks')
      expect(stats).toHaveProperty('success')
      expect(stats).toHaveProperty('errors')
      expect(stats).toHaveProperty('totalTimeMs')
    })

    it('should return different stats on multiple calls', () => {
      const stats1 = getMockStatsForDay()
      const stats2 = getMockStatsForDay()

      // At least one metric should be different (probabilistically)
      const anyDifferent =
        stats1.tasks !== stats2.tasks ||
        stats1.success !== stats2.success ||
        stats1.errors !== stats2.errors ||
        stats1.totalTimeMs !== stats2.totalTimeMs

      expect(anyDifferent).toBe(true)
    })

    it('should always maintain success + errors = tasks', () => {
      for (let i = 0; i < 10; i++) {
        const stats = getMockStatsForDay()
        expect(stats.success + stats.errors).toBe(stats.tasks)
      }
    })

    it('should generate realistic task counts', () => {
      for (let i = 0; i < 10; i++) {
        const stats = getMockStatsForDay()
        expect(stats.tasks).toBeGreaterThanOrEqual(0)
        expect(stats.tasks).toBeLessThanOrEqual(100)
      }
    })

    it('should generate positive time values when tasks exist', () => {
      for (let i = 0; i < 10; i++) {
        const stats = getMockStatsForDay()
        if (stats.tasks > 0) {
          expect(stats.totalTimeMs).toBeGreaterThan(0)
        } else {
          expect(stats.totalTimeMs).toBeGreaterThanOrEqual(0)
        }
      }
    })
  })

  describe('getMockGlobalStatsWithMetrics()', () => {
    it('should return a GlobalStats object', () => {
      const stats = getMockGlobalStatsWithMetrics()

      expect(stats).toHaveProperty('totalTasks')
      expect(stats).toHaveProperty('completed')
      expect(stats).toHaveProperty('errors')
      expect(stats).toHaveProperty('avgDurationMs')
      expect(stats).toHaveProperty('tokenEstimate')
      expect(stats).toHaveProperty('sessionReuseRate')
      expect(stats).toHaveProperty('mostActiveRepo')
      expect(stats).toHaveProperty('todayStats')
    })

    it('should accept optional metrics parameter', () => {
      const customMetrics = {
        totalTasks: 200,
        completed: 150,
        errors: 10,
      }

      const stats = getMockGlobalStatsWithMetrics(customMetrics)

      expect(stats.totalTasks).toBe(200)
      expect(stats.completed).toBe(150)
      expect(stats.errors).toBe(10)
    })

    it('should use default values for unspecified metrics', () => {
      const customMetrics = {
        totalTasks: 100,
      }

      const stats = getMockGlobalStatsWithMetrics(customMetrics)

      expect(stats.totalTasks).toBe(100)
      expect(stats.completed).toBeGreaterThanOrEqual(0)
      expect(stats.avgDurationMs).toBeGreaterThan(0)
      expect(stats.tokenEstimate).toBeGreaterThan(0)
    })

    it('should maintain data consistency with custom metrics', () => {
      const customMetrics = {
        totalTasks: 150,
        completed: 120,
        errors: 5,
      }

      const stats = getMockGlobalStatsWithMetrics(customMetrics)

      expect(stats.completed + stats.errors).toBeLessThanOrEqual(
        stats.totalTasks
      )
    })

    it('should generate valid todayStats', () => {
      const stats = getMockGlobalStatsWithMetrics()

      expect(stats.todayStats.success + stats.todayStats.errors).toBe(
        stats.todayStats.tasks
      )
    })

    it('should return different values on multiple calls without parameters', () => {
      const stats1 = getMockGlobalStatsWithMetrics()
      const stats2 = getMockGlobalStatsWithMetrics()

      // At least todayStats should be different (likely)
      const statsAreDifferent =
        stats1.todayStats.tasks !== stats2.todayStats.tasks ||
        stats1.todayStats.totalTimeMs !== stats2.todayStats.totalTimeMs

      expect(statsAreDifferent).toBe(true)
    })
  })

  describe('Data Type Validation', () => {
    it('all stats should have correct data types', () => {
      const stats = MOCK_GLOBAL_STATS

      expect(typeof stats.totalTasks).toBe('number')
      expect(typeof stats.completed).toBe('number')
      expect(typeof stats.errors).toBe('number')
      expect(typeof stats.avgDurationMs).toBe('number')
      expect(typeof stats.tokenEstimate).toBe('number')
      expect(typeof stats.sessionReuseRate).toBe('number')
      expect(typeof stats.mostActiveRepo).toBe('string')
      expect(typeof stats.todayStats.tasks).toBe('number')
      expect(typeof stats.todayStats.success).toBe('number')
      expect(typeof stats.todayStats.errors).toBe('number')
      expect(typeof stats.todayStats.totalTimeMs).toBe('number')
    })

    it('all numeric values should be integers where appropriate', () => {
      const stats = MOCK_GLOBAL_STATS

      expect(Number.isInteger(stats.totalTasks)).toBe(true)
      expect(Number.isInteger(stats.completed)).toBe(true)
      expect(Number.isInteger(stats.errors)).toBe(true)
      expect(Number.isInteger(stats.avgDurationMs)).toBe(true)
      expect(Number.isInteger(stats.tokenEstimate)).toBe(true)
      expect(Number.isInteger(stats.todayStats.tasks)).toBe(true)
      expect(Number.isInteger(stats.todayStats.success)).toBe(true)
      expect(Number.isInteger(stats.todayStats.errors)).toBe(true)
      expect(Number.isInteger(stats.todayStats.totalTimeMs)).toBe(true)
    })
  })

  describe('Stats Consistency', () => {
    it('MOCK_GLOBAL_STATS todayStats should be consistent with itself', () => {
      const { todayStats } = MOCK_GLOBAL_STATS

      expect(todayStats.success + todayStats.errors).toBe(todayStats.tasks)
    })

    it('all generated stats should maintain consistency', () => {
      for (let i = 0; i < 5; i++) {
        const stats = getMockGlobalStatsWithMetrics()

        // Verify internal consistency
        expect(stats.completed + stats.errors).toBeLessThanOrEqual(
          stats.totalTasks
        )
        expect(stats.todayStats.success + stats.todayStats.errors).toBe(
          stats.todayStats.tasks
        )
        expect(stats.sessionReuseRate).toBeGreaterThanOrEqual(0)
        expect(stats.sessionReuseRate).toBeLessThanOrEqual(1)
      }
    })
  })
})
