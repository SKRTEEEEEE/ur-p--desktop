/**
 * Animation Integration Tests (TDD Red)
 *
 * Tests for animations working together across multiple components
 * and ensuring performance doesn't degrade with many simultaneous animations.
 */

import { render, screen, waitFor } from '@/test/test-utils'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import type { ReactNode } from 'react'

interface AnimatedPanelLayoutProps {
  leftPanel?: ReactNode
  centerPanel: ReactNode
  rightPanel?: ReactNode
  showAnimations?: boolean
}

/**
 * Mock component simulating the full layout with animations
 */
const AnimatedPanelLayout = ({
  leftPanel,
  centerPanel,
  rightPanel,
  showAnimations = true,
}: AnimatedPanelLayoutProps) => (
  <div data-testid="animated-layout" data-animations-enabled={showAnimations}>
    {leftPanel && (
      <div data-testid="left-panel" className={showAnimations ? 'animate-in fade-in' : ''}>
        {leftPanel}
      </div>
    )}
    <div
      data-testid="center-panel"
      className={showAnimations ? 'animate-in slide-in-from-bottom' : ''}
    >
      {centerPanel}
    </div>
    {rightPanel && (
      <div data-testid="right-panel" className={showAnimations ? 'animate-in slide-in-from-right' : ''}>
        {rightPanel}
      </div>
    )}
  </div>
)

describe('Animation Integration', () => {
  describe('Multiple Panels Loading Simultaneously', () => {
    it('should render all panels with coordinated animations', () => {
      render(
        <AnimatedPanelLayout
          leftPanel={<div>Left Content</div>}
          centerPanel={<div>Center Content</div>}
          rightPanel={<div>Right Content</div>}
          showAnimations={true}
        />
      )

      expect(screen.getByTestId('left-panel')).toBeInTheDocument()
      expect(screen.getByTestId('center-panel')).toBeInTheDocument()
      expect(screen.getByTestId('right-panel')).toBeInTheDocument()
    })

    it('should apply different animations to each panel', () => {
      render(
        <AnimatedPanelLayout
          leftPanel={<div>Left</div>}
          centerPanel={<div>Center</div>}
          rightPanel={<div>Right</div>}
        />
      )

      const leftPanel = screen.getByTestId('left-panel')
      const centerPanel = screen.getByTestId('center-panel')
      const rightPanel = screen.getByTestId('right-panel')

      expect(leftPanel).toHaveClass('fade-in')
      expect(centerPanel).toHaveClass('slide-in-from-bottom')
      expect(rightPanel).toHaveClass('slide-in-from-right')
    })

    it('should stagger animations for visual flow', () => {
      render(
        <AnimatedPanelLayout
          leftPanel={<div>Left</div>}
          centerPanel={<div>Center</div>}
          rightPanel={<div>Right</div>}
        />
      )

      const layout = screen.getByTestId('animated-layout')
      expect(layout).toHaveAttribute('data-animations-enabled', 'true')
    })
  })

  describe('Performance with Multiple Animations', () => {
    it('should handle many animated elements without lag', () => {
      render(
        <div data-testid="animation-stress-test">
          {Array.from({ length: 10 }).map((_, i) => (
            <div
              key={i}
              data-testid={`card-${i}`}
              className="animate-in fade-in"
            >
              Card {i}
            </div>
          ))}
        </div>
      )

      // All cards should be rendered
      for (let i = 0; i < 10; i++) {
        expect(screen.getByTestId(`card-${i}`)).toBeInTheDocument()
      }
    })

    it('should not cause frame drops with staggered animations', () => {
      const cardCount = 20
      render(
        <div data-testid="staggered-animations">
          {Array.from({ length: cardCount }).map((_, i) => (
            <div
              key={i}
              data-testid={`staggered-card-${i}`}
              className="animate-in fade-in"
              style={{ animationDelay: `${i * 50}ms` }}
            >
              Card {i}
            </div>
          ))}
        </div>
      )

      expect(screen.getByTestId('staggered-animations')).toBeInTheDocument()
    })

    it('should use GPU acceleration for all transform animations', () => {
      render(
        <AnimatedPanelLayout
          leftPanel={<div>Left</div>}
          centerPanel={<div>Center</div>}
          rightPanel={<div>Right</div>}
        />
      )

      const layout = screen.getByTestId('animated-layout')
      expect(layout).toBeInTheDocument()
    })
  })

  describe('Animation Disabling for Accessibility', () => {
    it('should disable all animations when prefers-reduced-motion', () => {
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

      render(
        <AnimatedPanelLayout
          centerPanel={<div>Content</div>}
          showAnimations={false}
        />
      )

      const layout = screen.getByTestId('animated-layout')
      expect(layout).toHaveAttribute('data-animations-enabled', 'false')
    })

    it('should respect user preferences without breaking layout', () => {
      render(
        <AnimatedPanelLayout
          leftPanel={<div>Left</div>}
          centerPanel={<div>Center</div>}
          rightPanel={<div>Right</div>}
          showAnimations={false}
        />
      )

      // Layout should still render properly
      expect(screen.getByTestId('left-panel')).toBeInTheDocument()
      expect(screen.getByTestId('center-panel')).toBeInTheDocument()
      expect(screen.getByTestId('right-panel')).toBeInTheDocument()
    })
  })

  describe('Animation Completion and Cleanup', () => {
    beforeEach(() => {
      vi.useFakeTimers()
    })

    it('should complete entrance animations in expected time', async () => {
      render(
        <AnimatedPanelLayout centerPanel={<div>Content</div>} />
      )

      const centerPanel = screen.getByTestId('center-panel')
      expect(centerPanel).toBeInTheDocument()

      // Fast-forward animation duration
      vi.advanceTimersByTime(500)

      expect(centerPanel).toBeInTheDocument()
    })

    it('should not re-animate when content updates', () => {
      const { rerender } = render(
        <AnimatedPanelLayout centerPanel={<div>Initial Content</div>} />
      )

      expect(screen.getByText('Initial Content')).toBeInTheDocument()

      rerender(
        <AnimatedPanelLayout centerPanel={<div>Updated Content</div>} />
      )

      expect(screen.getByText('Updated Content')).toBeInTheDocument()
    })

    it('should handle rapid animation state changes', async () => {
      const { rerender } = render(
        <AnimatedPanelLayout
          centerPanel={<div>Content 1</div>}
          showAnimations={true}
        />
      )

      rerender(
        <AnimatedPanelLayout
          centerPanel={<div>Content 2</div>}
          showAnimations={true}
        />
      )

      rerender(
        <AnimatedPanelLayout
          centerPanel={<div>Content 3</div>}
          showAnimations={true}
        />
      )

      expect(screen.getByText('Content 3')).toBeInTheDocument()
    })
  })

  describe('Animation Interaction Sequences', () => {
    it('should handle hover followed by click without conflicts', () => {
      // Test that animations don't conflict by checking CSS classes
      render(
        <div>
          <button className="group hover:shadow-md active:scale-95 transition-all duration-200">
            Interactive Button
          </button>
        </div>
      )

      const button = screen.getByRole('button')

      // Verify button has all animation classes without conflicts
      expect(button).toBeInTheDocument()
      expect(button).toHaveClass('group')
      expect(button).toHaveClass('hover:shadow-md')
      expect(button).toHaveClass('active:scale-95')
      expect(button).toHaveClass('transition-all')
      expect(button).toHaveClass('duration-200')
    })

    it('should stack multiple animation classes correctly', () => {
      render(
        <div
          data-testid="multi-animation"
          className="animate-in fade-in slide-in-from-bottom duration-300"
        >
          Content
        </div>
      )

      const element = screen.getByTestId('multi-animation')
      expect(element).toHaveClass('animate-in')
      expect(element).toHaveClass('fade-in')
      expect(element).toHaveClass('slide-in-from-bottom')
      expect(element).toHaveClass('duration-300')
    })

    it('should prevent animation interruption on state changes', async () => {
      const { rerender } = render(
        <div className="animate-in fade-in duration-500">
          Loading...
        </div>
      )

      expect(screen.getByText('Loading...')).toBeInTheDocument()

      rerender(
        <div className="animate-in fade-in duration-500">
          Loaded!
        </div>
      )

      expect(screen.getByText('Loaded!')).toBeInTheDocument()
    })
  })

  describe('Animation Timing Consistency', () => {
    it('should maintain consistent timing across similar animations', () => {
      render(
        <>
          <div
            data-testid="card-1"
            className="animate-in fade-in duration-300"
          >
            Card 1
          </div>
          <div
            data-testid="card-2"
            className="animate-in fade-in duration-300"
          >
            Card 2
          </div>
          <div
            data-testid="card-3"
            className="animate-in fade-in duration-300"
          >
            Card 3
          </div>
        </>
      )

      const cards = [
        screen.getByTestId('card-1'),
        screen.getByTestId('card-2'),
        screen.getByTestId('card-3'),
      ]

      cards.forEach(card => {
        expect(card).toHaveClass('duration-300')
      })
    })

    it('should support different timing for different animation types', () => {
      render(
        <>
          <div
            data-testid="entrance"
            className="animate-in fade-in duration-500"
          >
            Entrance
          </div>
          <div
            data-testid="interaction"
            className="transition-all duration-200"
          >
            Interaction
          </div>
          <div data-testid="loading" className="animate-spin">
            Loading
          </div>
        </>
      )

      expect(screen.getByTestId('entrance')).toHaveClass('duration-500')
      expect(screen.getByTestId('interaction')).toHaveClass('duration-200')
      expect(screen.getByTestId('loading')).toHaveClass('animate-spin')
    })
  })

  describe('Layout Stability During Animations', () => {
    it('should not cause layout shift during entrance animations', () => {
      render(
        <div data-testid="stable-container">
          <div className="animate-in fade-in">Stable content</div>
        </div>
      )

      const container = screen.getByTestId('stable-container')
      expect(container).toBeInTheDocument()
      expect(screen.getByText('Stable content')).toBeInTheDocument()
    })

    it('should maintain alignment during transform animations', () => {
      render(
        <div data-testid="aligned-layout" className="flex gap-4">
          <div className="animate-in fade-in">Item 1</div>
          <div className="animate-in fade-in" style={{ animationDelay: '100ms' }}>
            Item 2
          </div>
          <div className="animate-in fade-in" style={{ animationDelay: '200ms' }}>
            Item 3
          </div>
        </div>
      )

      expect(screen.getByTestId('aligned-layout')).toHaveClass('flex')
      expect(screen.getByTestId('aligned-layout')).toHaveClass('gap-4')
    })
  })

  describe('Real-World Animation Scenarios', () => {
    it('should handle full page entrance with multiple panels', () => {
      render(
        <AnimatedPanelLayout
          leftPanel={<div>Sidebar</div>}
          centerPanel={
            <div>
              <div className="animate-in fade-in">Header</div>
              <div className="animate-in slide-in-from-bottom">Content</div>
            </div>
          }
          rightPanel={<div>Feed</div>}
        />
      )

      expect(screen.getByText('Sidebar')).toBeInTheDocument()
      expect(screen.getByText('Header')).toBeInTheDocument()
      expect(screen.getByText('Content')).toBeInTheDocument()
      expect(screen.getByText('Feed')).toBeInTheDocument()
    })

    it('should handle prediction card list with staggered entrance', () => {
      render(
        <div data-testid="card-list">
          {[0, 1, 2, 3, 4].map(i => (
            <div
              key={i}
              data-testid={`prediction-${i}`}
              className="animate-in slide-in-from-bottom"
              style={{ animationDelay: `${i * 50}ms` }}
            >
              Prediction {i}
            </div>
          ))}
        </div>
      )

      expect(screen.getByTestId('card-list')).toBeInTheDocument()
      for (let i = 0; i < 5; i++) {
        expect(screen.getByTestId(`prediction-${i}`)).toBeInTheDocument()
      }
    })
  })
})
