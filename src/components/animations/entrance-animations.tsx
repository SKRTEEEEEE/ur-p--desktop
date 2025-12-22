/**
 * Entrance Animations Components
 *
 * Provides fade-in, slide-up, and slide-right animations
 * for panels and cards when they load in the application.
 */

import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export interface PanelWithEntranceAnimationProps {
  children: ReactNode
  animationType: 'fade-in' | 'slide-up' | 'slide-right'
  duration?: number
  delay?: number
  dataTestId?: string
  className?: string
}

/**
 * PanelWithEntranceAnimation - Wrapper component for entrance animations
 *
 * Provides smooth entrance animations using Tailwind animate utilities.
 * Supports fade-in, slide-up, and slide-right animations.
 *
 * @param children - Content to animate
 * @param animationType - Type of entrance animation
 * @param duration - Animation duration in milliseconds (default: 300)
 * @param delay - Animation delay in milliseconds (default: 0)
 * @param dataTestId - Test ID for the panel
 * @param className - Additional CSS classes
 *
 * @example
 * ```tsx
 * <PanelWithEntranceAnimation animationType="fade-in" duration={500}>
 *   <div>My Content</div>
 * </PanelWithEntranceAnimation>
 * ```
 */
export const PanelWithEntranceAnimation = ({
  children,
  animationType,
  duration = 300,
  delay = 0,
  dataTestId = 'panel',
  className,
}: PanelWithEntranceAnimationProps) => {
  return (
    <div
      data-testid={dataTestId}
      data-animation-type={animationType}
      data-animation-duration={duration}
      data-animation-delay={delay}
      className={cn(
        'animate-in',
        animationType,
        `duration-${duration}`,
        delay > 0 && `delay-${delay}`,
        className
      )}
      style={{
        animationDuration: `${duration}ms`,
        animationDelay: `${delay}ms`,
      }}
    >
      {children}
    </div>
  )
}

export default PanelWithEntranceAnimation
