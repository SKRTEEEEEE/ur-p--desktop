/**
 * Dashboard component
 *
 * Main dashboard view showing global and daily statistics for Agent666.
 */

import { memo } from 'react'
import { cn } from '@/lib/utils'
import { ScrollArea } from '@/components/ui/scroll-area'
import type { GlobalStats } from '@/types/stats'
import {
  formatNumber,
  formatDuration,
  formatPercentage,
  calculateSuccessRate,
} from '@/types/stats'
import { StatCard } from './StatCard'
import { TodayStats } from './TodayStats'

export interface DashboardProps {
  stats: GlobalStats | null
  className?: string
}

/**
 * Dashboard component (memoized for performance)
 */
export const Dashboard = memo(function Dashboard({
  stats,
  className,
}: DashboardProps) {
  // Handle null stats case
  if (!stats) {
    return (
      <div className="flex h-full w-full items-center justify-center p-6">
        <div className="text-center">
          <div className="mb-4 text-2xl">No statistics available</div>
          <div className="text-muted-foreground">
            Please ensure Agent666 CLI has generated task data in ~/.agent666/tasks/
          </div>
        </div>
      </div>
    )
  }

  const globalSuccessRate = calculateSuccessRate(stats.completed, stats.totalTasks)

  return (
    <ScrollArea className="h-full w-full" data-testid="dashboard-scroll">
      <div
        data-testid="dashboard"
        className={cn('space-y-8 p-6', className)}
      >
      {/* Dashboard title */}
      <div>
        <h1
          className="text-3xl font-bold tracking-tight"
          data-testid="dashboard-title"
        >
          Agent666 Dashboard
        </h1>
        <p className="text-muted-foreground">
          Overview of your AI automation activity
        </p>
      </div>

      {/* Global Stats Section */}
      <section data-testid="global-stats-section">
        <h2 className="mb-4 text-xl font-semibold">Global Statistics</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Total Tasks */}
          <StatCard
            data-testid="stat-card-total-tasks"
            icon="📊"
            title="Total Tasks"
            value={formatNumber(stats.totalTasks)}
            subtitle="All time"
            variant="default"
          />

          {/* Completed Tasks */}
          <StatCard
            data-testid="stat-card-completed"
            icon="✅"
            title="Completed"
            value={formatNumber(stats.completed)}
            subtitle={`${formatPercentage(globalSuccessRate)} success rate`}
            variant="success"
          />

          {/* Average Duration */}
          <StatCard
            data-testid="stat-card-avg-duration"
            icon="⏱️"
            title="Avg Duration"
            value={formatDuration(stats.avgDurationMs)}
            subtitle="Per task"
            variant="default"
          />

          {/* Token Estimate */}
          <StatCard
            data-testid="stat-card-tokens"
            icon="🔤"
            title="Tokens Used"
            value={formatNumber(stats.tokenEstimate)}
            subtitle="Total estimate"
            variant="default"
          />

          {/* Session Reuse Rate */}
          <StatCard
            data-testid="stat-card-reuse-rate"
            icon="♻️"
            title="Session Reuse"
            value={formatPercentage(stats.sessionReuseRate * 100)}
            subtitle="Efficiency"
            variant="success"
          />

          {/* Most Active Repo */}
          <StatCard
            data-testid="stat-card-active-repo"
            icon="📁"
            title="Most Active"
            value={stats.mostActiveRepo || 'N/A'}
            subtitle="Repository"
            variant="default"
          />

          {/* Errors */}
          <StatCard
            data-testid="stat-card-errors"
            icon="❌"
            title="Errors"
            value={formatNumber(stats.errors)}
            subtitle={`${formatPercentage((stats.errors / stats.totalTasks) * 100)} error rate`}
            variant="error"
          />

          {/* Placeholder for future metric */}
          <StatCard
            data-testid="stat-card-placeholder"
            icon="📈"
            title="Timeline"
            value="Coming Soon"
            subtitle="Activity chart"
            variant="default"
          />
        </div>
      </section>

      {/* Today Stats Section */}
      <section data-testid="today-stats-section">
        <TodayStats stats={stats.todayStats} />
      </section>

      {/* Empty state for timeline (future feature) */}
      <section
        data-testid="timeline-placeholder"
        className="rounded-lg border border-dashed p-8 text-center"
      >
        <div className="mx-auto max-w-md space-y-2">
          <div className="text-4xl" aria-hidden="true">
            📈
          </div>
          <h3 className="text-lg font-semibold">Activity Timeline</h3>
          <p className="text-sm text-muted-foreground">
            Task execution timeline chart coming soon
          </p>
        </div>
      </section>
      </div>
    </ScrollArea>
  )
})
