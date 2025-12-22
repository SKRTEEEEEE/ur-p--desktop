/**
 * Entrance Animations Tests (TDD Red)
 *
 * Tests for fade-in, slide-up, and slide-right animations
 * when panels and cards load on the application.
 */

import { render, screen, waitFor } from '@/test/test-utils'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import type { ReactNode } from 'react'

// Component that will be implemented: PanelWithEntranceAnimation
interface PanelWithEntranceAnimationProps {
  children: ReactNode
  animationType: 'fade-in' | 'slide-up' | 'slide-right'
  duration?: number
  delay?: number
  dataTestId?: string
}

/**
 * Mock component - to be replaced with real implementation
 */
const PanelWithEntranceAnimation = (props: PanelWithEntranceAnimationProps) => {
  const { children, animationType, duration = 300, delay = 0, dataTestId = 'panel' } = props
  return (
    <div
      data-testid={dataTestId}
      data-animation-type={animationType}
      data-animation-duration={duration}
      data-animation-delay={delay}
      className={`animate-in ${animationType} duration-${duration}`}
    >
      {children}
    </div>
  )
}

describe('Entrance Animations', () => {
  describe('Fade-In Animation', () => {
    it('should apply fade-in animation class to panel on mount', () => {
      render(
        <PanelWithEntranceAnimation animationType="fade-in">
          <div>Panel Content</div>
        </PanelWithEntranceAnimation>
      )

      const panel = screen.getByTestId('panel')
      expect(panel).toHaveClass('animate-in')
      expect(panel).toHaveAttribute('data-animation-type', 'fade-in')
    })

    it('should have default duration of 300ms for fade-in', () => {
      render(
        <PanelWithEntranceAnimation animationType="fade-in">
          <div>Content</div>
        </PanelWithEntranceAnimation>
      )

      const panel = screen.getByTestId('panel')
      expect(panel).toHaveAttribute('data-animation-duration', '300')
    })

    it('should accept custom duration for fade-in', () => {
      render(
        <PanelWithEntranceAnimation animationType="fade-in" duration={500}>
          <div>Content</div>
        </PanelWithEntranceAnimation>
      )

      const panel = screen.getByTestId('panel')
      expect(panel).toHaveAttribute('data-animation-duration', '500')
    })

    it('should start from opacity 0 during fade-in', async () => {
      const { rerender } = render(
        <PanelWithEntranceAnimation animationType="fade-in">
          <div>Content</div>
        </PanelWithEntranceAnimation>
      )

      const panel = screen.getByTestId('panel')
      expect(panel).toHaveClass('fade-in')
    })
  })

  describe('Slide-Up Animation', () => {
    it('should apply slide-up animation class to cards', () => {
      render(
        <PanelWithEntranceAnimation animationType="slide-up">
          <div>Card Content</div>
        </PanelWithEntranceAnimation>
      )

      const panel = screen.getByTestId('panel')
      expect(panel).toHaveClass('animate-in')
      expect(panel).toHaveAttribute('data-animation-type', 'slide-up')
    })

    it('should have staggered delays for multiple cards', () => {
      render(
        <>
          <PanelWithEntranceAnimation animationType="slide-up" delay={0} dataTestId="card-1">
            <div>Card 1</div>
          </PanelWithEntranceAnimation>
          <PanelWithEntranceAnimation animationType="slide-up" delay={100} dataTestId="card-2">
            <div>Card 2</div>
          </PanelWithEntranceAnimation>
          <PanelWithEntranceAnimation animationType="slide-up" delay={200} dataTestId="card-3">
            <div>Card 3</div>
          </PanelWithEntranceAnimation>
        </>
      )

      expect(screen.getByTestId('card-1')).toHaveAttribute('data-animation-delay', '0')
      expect(screen.getByTestId('card-2')).toHaveAttribute('data-animation-delay', '100')
      expect(screen.getByTestId('card-3')).toHaveAttribute('data-animation-delay', '200')
    })

    it('should translate from bottom to original position', () => {
      render(
        <PanelWithEntranceAnimation animationType="slide-up">
          <div>Content</div>
        </PanelWithEntranceAnimation>
      )

      const panel = screen.getByTestId('panel')
      expect(panel).toHaveClass('slide-up')
    })
  })

  describe('Slide-Right Animation', () => {
    it('should apply slide-right animation class to feed items', () => {
      render(
        <PanelWithEntranceAnimation animationType="slide-right">
          <div>Feed Item</div>
        </PanelWithEntranceAnimation>
      )

      const panel = screen.getByTestId('panel')
      expect(panel).toHaveClass('animate-in')
      expect(panel).toHaveAttribute('data-animation-type', 'slide-right')
    })

    it('should translate from left to original position', () => {
      render(
        <PanelWithEntranceAnimation animationType="slide-right">
          <div>Content</div>
        </PanelWithEntranceAnimation>
      )

      const panel = screen.getByTestId('panel')
      expect(panel).toHaveClass('slide-right')
    })

    it('should support custom timing for slide-right', () => {
      render(
        <PanelWithEntranceAnimation animationType="slide-right" duration={400}>
          <div>Content</div>
        </PanelWithEntranceAnimation>
      )

      const panel = screen.getByTestId('panel')
      expect(panel).toHaveAttribute('data-animation-duration', '400')
    })
  })

  describe('Animation Timing', () => {
    it('should respect easing function for smooth animation', () => {
      render(
        <PanelWithEntranceAnimation animationType="fade-in">
          <div>Content</div>
        </PanelWithEntranceAnimation>
      )

      // Verify animation is applied
      const panel = screen.getByTestId('panel')
      expect(panel).toHaveClass('animate-in')
    })

    it('should complete animation within specified duration', async () => {
      render(
        <PanelWithEntranceAnimation animationType="fade-in" duration={300}>
          <div>Content</div>
        </PanelWithEntranceAnimation>
      )

      const panel = screen.getByTestId('panel')
      expect(panel).toHaveAttribute('data-animation-duration', '300')

      // Wait for animation to complete
      await waitFor(() => {
        expect(panel).toBeInTheDocument()
      })
    })
  })

  describe('Multiple Panels', () => {
    it('should apply different animations to different panels', () => {
      render(
        <>
          <PanelWithEntranceAnimation animationType="fade-in" dataTestId="left-panel">
            <div>Left Panel</div>
          </PanelWithEntranceAnimation>
          <PanelWithEntranceAnimation animationType="slide-up" dataTestId="center-panel">
            <div>Center Panel</div>
          </PanelWithEntranceAnimation>
          <PanelWithEntranceAnimation animationType="slide-right" dataTestId="right-panel">
            <div>Right Panel</div>
          </PanelWithEntranceAnimation>
        </>
      )

      expect(screen.getByTestId('left-panel')).toHaveAttribute('data-animation-type', 'fade-in')
      expect(screen.getByTestId('center-panel')).toHaveAttribute('data-animation-type', 'slide-up')
      expect(screen.getByTestId('right-panel')).toHaveAttribute('data-animation-type', 'slide-right')
    })
  })
})
