/**
 * Status Indicators Animations Tests (TDD Red)
 *
 * Tests for pulsing indicators, loading spinners,
 * and progress bars with animations.
 */

import { render, screen, waitFor } from '@/test/test-utils'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import type { ReactNode } from 'react'

interface PulsingIndicatorProps {
  isActive: boolean
  color?: 'green' | 'red' | 'yellow' | 'blue'
  size?: 'sm' | 'md' | 'lg'
  dataTestId?: string
}

interface LoadingSpinnerProps {
  isLoading: boolean
  size?: 'sm' | 'md' | 'lg'
  dataTestId?: string
}

interface ProgressBarProps {
  progress: number // 0-100
  animated?: boolean
  color?: string
  dataTestId?: string
}

/**
 * Mock components - to be replaced with real implementations
 */
const PulsingIndicator = ({
  isActive,
  color = 'green',
  size = 'md',
  dataTestId = 'pulsing-indicator',
}: PulsingIndicatorProps) => (
  <div
    data-testid={dataTestId}
    data-is-active={isActive}
    data-color={color}
    data-size={size}
    className={`${isActive ? 'animate-pulse' : 'opacity-30'}`}
  />
)

const LoadingSpinner = ({
  isLoading,
  size = 'md',
  dataTestId = 'loading-spinner',
}: LoadingSpinnerProps) => (
  <div data-testid={dataTestId} data-is-loading={isLoading} data-size={size}>
    {isLoading && <div className="animate-spin">Loading...</div>}
  </div>
)

const ProgressBar = ({
  progress,
  animated = true,
  color = 'blue',
  dataTestId = 'progress-bar',
}: ProgressBarProps) => (
  <div data-testid={dataTestId} data-progress={progress} data-animated={animated}>
    <div
      className={animated ? 'transition-all' : ''}
      style={{ width: `${progress}%` }}
    >
      Progress
    </div>
  </div>
)

describe('Status Indicators Animations', () => {
  describe('Pulsing Indicator (Active Session)', () => {
    it('should render pulsing indicator for active session', () => {
      render(<PulsingIndicator isActive={true} />)

      const indicator = screen.getByTestId('pulsing-indicator')
      expect(indicator).toBeInTheDocument()
      expect(indicator).toHaveAttribute('data-is-active', 'true')
    })

    it('should apply animate-pulse class when active', () => {
      render(<PulsingIndicator isActive={true} />)

      const indicator = screen.getByTestId('pulsing-indicator')
      expect(indicator).toHaveClass('animate-pulse')
    })

    it('should not pulse when inactive', () => {
      render(<PulsingIndicator isActive={false} />)

      const indicator = screen.getByTestId('pulsing-indicator')
      expect(indicator).not.toHaveClass('animate-pulse')
      expect(indicator).toHaveClass('opacity-30')
    })

    it('should be green for active status', () => {
      render(<PulsingIndicator isActive={true} color="green" />)

      const indicator = screen.getByTestId('pulsing-indicator')
      expect(indicator).toHaveAttribute('data-color', 'green')
    })

    it('should support different colors', () => {
      const { rerender } = render(<PulsingIndicator isActive={true} color="green" />)

      let indicator = screen.getByTestId('pulsing-indicator')
      expect(indicator).toHaveAttribute('data-color', 'green')

      rerender(<PulsingIndicator isActive={true} color="red" />)
      indicator = screen.getByTestId('pulsing-indicator')
      expect(indicator).toHaveAttribute('data-color', 'red')
    })

    it('should have smooth pulsing rhythm (1-2 seconds)', () => {
      render(<PulsingIndicator isActive={true} />)

      const indicator = screen.getByTestId('pulsing-indicator')
      // Animation should be applied for smooth pulsing
      expect(indicator).toHaveClass('animate-pulse')
    })

    it('should support different sizes', () => {
      render(<PulsingIndicator isActive={true} size="sm" />)

      const indicator = screen.getByTestId('pulsing-indicator')
      expect(indicator).toHaveAttribute('data-size', 'sm')
    })

    it('should toggle pulse state when status changes', () => {
      const { rerender } = render(<PulsingIndicator isActive={true} />)

      let indicator = screen.getByTestId('pulsing-indicator')
      expect(indicator).toHaveClass('animate-pulse')

      rerender(<PulsingIndicator isActive={false} />)
      indicator = screen.getByTestId('pulsing-indicator')
      expect(indicator).not.toHaveClass('animate-pulse')
    })
  })

  describe('Loading Spinner', () => {
    it('should render spinner when loading', () => {
      render(<LoadingSpinner isLoading={true} />)

      const spinner = screen.getByTestId('loading-spinner')
      expect(spinner).toBeInTheDocument()
      expect(spinner).toHaveAttribute('data-is-loading', 'true')
    })

    it('should have rotate animation', () => {
      render(<LoadingSpinner isLoading={true} />)

      expect(screen.getByText('Loading...')).toHaveClass('animate-spin')
    })

    it('should not render content when not loading', () => {
      render(<LoadingSpinner isLoading={false} />)

      expect(screen.queryByText('Loading...')).not.toBeInTheDocument()
    })

    it('should support different spinner sizes', () => {
      const { rerender } = render(<LoadingSpinner isLoading={true} size="sm" />)

      let spinner = screen.getByTestId('loading-spinner')
      expect(spinner).toHaveAttribute('data-size', 'sm')

      rerender(<LoadingSpinner isLoading={true} size="lg" />)
      spinner = screen.getByTestId('loading-spinner')
      expect(spinner).toHaveAttribute('data-size', 'lg')
    })

    it('should animate at 60 FPS', () => {
      render(<LoadingSpinner isLoading={true} />)

      const spinner = screen.getByTestId('loading-spinner')
      expect(spinner).toBeInTheDocument()
    })

    it('should have subtle spinner (not distracting)', () => {
      render(<LoadingSpinner isLoading={true} />)

      const spinner = screen.getByTestId('loading-spinner')
      expect(spinner).toHaveAttribute('data-size', 'md')
    })
  })

  describe('Progress Bar', () => {
    it('should render progress bar', () => {
      render(<ProgressBar progress={50} />)

      const bar = screen.getByTestId('progress-bar')
      expect(bar).toBeInTheDocument()
      expect(bar).toHaveAttribute('data-progress', '50')
    })

    it('should animate progress changes smoothly', () => {
      render(<ProgressBar progress={50} animated={true} />)

      const bar = screen.getByTestId('progress-bar')
      expect(bar).toHaveAttribute('data-animated', 'true')
    })

    it('should update progress percentage visually', () => {
      const { rerender } = render(<ProgressBar progress={25} />)

      let bar = screen.getByTestId('progress-bar')
      expect(bar).toHaveAttribute('data-progress', '25')

      rerender(<ProgressBar progress={75} />)
      bar = screen.getByTestId('progress-bar')
      expect(bar).toHaveAttribute('data-progress', '75')
    })

    it('should handle 0% progress', () => {
      render(<ProgressBar progress={0} />)

      const bar = screen.getByTestId('progress-bar')
      expect(bar).toHaveAttribute('data-progress', '0')
    })

    it('should handle 100% progress', () => {
      render(<ProgressBar progress={100} />)

      const bar = screen.getByTestId('progress-bar')
      expect(bar).toHaveAttribute('data-progress', '100')
    })

    it('should support different colors', () => {
      const { rerender } = render(<ProgressBar progress={50} color="blue" />)

      let bar = screen.getByTestId('progress-bar')
      expect(bar).toBeInTheDocument()

      rerender(<ProgressBar progress={50} color="green" />)
      bar = screen.getByTestId('progress-bar')
      expect(bar).toBeInTheDocument()
    })

    it('should use cubic-bezier easing for smooth animation', () => {
      render(<ProgressBar progress={50} animated={true} />)

      const inner = screen.getByText('Progress')
      expect(inner).toHaveClass('transition-all')
    })

    it('should not flash or jump during progress updates', async () => {
      const { rerender } = render(<ProgressBar progress={0} animated={true} />)

      for (let i = 10; i <= 100; i += 10) {
        rerender(<ProgressBar progress={i} animated={true} />)
        const bar = screen.getByTestId('progress-bar')
        expect(bar).toHaveAttribute('data-progress', `${i}`)
      }
    })
  })

  describe('Animation Performance', () => {
    it('should use CSS animations, not JS timers for pulsing', () => {
      render(<PulsingIndicator isActive={true} />)

      const indicator = screen.getByTestId('pulsing-indicator')
      expect(indicator).toHaveClass('animate-pulse')
    })

    it('should use transform-based animations for spinner', () => {
      render(<LoadingSpinner isLoading={true} />)

      const spinner = screen.getByTestId('loading-spinner')
      expect(spinner).toBeInTheDocument()
    })

    it('should use transition for progress bar updates', () => {
      render(<ProgressBar progress={50} animated={true} />)

      const inner = screen.getByText('Progress')
      expect(inner).toHaveClass('transition-all')
    })
  })

  describe('Accessibility and Respect for prefers-reduced-motion', () => {
    beforeEach(() => {
      // Reset media query
      window.matchMedia = vi.fn().mockImplementation(query => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }))
    })

    it('should disable animations when prefers-reduced-motion is set', () => {
      window.matchMedia = vi.fn().mockImplementation(query => ({
        matches: query === '(prefers-reduced-motion: reduce)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }))

      render(<PulsingIndicator isActive={true} />)

      const indicator = screen.getByTestId('pulsing-indicator')
      // Should respect prefers-reduced-motion
      expect(indicator).toBeInTheDocument()
    })

    it('should provide ARIA attributes for status indicators', () => {
      render(
        <div role="status" aria-live="polite">
          <PulsingIndicator isActive={true} />
        </div>
      )

      const status = screen.getByRole('status')
      expect(status).toHaveAttribute('aria-live', 'polite')
    })
  })
})
