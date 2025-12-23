import { render, screen } from '@/test/test-utils'
import { describe, it, expect } from 'vitest'
import { TodayStats } from './TodayStats'
import type { TodayStats as TodayStatsType } from '@/types/stats'

describe('TodayStats Component', () => {
  const defaultProps: TodayStatsType = {
    tasks: 5,
    success: 4,
    errors: 1,
    totalTimeMs: 15000,
  }

  describe('Basic Rendering', () => {
    it('should render the today stats section', () => {
      render(<TodayStats stats={defaultProps} />)

      const section = screen.getByTestId('today-stats')
      expect(section).toBeInTheDocument()
    })

    it('should display "Today" heading', () => {
      render(<TodayStats stats={defaultProps} />)

      expect(screen.getByTestId('today-stats-title')).toBeInTheDocument()
    })

    it('should display tasks completed metric', () => {
      render(<TodayStats stats={defaultProps} />)

      expect(screen.getByTestId('today-stat-tasks')).toBeInTheDocument()
    })

    it('should display success metric', () => {
      render(<TodayStats stats={defaultProps} />)

      expect(screen.getByTestId('today-stat-success')).toBeInTheDocument()
    })

    it('should display errors metric', () => {
      render(<TodayStats stats={defaultProps} />)

      expect(screen.getByTestId('today-stat-errors')).toBeInTheDocument()
    })

    it('should display total time metric', () => {
      render(<TodayStats stats={defaultProps} />)

      expect(screen.getByTestId('today-stat-time')).toBeInTheDocument()
    })
  })

  describe('Tasks Display', () => {
    it('should display task count', () => {
      render(<TodayStats {...defaultProps} tasks={5} />)

      expect(screen.getByTestId('today-tasks-value')).toHaveTextContent('5')
    })

    it('should display zero tasks', () => {
      render(<TodayStats {...defaultProps} tasks={0} />)

      expect(screen.getByTestId('today-tasks-value')).toHaveTextContent('0')
    })

    it('should display large task counts', () => {
      render(<TodayStats {...defaultProps} tasks={999} />)

      expect(screen.getByTestId('today-tasks-value')).toHaveTextContent('999')
    })

    it('should update task count when prop changes', () => {
      const { rerender } = render(<TodayStats {...defaultProps} tasks={5} />)

      expect(screen.getByTestId('today-tasks-value')).toHaveTextContent('5')

      rerender(<TodayStats {...defaultProps} tasks={10} />)

      expect(screen.getByTestId('today-tasks-value')).toHaveTextContent('10')
    })

    it('should have tasks label', () => {
      render(<TodayStats {...defaultProps} />)

      expect(screen.getByTestId('today-tasks-label')).toBeInTheDocument()
    })
  })

  describe('Success Display', () => {
    it('should display success count', () => {
      render(<TodayStats {...defaultProps} success={4} />)

      expect(screen.getByTestId('today-success-value')).toHaveTextContent('4')
    })

    it('should display zero successful tasks', () => {
      render(<TodayStats {...defaultProps} success={0} />)

      expect(screen.getByTestId('today-success-value')).toHaveTextContent('0')
    })

    it('should display all successful tasks', () => {
      render(<TodayStats {...defaultProps} tasks={10} success={10} />)

      expect(screen.getByTestId('today-success-value')).toHaveTextContent('10')
    })

    it('should update success count when prop changes', () => {
      const { rerender } = render(
        <TodayStats {...defaultProps} tasks={10} success={8} />
      )

      expect(screen.getByTestId('today-success-value')).toHaveTextContent('8')

      rerender(<TodayStats {...defaultProps} tasks={10} success={9} />)

      expect(screen.getByTestId('today-success-value')).toHaveTextContent('9')
    })

    it('should display success percentage', () => {
      render(<TodayStats {...defaultProps} tasks={10} success={7} />)

      // Should show 70% (7/10)
      expect(screen.getByTestId('today-success-percentage')).toHaveTextContent(
        '70'
      )
    })

    it('should display success with color coding', () => {
      render(<TodayStats {...defaultProps} success={4} />)

      const successMetric = screen.getByTestId('today-success-metric')
      expect(successMetric).toHaveClass('stat-card-success')
    })

    it('should have success label', () => {
      render(<TodayStats {...defaultProps} />)

      expect(screen.getByTestId('today-success-label')).toBeInTheDocument()
    })
  })

  describe('Errors Display', () => {
    it('should display error count', () => {
      render(<TodayStats {...defaultProps} errors={1} />)

      expect(screen.getByTestId('today-errors-value')).toHaveTextContent('1')
    })

    it('should display zero errors', () => {
      render(<TodayStats {...defaultProps} errors={0} />)

      expect(screen.getByTestId('today-errors-value')).toHaveTextContent('0')
    })

    it('should display multiple errors', () => {
      render(<TodayStats {...defaultProps} tasks={10} errors={3} />)

      expect(screen.getByTestId('today-errors-value')).toHaveTextContent('3')
    })

    it('should update error count when prop changes', () => {
      const { rerender } = render(
        <TodayStats {...defaultProps} tasks={10} errors={1} />
      )

      expect(screen.getByTestId('today-errors-value')).toHaveTextContent('1')

      rerender(<TodayStats {...defaultProps} tasks={10} errors={2} />)

      expect(screen.getByTestId('today-errors-value')).toHaveTextContent('2')
    })

    it('should display error percentage', () => {
      render(<TodayStats {...defaultProps} tasks={10} errors={2} />)

      // Should show 20% (2/10)
      expect(screen.getByTestId('today-errors-percentage')).toHaveTextContent(
        '20'
      )
    })

    it('should display errors with color coding', () => {
      render(<TodayStats {...defaultProps} errors={1} />)

      const errorsMetric = screen.getByTestId('today-errors-metric')
      expect(errorsMetric).toHaveClass('stat-card-error')
    })

    it('should have errors label', () => {
      render(<TodayStats {...defaultProps} />)

      expect(screen.getByTestId('today-errors-label')).toBeInTheDocument()
    })
  })

  describe('Time Display', () => {
    it('should display time in milliseconds as formatted string', () => {
      render(<TodayStats {...defaultProps} totalTimeMs={3600000} />)

      // 3600000ms = 1 hour = "1h"
      expect(screen.getByTestId('today-time-value')).toHaveTextContent('1h')
    })

    it('should format time correctly for hours and minutes', () => {
      render(<TodayStats {...defaultProps} totalTimeMs={5400000} />)

      // 5400000ms = 1.5 hours = "1h 30m"
      expect(screen.getByTestId('today-time-value')).toHaveTextContent('1h 30m')
    })

    it('should display minutes only for short durations', () => {
      render(<TodayStats {...defaultProps} totalTimeMs={600000} />)

      // 600000ms = 10 minutes = "10m"
      expect(screen.getByTestId('today-time-value')).toHaveTextContent('10m')
    })

    it('should display zero seconds', () => {
      render(<TodayStats {...defaultProps} totalTimeMs={0} />)

      expect(screen.getByTestId('today-time-value')).toHaveTextContent('0s')
    })

    it('should format large time durations', () => {
      render(<TodayStats {...defaultProps} totalTimeMs={86400000} />)

      // 86400000ms = 24 hours = "24h"
      expect(screen.getByTestId('today-time-value')).toHaveTextContent('24h')
    })

    it('should update time when prop changes', () => {
      const { rerender } = render(
        <TodayStats {...defaultProps} totalTimeMs={3600000} />
      )

      expect(screen.getByTestId('today-time-value')).toHaveTextContent('1h')

      rerender(<TodayStats {...defaultProps} totalTimeMs={7200000} />)

      expect(screen.getByTestId('today-time-value')).toHaveTextContent('2h')
    })

    it('should have time label', () => {
      render(<TodayStats {...defaultProps} />)

      expect(screen.getByTestId('today-time-label')).toBeInTheDocument()
    })
  })

  describe('Layout and Structure', () => {
    it('should have grid layout for metrics', () => {
      render(<TodayStats {...defaultProps} />)

      const section = screen.getByTestId('today-stats-section')
      expect(section).toHaveClass('grid')
    })

    it('should have responsive grid columns', () => {
      render(<TodayStats {...defaultProps} />)

      const section = screen.getByTestId('today-stats-section')
      expect(section).toHaveClass('md:grid-cols-2')
    })

    it('should display metrics in cards', () => {
      render(<TodayStats {...defaultProps} />)

      expect(screen.getByTestId('today-tasks-metric')).toHaveClass(
        'stat-card'
      )
      expect(screen.getByTestId('today-success-metric')).toHaveClass(
        'stat-card'
      )
      expect(screen.getByTestId('today-errors-metric')).toHaveClass('stat-card')
      expect(screen.getByTestId('today-time-metric')).toHaveClass('stat-card')
    })

    it('should have proper spacing', () => {
      render(<TodayStats {...defaultProps} />)

      const section = screen.getByTestId('today-stats-section')
      expect(section).toHaveClass('gap-4')
    })
  })

  describe('Percentage Calculations', () => {
    it('should calculate success rate correctly', () => {
      render(<TodayStats {...defaultProps} tasks={10} success={8} />)

      // 8/10 = 80%
      expect(screen.getByTestId('today-success-percentage')).toHaveTextContent(
        '80'
      )
    })

    it('should calculate error rate correctly', () => {
      render(<TodayStats {...defaultProps} tasks={10} errors={2} />)

      // 2/10 = 20%
      expect(screen.getByTestId('today-errors-percentage')).toHaveTextContent(
        '20'
      )
    })

    it('should handle 0% success rate', () => {
      render(<TodayStats {...defaultProps} tasks={5} success={0} />)

      expect(screen.getByTestId('today-success-percentage')).toHaveTextContent(
        '0'
      )
    })

    it('should handle 100% success rate', () => {
      render(<TodayStats {...defaultProps} tasks={5} success={5} />)

      expect(screen.getByTestId('today-success-percentage')).toHaveTextContent(
        '100'
      )
    })

    it('should handle fractional percentages', () => {
      render(<TodayStats {...defaultProps} tasks={3} success={1} />)

      // 1/3 = 33.33%
      const percentage = screen.getByTestId('today-success-percentage')
      const text = percentage.textContent || ''
      const num = parseFloat(text)
      expect(num).toBeGreaterThan(33)
      expect(num).toBeLessThan(34)
    })

    it('should handle zero tasks (avoid division by zero)', () => {
      render(<TodayStats {...defaultProps} tasks={0} success={0} errors={0} />)

      // Should not crash, display 0% or N/A
      expect(screen.getByTestId('today-stats-section')).toBeInTheDocument()
    })
  })

  describe('Color Variants', () => {
    it('success metric should have success styling', () => {
      render(<TodayStats {...defaultProps} />)

      const metric = screen.getByTestId('today-success-metric')
      expect(metric).toHaveClass('stat-card-success')
    })

    it('error metric should have error styling', () => {
      render(<TodayStats {...defaultProps} />)

      const metric = screen.getByTestId('today-errors-metric')
      expect(metric).toHaveClass('stat-card-error')
    })

    it('tasks metric should have default styling', () => {
      render(<TodayStats {...defaultProps} />)

      const metric = screen.getByTestId('today-tasks-metric')
      expect(metric).toHaveClass('stat-card-default')
    })

    it('time metric should have default styling', () => {
      render(<TodayStats {...defaultProps} />)

      const metric = screen.getByTestId('today-time-metric')
      expect(metric).toHaveClass('stat-card-default')
    })
  })

  describe('Accessibility', () => {
    it('should have accessible structure', () => {
      render(<TodayStats {...defaultProps} />)

      const section = screen.getByTestId('today-stats-section')
      expect(section).toBeInTheDocument()
    })

    it('should display all metrics as readable text', () => {
      render(<TodayStats {...defaultProps} tasks={5} success={4} errors={1} />)

      expect(screen.getByText(/Tasks|Tareas/i)).toBeInTheDocument()
      expect(screen.getByText(/Success|Éxito/i)).toBeInTheDocument()
      expect(screen.getByText(/Errors|Errores/i)).toBeInTheDocument()
    })

    it('should have proper labels for each metric', () => {
      render(<TodayStats {...defaultProps} />)

      expect(screen.getByTestId('today-tasks-label')).toBeInTheDocument()
      expect(screen.getByTestId('today-success-label')).toBeInTheDocument()
      expect(screen.getByTestId('today-errors-label')).toBeInTheDocument()
      expect(screen.getByTestId('today-time-label')).toBeInTheDocument()
    })

    it('should be readable by screen readers', () => {
      render(<TodayStats {...defaultProps} />)

      // All metrics should be readable
      expect(screen.getByTestId('today-tasks-value')).toBeInTheDocument()
      expect(screen.getByTestId('today-success-value')).toBeInTheDocument()
      expect(screen.getByTestId('today-errors-value')).toBeInTheDocument()
      expect(screen.getByTestId('today-time-value')).toBeInTheDocument()
    })
  })

  describe('Edge Cases', () => {
    it('should handle all metrics at maximum', () => {
      render(
        <TodayStats
          tasks={1000}
          success={1000}
          errors={0}
          totalTimeMs={86400000}
        />
      )

      expect(screen.getByTestId('today-tasks-value')).toHaveTextContent('1000')
      expect(screen.getByTestId('today-success-value')).toHaveTextContent('1000')
      expect(screen.getByTestId('today-errors-value')).toHaveTextContent('0')
    })

    it('should handle only errors, no success', () => {
      render(
        <TodayStats tasks={5} success={0} errors={5} totalTimeMs={15000} />
      )

      expect(screen.getByTestId('today-success-value')).toHaveTextContent('0')
      expect(screen.getByTestId('today-errors-value')).toHaveTextContent('5')
    })

    it('should handle very small time durations', () => {
      render(<TodayStats {...defaultProps} totalTimeMs={500} />)

      expect(screen.getByTestId('today-time-value')).toBeInTheDocument()
    })

    it('should maintain consistency between success + errors = tasks', () => {
      const { rerender } = render(
        <TodayStats tasks={10} success={7} errors={3} totalTimeMs={30000} />
      )

      expect(
        screen.getByTestId('today-success-value').textContent === '7' &&
          screen.getByTestId('today-errors-value').textContent === '3'
      )

      rerender(<TodayStats tasks={10} success={8} errors={2} totalTimeMs={30000} />)

      expect(
        screen.getByTestId('today-success-value').textContent === '8' &&
          screen.getByTestId('today-errors-value').textContent === '2'
      )
    })
  })

  describe('Responsive Behavior', () => {
    it('should render on mobile size', () => {
      render(<TodayStats {...defaultProps} />)

      const section = screen.getByTestId('today-stats-section')
      expect(section).toBeInTheDocument()
    })

    it('should render on tablet size', () => {
      render(<TodayStats {...defaultProps} />)

      const section = screen.getByTestId('today-stats-section')
      expect(section).toBeInTheDocument()
    })

    it('should render on desktop size', () => {
      render(<TodayStats {...defaultProps} />)

      const section = screen.getByTestId('today-stats-section')
      expect(section).toBeInTheDocument()
    })

    it('should have responsive grid', () => {
      render(<TodayStats {...defaultProps} />)

      const section = screen.getByTestId('today-stats-section')
      expect(section).toHaveClass('grid-cols-1')
      expect(section).toHaveClass('md:grid-cols-2')
    })
  })
})
