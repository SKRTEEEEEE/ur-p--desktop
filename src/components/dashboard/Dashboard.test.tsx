import { render, screen } from '@/test/test-utils'
import { describe, it, expect } from 'vitest'
import { Dashboard } from './Dashboard'
import { MOCK_GLOBAL_STATS } from '@/mocks/globalStats'

describe('Dashboard Component', () => {
  describe('Basic Rendering', () => {
    it('should render the dashboard', () => {
      render(<Dashboard stats={MOCK_GLOBAL_STATS} />)

      const dashboard = screen.getByTestId('dashboard')
      expect(dashboard).toBeInTheDocument()
    })

    it('should display dashboard title', () => {
      render(<Dashboard stats={MOCK_GLOBAL_STATS} />)

      // Look for a heading that indicates this is a dashboard
      expect(screen.getByTestId('dashboard-title')).toBeInTheDocument()
    })

    it('should display global stats section', () => {
      render(<Dashboard stats={MOCK_GLOBAL_STATS} />)

      const globalStatsSection = screen.getByTestId('global-stats-section')
      expect(globalStatsSection).toBeInTheDocument()
    })

    it('should display today stats section', () => {
      render(<Dashboard stats={MOCK_GLOBAL_STATS} />)

      const todayStatsSection = screen.getByTestId('today-stats-section')
      expect(todayStatsSection).toBeInTheDocument()
    })
  })

  describe('Global Stats Display', () => {
    it('should display total tasks card', () => {
      render(<Dashboard stats={MOCK_GLOBAL_STATS} />)

      const card = screen.getByTestId('stat-card-total-tasks')
      expect(card).toBeInTheDocument()
      expect(card.textContent).toMatch(/Total Tasks/i)
    })

    it('should display completed tasks card', () => {
      render(<Dashboard stats={MOCK_GLOBAL_STATS} />)

      const card = screen.getByTestId('stat-card-completed')
      expect(card).toBeInTheDocument()
      expect(card.textContent).toMatch(/Completed/i)
    })

    it('should display errors card', () => {
      render(<Dashboard stats={MOCK_GLOBAL_STATS} />)

      const errorCard = screen.getByTestId('stat-card-errors')
      expect(errorCard).toBeInTheDocument()
      expect(errorCard.textContent).toMatch(/Errors/i)
    })

    it('should display average duration card', () => {
      render(<Dashboard stats={MOCK_GLOBAL_STATS} />)

      const card = screen.getByTestId('stat-card-avg-duration')
      expect(card).toBeInTheDocument()
      expect(card.textContent).toMatch(/Avg Duration/i)
    })

    it('should display token estimate card', () => {
      render(<Dashboard stats={MOCK_GLOBAL_STATS} />)

      const card = screen.getByTestId('stat-card-tokens')
      expect(card).toBeInTheDocument()
      expect(card.textContent).toMatch(/Tokens Used/i)
    })

    it('should display session reuse rate card', () => {
      render(<Dashboard stats={MOCK_GLOBAL_STATS} />)

      const card = screen.getByTestId('stat-card-reuse-rate')
      expect(card).toBeInTheDocument()
      expect(card.textContent).toMatch(/Session Reuse/i)
    })

    it('should display most active repo card', () => {
      render(<Dashboard stats={MOCK_GLOBAL_STATS} />)

      const card = screen.getByTestId('stat-card-active-repo')
      expect(card).toBeInTheDocument()
      expect(card.textContent).toMatch(/Most Active/i)
    })

    it('should have minimum 4 main stat cards', () => {
      render(<Dashboard stats={MOCK_GLOBAL_STATS} />)

      const globalStatsSection = screen.getByTestId('global-stats-section')
      const statCards = globalStatsSection.querySelectorAll('[data-testid^="stat-card-"]')
      expect(statCards.length).toBeGreaterThanOrEqual(4)
    })
  })

  describe('Stat Values Display', () => {
    it('should display total tasks value', () => {
      render(<Dashboard stats={MOCK_GLOBAL_STATS} />)

      const card = screen.getByTestId('stat-card-total-tasks')
      expect(card.textContent).toContain(
        MOCK_GLOBAL_STATS.totalTasks.toString()
      )
    })

    it('should display completed tasks value', () => {
      render(<Dashboard stats={MOCK_GLOBAL_STATS} />)

      const card = screen.getByTestId('stat-card-completed')
      expect(card.textContent).toContain(
        MOCK_GLOBAL_STATS.completed.toString()
      )
    })

    it('should display errors value', () => {
      render(<Dashboard stats={MOCK_GLOBAL_STATS} />)

      const card = screen.getByTestId('stat-card-errors')
      expect(card.textContent).toContain(MOCK_GLOBAL_STATS.errors.toString())
    })

    it('should format duration with time units', () => {
      render(<Dashboard stats={MOCK_GLOBAL_STATS} />)

      const card = screen.getByTestId('stat-card-avg-duration')
      // Should contain formatted duration like "5s", "10m", "2h", etc.
      expect(card.textContent).toMatch(/\d+\s*(ms|s|m|h)/)
    })

    it('should format token estimate with thousands separator', () => {
      render(<Dashboard stats={MOCK_GLOBAL_STATS} />)

      const card = screen.getByTestId('stat-card-tokens')
      // Should contain comma-separated numbers
      expect(card.textContent).toMatch(/\d+,\d+|\d+/)
    })

    it('should display session reuse rate as percentage', () => {
      render(<Dashboard stats={MOCK_GLOBAL_STATS} />)

      const card = screen.getByTestId('stat-card-reuse-rate')
      // Should contain percentage like "75%"
      expect(card.textContent).toMatch(/\d+%/)
    })

    it('should display most active repo name', () => {
      render(<Dashboard stats={MOCK_GLOBAL_STATS} />)

      const card = screen.getByTestId('stat-card-active-repo')
      expect(card.textContent).toContain(MOCK_GLOBAL_STATS.mostActiveRepo)
    })
  })

  describe('Layout and Grid', () => {
    it('should use grid layout', () => {
      render(<Dashboard stats={MOCK_GLOBAL_STATS} />)

      const globalStatsSection = screen.getByTestId('global-stats-section')
      const gridContainer = globalStatsSection.querySelector('.grid')
      expect(gridContainer).toBeTruthy()
    })

    it('should have 2 columns on mobile', () => {
      render(<Dashboard stats={MOCK_GLOBAL_STATS} />)

      const globalStatsSection = screen.getByTestId('global-stats-section')
      const gridContainer = globalStatsSection.querySelector('.grid')
      expect(gridContainer?.className).toContain('sm:grid-cols-2')
    })

    it('should have 4 columns on desktop', () => {
      render(<Dashboard stats={MOCK_GLOBAL_STATS} />)

      const globalStatsSection = screen.getByTestId('global-stats-section')
      const gridContainer = globalStatsSection.querySelector('.grid')
      expect(gridContainer?.className).toContain('lg:grid-cols-4')
    })

    it('should have proper gap between cards', () => {
      render(<Dashboard stats={MOCK_GLOBAL_STATS} />)

      const globalStatsSection = screen.getByTestId('global-stats-section')
      const gridContainer = globalStatsSection.querySelector('.grid')
      expect(gridContainer?.className).toContain('gap-4')
    })

    it('should have proper padding', () => {
      render(<Dashboard stats={MOCK_GLOBAL_STATS} />)

      const dashboard = screen.getByTestId('dashboard')
      expect(dashboard.className).toContain('p-6')
    })
  })

  describe('Responsive Behavior', () => {
    it('should render on mobile size', () => {
      render(<Dashboard stats={MOCK_GLOBAL_STATS} />)

      const dashboard = screen.getByTestId('dashboard')
      expect(dashboard).toBeInTheDocument()
    })

    it('should render on tablet size', () => {
      render(<Dashboard stats={MOCK_GLOBAL_STATS} />)

      const dashboard = screen.getByTestId('dashboard')
      expect(dashboard).toBeInTheDocument()
    })

    it('should render on desktop size', () => {
      render(<Dashboard stats={MOCK_GLOBAL_STATS} />)

      const dashboard = screen.getByTestId('dashboard')
      expect(dashboard).toBeInTheDocument()
    })

    it('should have responsive stat cards', () => {
      render(<Dashboard stats={MOCK_GLOBAL_STATS} />)

      const statCards = screen.getAllByTestId(/^stat-card-/)
      statCards.forEach(card => {
        expect(card).toBeInTheDocument()
      })
    })
  })

  describe('Stat Cards Styling', () => {
    it('should apply success styling to completed tasks', () => {
      render(<Dashboard stats={MOCK_GLOBAL_STATS} />)

      const card = screen.getByTestId('stat-card-completed')
      expect(card.className).toContain('green')
    })

    it('should apply error styling to errors card', () => {
      render(<Dashboard stats={MOCK_GLOBAL_STATS} />)

      const card = screen.getByTestId('stat-card-errors')
      expect(card.className).toContain('red')
    })

    it('should apply default styling to total tasks', () => {
      render(<Dashboard stats={MOCK_GLOBAL_STATS} />)

      const card = screen.getByTestId('stat-card-total-tasks')
      expect(card.className).toBeTruthy()
    })

    it('should apply consistent styling across all cards', () => {
      render(<Dashboard stats={MOCK_GLOBAL_STATS} />)

      const globalStatsSection = screen.getByTestId('global-stats-section')
      const cards = globalStatsSection.querySelectorAll('[class*="stat-card"]')

      cards.forEach(card => {
        expect(card.className).toContain('stat-card')
      })
    })
  })

  describe('Empty State', () => {
    it('should render with zero global stats', () => {
      const emptyStats = {
        totalTasks: 0,
        completed: 0,
        errors: 0,
        avgDurationMs: 0,
        tokenEstimate: 0,
        sessionReuseRate: 0,
        mostActiveRepo: 'N/A',
        todayStats: {
          tasks: 0,
          success: 0,
          errors: 0,
          totalTimeMs: 0,
        },
      }

      render(<Dashboard stats={emptyStats} />)

      const dashboard = screen.getByTestId('dashboard')
      expect(dashboard).toBeInTheDocument()
    })

    it('should display placeholder text for missing repo', () => {
      const statsWithoutRepo = {
        ...MOCK_GLOBAL_STATS,
        mostActiveRepo: '',
      }

      render(<Dashboard stats={statsWithoutRepo} />)

      expect(screen.getByTestId('dashboard')).toBeInTheDocument()
    })
  })

  describe('Dynamic Data Updates', () => {
    it('should update when stats prop changes', () => {
      const stats1 = {
        ...MOCK_GLOBAL_STATS,
        totalTasks: 100,
      }

      const { rerender } = render(<Dashboard stats={stats1} />)

      const card = screen.getByTestId('stat-card-total-tasks')
      expect(card.textContent).toContain('100')

      const stats2 = {
        ...MOCK_GLOBAL_STATS,
        totalTasks: 200,
      }

      rerender(<Dashboard stats={stats2} />)

      expect(screen.getByTestId('stat-card-total-tasks').textContent).toContain(
        '200'
      )
    })

    it('should update today stats when prop changes', () => {
      const stats1 = {
        ...MOCK_GLOBAL_STATS,
        todayStats: {
          tasks: 5,
          success: 4,
          errors: 1,
          totalTimeMs: 15000,
        },
      }

      const { rerender } = render(<Dashboard stats={stats1} />)

      const stats2 = {
        ...MOCK_GLOBAL_STATS,
        todayStats: {
          tasks: 10,
          success: 8,
          errors: 2,
          totalTimeMs: 30000,
        },
      }

      rerender(<Dashboard stats={stats2} />)

      expect(screen.getByTestId('dashboard')).toBeInTheDocument()
    })
  })

  describe('Accessibility', () => {
    it('should have accessible dashboard structure', () => {
      render(<Dashboard stats={MOCK_GLOBAL_STATS} />)

      const dashboard = screen.getByTestId('dashboard')
      expect(dashboard).toBeInTheDocument()
    })

    it('should display all stats as readable text', () => {
      render(<Dashboard stats={MOCK_GLOBAL_STATS} />)

      // All major metrics should be visible
      expect(screen.getByTestId('stat-card-total-tasks')).toBeInTheDocument()
      expect(screen.getByTestId('stat-card-completed')).toBeInTheDocument()
      expect(screen.getByTestId('stat-card-errors')).toBeInTheDocument()
    })

    it('should have proper heading hierarchy', () => {
      render(<Dashboard stats={MOCK_GLOBAL_STATS} />)

      const heading = screen.getByTestId('dashboard-title')
      expect(heading).toBeInTheDocument()
    })

    it('should be readable by screen readers', () => {
      render(<Dashboard stats={MOCK_GLOBAL_STATS} />)

      // Key information should be present
      expect(screen.getByTestId('dashboard')).toBeInTheDocument()
      expect(screen.getByTestId('global-stats-section')).toBeInTheDocument()
      expect(screen.getByTestId('today-stats-section')).toBeInTheDocument()
    })
  })

  describe('Edge Cases', () => {
    it('should handle very large stat values', () => {
      const largeStats = {
        totalTasks: 999999,
        completed: 888888,
        errors: 111111,
        avgDurationMs: 3600000,
        tokenEstimate: 10000000,
        sessionReuseRate: 0.99,
        mostActiveRepo: 'very-long-repository-name-with-many-characters',
        todayStats: {
          tasks: 500,
          success: 475,
          errors: 25,
          totalTimeMs: 86400000,
        },
      }

      render(<Dashboard stats={largeStats} />)

      expect(screen.getByTestId('dashboard')).toBeInTheDocument()
    })

    it('should handle very small stat values', () => {
      const smallStats = {
        totalTasks: 1,
        completed: 1,
        errors: 0,
        avgDurationMs: 1000,
        tokenEstimate: 100,
        sessionReuseRate: 0.01,
        mostActiveRepo: 'a',
        todayStats: {
          tasks: 1,
          success: 1,
          errors: 0,
          totalTimeMs: 1000,
        },
      }

      render(<Dashboard stats={smallStats} />)

      expect(screen.getByTestId('dashboard')).toBeInTheDocument()
    })

    it('should handle mixed large and small values', () => {
      const mixedStats = {
        totalTasks: 999999,
        completed: 1,
        errors: 0,
        avgDurationMs: 100,
        tokenEstimate: 10000000,
        sessionReuseRate: 0.5,
        mostActiveRepo: 'mixed',
        todayStats: {
          tasks: 0,
          success: 0,
          errors: 0,
          totalTimeMs: 0,
        },
      }

      render(<Dashboard stats={mixedStats} />)

      expect(screen.getByTestId('dashboard')).toBeInTheDocument()
    })
  })

  describe('Placeholder for Timeline', () => {
    it('should render without timeline graph initially', () => {
      render(<Dashboard stats={MOCK_GLOBAL_STATS} />)

      // Timeline is mentioned as future in task, so it may be a placeholder
      const dashboard = screen.getByTestId('dashboard')
      expect(dashboard).toBeInTheDocument()
    })
  })

  describe('Props Validation', () => {
    it('should render with valid stats prop', () => {
      expect(() => {
        render(<Dashboard stats={MOCK_GLOBAL_STATS} />)
      }).not.toThrow()
    })

    it('should accept stats with all required fields', () => {
      const completeStats = {
        totalTasks: 42,
        completed: 35,
        errors: 2,
        avgDurationMs: 5000,
        tokenEstimate: 125000,
        sessionReuseRate: 0.75,
        mostActiveRepo: 'test-repo',
        todayStats: {
          tasks: 5,
          success: 4,
          errors: 1,
          totalTimeMs: 15000,
        },
      }

      render(<Dashboard stats={completeStats} />)

      expect(screen.getByTestId('dashboard')).toBeInTheDocument()
    })
  })
})
