/**
 * TodayStats component
 *
 * Displays today's statistics in a focused section.
 */

import { memo } from 'react'
import { cn } from '@/lib/utils'
import type { TodayStats as TodayStatsType } from '@/types/stats'
import {
  formatDuration,
  calculateSuccessRate,
  formatPercentage,
} from '@/types/stats'

export interface TodayStatsProps {
  stats: TodayStatsType
  className?: string
}

/**
 * TodayStats component (memoized for performance)
 */
export const TodayStats = memo(function TodayStats({
  stats,
  className,
}: TodayStatsProps) {
  const successRate = calculateSuccessRate(stats.success, stats.tasks)

  return (
    <div
      data-testid="today-stats"
      className={cn('space-y-4', className)}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold" data-testid="today-stats-title">
          Today
        </h3>
        <span className="text-2xl" aria-hidden="true">
          📅
        </span>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {/* Total tasks today */}
        <div
          className="rounded-lg border bg-card p-4 transition-colors hover:bg-accent/50"
          data-testid="today-stat-tasks"
        >
          <div className="text-sm text-muted-foreground">Tasks</div>
          <div className="text-2xl font-bold" data-testid="today-tasks-value">
            {stats.tasks}
          </div>
        </div>

        {/* Successful tasks */}
        <div
          className="rounded-lg border border-green-200 bg-green-50/50 p-4 transition-colors hover:bg-green-100/50 dark:border-green-800 dark:bg-green-950/20 dark:hover:bg-green-950/30"
          data-testid="today-stat-success"
        >
          <div className="text-sm text-muted-foreground">Success</div>
          <div
            className="text-2xl font-bold text-green-600 dark:text-green-400"
            data-testid="today-success-value"
          >
            {stats.success}
          </div>
        </div>

        {/* Error tasks */}
        <div
          className="rounded-lg border border-red-200 bg-red-50/50 p-4 transition-colors hover:bg-red-100/50 dark:border-red-800 dark:bg-red-950/20 dark:hover:bg-red-950/30"
          data-testid="today-stat-errors"
        >
          <div className="text-sm text-muted-foreground">Errors</div>
          <div
            className="text-2xl font-bold text-red-600 dark:text-red-400"
            data-testid="today-errors-value"
          >
            {stats.errors}
          </div>
        </div>

        {/* Success rate */}
        <div
          className="rounded-lg border bg-card p-4 transition-colors hover:bg-accent/50"
          data-testid="today-stat-success-rate"
        >
          <div className="text-sm text-muted-foreground">Success Rate</div>
          <div
            className="text-2xl font-bold"
            data-testid="today-success-rate-value"
          >
            {formatPercentage(successRate)}
          </div>
        </div>
      </div>

      {/* Total AI time */}
      <div
        className="rounded-lg border bg-card p-4"
        data-testid="today-stat-time"
      >
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Total AI Time</span>
          <span
            className="text-lg font-semibold"
            data-testid="today-time-value"
          >
            {formatDuration(stats.totalTimeMs || stats.total_time_ms || 0)}
          </span>
        </div>
      </div>
    </div>
  )
})
