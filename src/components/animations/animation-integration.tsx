/**
 * Animation Integration Components
 *
 * Provides coordinated animations across multiple panels
 * for cohesive application-wide animation experiences.
 */

import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export interface AnimatedPanelLayoutProps {
  leftPanel?: ReactNode
  centerPanel?: ReactNode
  rightPanel?: ReactNode
  dataTestId?: string
}

/**
 * AnimatedPanelLayout - Layout with coordinated panel animations
 *
 * Provides staggered entrance animations for a three-panel layout.
 *
 * @param leftPanel - Left sidebar content
 * @param centerPanel - Center main content
 * @param rightPanel - Right sidebar content
 * @param dataTestId - Test ID
 *
 * @example
 * ```tsx
 * <AnimatedPanelLayout
 *   leftPanel={<SessionList />}
 *   centerPanel={<PredictionPanel />}
 *   rightPanel={<FeedPanel />}
 * />
 * ```
 */
export const AnimatedPanelLayout = ({
  leftPanel,
  centerPanel,
  rightPanel,
  dataTestId = 'animated-layout',
}: AnimatedPanelLayoutProps) => {
  return (
    <div
      data-testid={dataTestId}
      className="flex h-full w-full"
    >
      {leftPanel && (
        <div
          data-testid="left-panel"
          className="animate-in fade-in slide-in-from-left-5 duration-300"
        >
          {leftPanel}
        </div>
      )}

      {centerPanel && (
        <div
          data-testid="center-panel"
          className="flex-1 animate-in fade-in slide-in-from-bottom-5 delay-100 duration-300"
        >
          {centerPanel}
        </div>
      )}

      {rightPanel && (
        <div
          data-testid="right-panel"
          className="animate-in fade-in slide-in-from-right-5 delay-200 duration-300"
        >
          {rightPanel}
        </div>
      )}
    </div>
  )
}

export default AnimatedPanelLayout
