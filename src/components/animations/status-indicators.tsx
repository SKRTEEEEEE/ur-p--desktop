/**
 * Status Indicators Components
 *
 * Provides pulsing indicators, loading spinners, and progress bars
 * for showing application state.
 */

import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export interface PulsingIndicatorProps {
  isActive: boolean
  size?: 'sm' | 'md' | 'lg'
  color?: string
  dataTestId?: string
}

export interface LoadingSpinnerProps {
  isLoading: boolean
  size?: 'sm' | 'md' | 'lg'
  dataTestId?: string
}

export interface ProgressBarProps {
  progress: number // 0-100
  showPercentage?: boolean
  color?: string
  dataTestId?: string
}

const sizeClasses = {
  sm: 'h-2 w-2',
  md: 'h-3 w-3',
  lg: 'h-4 w-4',
}

/**
 * PulsingIndicator - Animated dot for showing active status
 *
 * @param isActive - Whether the indicator should pulse
 * @param size - Size of the indicator (default: 'md')
 * @param color - Background color (default: 'bg-green-500')
 * @param dataTestId - Test ID
 */
export const PulsingIndicator = ({
  isActive,
  size = 'md',
  color = 'bg-green-500',
  dataTestId = 'pulsing-indicator',
}: PulsingIndicatorProps) => {
  return (
    <div
      data-testid={dataTestId}
      data-is-active={isActive}
      className={cn(
        'rounded-full',
        sizeClasses[size],
        color,
        isActive && 'animate-pulse'
      )}
      aria-label={isActive ? 'Active' : 'Inactive'}
    />
  )
}

/**
 * LoadingSpinner - Rotating spinner for loading states
 *
 * @param isLoading - Whether to show the spinner
 * @param size - Size of the spinner (default: 'md')
 * @param dataTestId - Test ID
 */
export const LoadingSpinner = ({
  isLoading,
  size = 'md',
  dataTestId = 'loading-spinner',
}: LoadingSpinnerProps) => {
  if (!isLoading) return null

  return (
    <div
      data-testid={dataTestId}
      data-is-loading={isLoading}
      className={cn(
        'animate-spin rounded-full border-2 border-current border-t-transparent',
        sizeClasses[size]
      )}
      role="status"
      aria-label="Loading"
    />
  )
}

/**
 * ProgressBar - Animated progress bar
 *
 * @param progress - Progress value (0-100)
 * @param showPercentage - Whether to show percentage text (default: false)
 * @param color - Bar color (default: 'bg-primary')
 * @param dataTestId - Test ID
 */
export const ProgressBar = ({
  progress,
  showPercentage = false,
  color = 'bg-primary',
  dataTestId = 'progress-bar',
}: ProgressBarProps) => {
  const clampedProgress = Math.max(0, Math.min(100, progress))

  return (
    <div data-testid={dataTestId} className="w-full">
      {showPercentage && (
        <div className="mb-1 text-sm text-muted-foreground">
          {clampedProgress}%
        </div>
      )}
      <div
        className="h-2 overflow-hidden rounded-full bg-muted"
        role="progressbar"
        aria-valuenow={clampedProgress}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={cn('h-full transition-all duration-300', color)}
          style={{ width: `${clampedProgress}%` }}
          data-testid="progress-bar-fill"
        />
      </div>
    </div>
  )
}

export default {
  PulsingIndicator,
  LoadingSpinner,
  ProgressBar,
}
