import { describe, it, expect } from 'vitest'
import type { GlobalStats, TodayStats } from '@/types/stats'

describe('Stats Types', () => {
  describe('GlobalStats Type', () => {
    it('should define GlobalStats with total tasks metric', () => {
      const stats: GlobalStats = {
        totalTasks: 42,
        completed: 35,
        errors: 2,
        avgDurationMs: 5000,
        tokenEstimate: 125000,
        sessionReuseRate: 0.75,
        mostActiveRepo: 'agent666-core',
        todayStats: {
          tasks: 5,
          success: 4,
          errors: 0,
          totalTimeMs: 15000,
        },
      }

      expect(stats.totalTasks).toBe(42)
      expect(typeof stats.totalTasks).toBe('number')
    })

    it('should define GlobalStats with completion metric', () => {
      const stats: GlobalStats = {
        totalTasks: 42,
        completed: 35,
        errors: 2,
        avgDurationMs: 5000,
        tokenEstimate: 125000,
        sessionReuseRate: 0.75,
        mostActiveRepo: 'agent666-core',
        todayStats: {
          tasks: 5,
          success: 4,
          errors: 0,
          totalTimeMs: 15000,
        },
      }

      expect(stats.completed).toBe(35)
      expect(stats.completed).toBeLessThanOrEqual(stats.totalTasks)
    })

    it('should define GlobalStats with error metric', () => {
      const stats: GlobalStats = {
        totalTasks: 42,
        completed: 35,
        errors: 2,
        avgDurationMs: 5000,
        tokenEstimate: 125000,
        sessionReuseRate: 0.75,
        mostActiveRepo: 'agent666-core',
        todayStats: {
          tasks: 5,
          success: 4,
          errors: 0,
          totalTimeMs: 15000,
        },
      }

      expect(stats.errors).toBe(2)
      expect(stats.errors).toBeGreaterThanOrEqual(0)
    })

    it('should define GlobalStats with average duration metric', () => {
      const stats: GlobalStats = {
        totalTasks: 42,
        completed: 35,
        errors: 2,
        avgDurationMs: 5000,
        tokenEstimate: 125000,
        sessionReuseRate: 0.75,
        mostActiveRepo: 'agent666-core',
        todayStats: {
          tasks: 5,
          success: 4,
          errors: 0,
          totalTimeMs: 15000,
        },
      }

      expect(stats.avgDurationMs).toBe(5000)
      expect(typeof stats.avgDurationMs).toBe('number')
      expect(stats.avgDurationMs).toBeGreaterThanOrEqual(0)
    })

    it('should define GlobalStats with token estimate metric', () => {
      const stats: GlobalStats = {
        totalTasks: 42,
        completed: 35,
        errors: 2,
        avgDurationMs: 5000,
        tokenEstimate: 125000,
        sessionReuseRate: 0.75,
        mostActiveRepo: 'agent666-core',
        todayStats: {
          tasks: 5,
          success: 4,
          errors: 0,
          totalTimeMs: 15000,
        },
      }

      expect(stats.tokenEstimate).toBe(125000)
      expect(typeof stats.tokenEstimate).toBe('number')
      expect(stats.tokenEstimate).toBeGreaterThanOrEqual(0)
    })

    it('should define GlobalStats with session reuse rate', () => {
      const stats: GlobalStats = {
        totalTasks: 42,
        completed: 35,
        errors: 2,
        avgDurationMs: 5000,
        tokenEstimate: 125000,
        sessionReuseRate: 0.75,
        mostActiveRepo: 'agent666-core',
        todayStats: {
          tasks: 5,
          success: 4,
          errors: 0,
          totalTimeMs: 15000,
        },
      }

      expect(stats.sessionReuseRate).toBe(0.75)
      expect(stats.sessionReuseRate).toBeGreaterThanOrEqual(0)
      expect(stats.sessionReuseRate).toBeLessThanOrEqual(1)
    })

    it('should define GlobalStats with most active repo', () => {
      const stats: GlobalStats = {
        totalTasks: 42,
        completed: 35,
        errors: 2,
        avgDurationMs: 5000,
        tokenEstimate: 125000,
        sessionReuseRate: 0.75,
        mostActiveRepo: 'agent666-core',
        todayStats: {
          tasks: 5,
          success: 4,
          errors: 0,
          totalTimeMs: 15000,
        },
      }

      expect(stats.mostActiveRepo).toBe('agent666-core')
      expect(typeof stats.mostActiveRepo).toBe('string')
    })

    it('should define GlobalStats with today stats sub-object', () => {
      const stats: GlobalStats = {
        totalTasks: 42,
        completed: 35,
        errors: 2,
        avgDurationMs: 5000,
        tokenEstimate: 125000,
        sessionReuseRate: 0.75,
        mostActiveRepo: 'agent666-core',
        todayStats: {
          tasks: 5,
          success: 4,
          errors: 0,
          totalTimeMs: 15000,
        },
      }

      expect(stats.todayStats).toBeDefined()
      expect(stats.todayStats.tasks).toBe(5)
      expect(stats.todayStats.success).toBe(4)
      expect(stats.todayStats.errors).toBe(0)
      expect(stats.todayStats.totalTimeMs).toBe(15000)
    })

    it('should allow GlobalStats with zero values', () => {
      const stats: GlobalStats = {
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

      expect(stats.totalTasks).toBe(0)
      expect(stats.completed).toBe(0)
      expect(stats.todayStats.tasks).toBe(0)
    })

    it('should allow GlobalStats with large values', () => {
      const stats: GlobalStats = {
        totalTasks: 1000000,
        completed: 999999,
        errors: 1,
        avgDurationMs: 3600000,
        tokenEstimate: 10000000,
        sessionReuseRate: 0.99,
        mostActiveRepo: 'large-project-repository',
        todayStats: {
          tasks: 500,
          success: 495,
          errors: 5,
          totalTimeMs: 86400000,
        },
      }

      expect(stats.totalTasks).toBe(1000000)
      expect(stats.tokenEstimate).toBe(10000000)
      expect(stats.todayStats.totalTimeMs).toBe(86400000)
    })
  })

  describe('TodayStats Type', () => {
    it('should define TodayStats with tasks metric', () => {
      const todayStats: TodayStats = {
        tasks: 5,
        success: 4,
        errors: 0,
        totalTimeMs: 15000,
      }

      expect(todayStats.tasks).toBe(5)
      expect(typeof todayStats.tasks).toBe('number')
    })

    it('should define TodayStats with success metric', () => {
      const todayStats: TodayStats = {
        tasks: 5,
        success: 4,
        errors: 0,
        totalTimeMs: 15000,
      }

      expect(todayStats.success).toBe(4)
      expect(todayStats.success).toBeLessThanOrEqual(todayStats.tasks)
    })

    it('should define TodayStats with errors metric', () => {
      const todayStats: TodayStats = {
        tasks: 5,
        success: 4,
        errors: 1,
        totalTimeMs: 15000,
      }

      expect(todayStats.errors).toBe(1)
      expect(todayStats.errors).toBeGreaterThanOrEqual(0)
    })

    it('should define TodayStats with total time metric', () => {
      const todayStats: TodayStats = {
        tasks: 5,
        success: 4,
        errors: 0,
        totalTimeMs: 15000,
      }

      expect(todayStats.totalTimeMs).toBe(15000)
      expect(typeof todayStats.totalTimeMs).toBe('number')
      expect(todayStats.totalTimeMs).toBeGreaterThanOrEqual(0)
    })

    it('should allow TodayStats with zero tasks', () => {
      const todayStats: TodayStats = {
        tasks: 0,
        success: 0,
        errors: 0,
        totalTimeMs: 0,
      }

      expect(todayStats.tasks).toBe(0)
      expect(todayStats.success).toBe(0)
    })

    it('should allow TodayStats with all failed tasks', () => {
      const todayStats: TodayStats = {
        tasks: 5,
        success: 0,
        errors: 5,
        totalTimeMs: 25000,
      }

      expect(todayStats.success).toBe(0)
      expect(todayStats.errors).toBe(todayStats.tasks)
    })
  })

  describe('Stats Type Relationships', () => {
    it('completed + errors should be <= totalTasks', () => {
      const stats: GlobalStats = {
        totalTasks: 100,
        completed: 80,
        errors: 15,
        avgDurationMs: 5000,
        tokenEstimate: 500000,
        sessionReuseRate: 0.8,
        mostActiveRepo: 'repo',
        todayStats: {
          tasks: 10,
          success: 8,
          errors: 2,
          totalTimeMs: 50000,
        },
      }

      expect(stats.completed + stats.errors).toBeLessThanOrEqual(
        stats.totalTasks
      )
    })

    it('today success + errors should equal today tasks', () => {
      const stats: GlobalStats = {
        totalTasks: 100,
        completed: 80,
        errors: 15,
        avgDurationMs: 5000,
        tokenEstimate: 500000,
        sessionReuseRate: 0.8,
        mostActiveRepo: 'repo',
        todayStats: {
          tasks: 10,
          success: 8,
          errors: 2,
          totalTimeMs: 50000,
        },
      }

      expect(stats.todayStats.success + stats.todayStats.errors).toBe(
        stats.todayStats.tasks
      )
    })

    it('sessionReuseRate should be between 0 and 1', () => {
      const stats: GlobalStats = {
        totalTasks: 100,
        completed: 80,
        errors: 15,
        avgDurationMs: 5000,
        tokenEstimate: 500000,
        sessionReuseRate: 0.75,
        mostActiveRepo: 'repo',
        todayStats: {
          tasks: 10,
          success: 8,
          errors: 2,
          totalTimeMs: 50000,
        },
      }

      expect(stats.sessionReuseRate).toBeGreaterThanOrEqual(0)
      expect(stats.sessionReuseRate).toBeLessThanOrEqual(1)
    })
  })
})
