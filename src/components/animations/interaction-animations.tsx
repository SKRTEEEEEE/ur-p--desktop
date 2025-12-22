/**
 * Interaction Animations Components
 *
 * Provides hover elevation, click feedback, and ripple effects
 * for interactive elements.
 */

import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export interface InteractiveComponentProps {
  children: ReactNode
  enableHoverElevation?: boolean
  enableClickFeedback?: boolean
  enableRipple?: boolean
  dataTestId?: string
  className?: string
}

/**
 * InteractiveCardComponent - Card with hover and click animations
 *
 * Provides smooth hover elevation and click feedback for interactive cards.
 *
 * @param children - Card content
 * @param enableHoverElevation - Enable hover shadow effect (default: true)
 * @param enableClickFeedback - Enable click scale-down effect (default: true)
 * @param enableRipple - Enable ripple effect (default: false)
 * @param dataTestId - Test ID
 * @param className - Additional CSS classes
 *
 * @example
 * ```tsx
 * <InteractiveCardComponent>
 *   <div>My Card Content</div>
 * </InteractiveCardComponent>
 * ```
 */
export const InteractiveCardComponent = ({
  children,
  enableHoverElevation = true,
  enableClickFeedback = true,
  enableRipple = false,
  dataTestId = 'interactive-card',
  className,
}: InteractiveComponentProps) => {
  return (
    <div
      data-testid={dataTestId}
      data-hover-elevation={enableHoverElevation}
      data-click-feedback={enableClickFeedback}
      data-ripple={enableRipple}
      className={cn(
        'transition-all duration-200',
        enableHoverElevation && 'hover:shadow-md hover:-translate-y-0.5',
        enableClickFeedback && 'active:scale-95',
        enableRipple && 'relative overflow-hidden',
        className
      )}
    >
      {children}
    </div>
  )
}

export default InteractiveCardComponent
