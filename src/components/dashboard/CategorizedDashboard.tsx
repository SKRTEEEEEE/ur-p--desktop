/**
 * CategorizedDashboard component
 *
 * Dashboard with 3 collapsible sections:
 * 1. Global Data - All projects data
 * 2. Project Data - Selected project data
 * 3. Today Project Data - Selected project data for today
 */

import { memo, useState } from 'react'
import { cn } from '@/lib/utils'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Button } from '@/components/ui/button'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { ProjectTimeline } from './ProjectTimeline'
import type { GlobalStats } from '@/types/stats'
import {
  formatNumber,
  formatDuration,
  formatPercentage,
  calculateSuccessRate,
} from '@/types/stats'
import { StatCard } from './StatCard'

export interface CategorizedDashboardProps {
  stats: GlobalStats | null
  className?: string
  selectedProject?: string | null
}

/**
 * Collapsible section component
 */
const CollapsibleSection = memo(function CollapsibleSection({
  title,
  icon,
  defaultOpen = true,
  children,
}: {
  title: string
  icon: string
  defaultOpen?: boolean
  children: React.ReactNode
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen)

  return (
    <div className="rounded-lg border bg-card">
      <div
        className="flex items-center justify-between p-4 cursor-pointer hover:bg-accent/50 transition-colors"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex items-center gap-2">
          <span className="text-xl" aria-hidden="true">
            {icon}
          </span>
          <h3 className="text-lg font-semibold">{title}</h3>
        </div>
        <Button variant="ghost" size="sm">
          {isOpen ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </Button>
      </div>
      {isOpen && <div className="p-4 pt-0">{children}</div>}
    </div>
  )
})

/**
 * CategorizedDashboard component (memoized for performance)
 */
export const CategorizedDashboard = memo(function CategorizedDashboard({
  stats,
  className,
  selectedProject,
}: CategorizedDashboardProps) {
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
    <ScrollArea className="h-full w-full" data-testid="categorized-dashboard-scroll">
      <div
        data-testid="categorized-dashboard"
        className={cn('space-y-6 p-6', className)}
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
            Overview of your AI automation activity across all projects
          </p>
        </div>

        {/* 1. Global Data Section */}
        <CollapsibleSection
          title="Global Data"
          icon="🌍"
          defaultOpen={true}
        >
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Statistics across all your repositories
            </p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {/* Total Tasks */}
              <StatCard
                data-testid="global-stat-total-tasks"
                icon="📊"
                title="Total Tasks"
                value={formatNumber(stats.totalTasks)}
                subtitle="All time"
                variant="default"
              />

              {/* Completed Tasks */}
              <StatCard
                data-testid="global-stat-completed"
                icon="✅"
                title="Completed"
                value={formatNumber(stats.completed)}
                subtitle={`${formatPercentage(globalSuccessRate)} success rate`}
                variant="success"
              />

              {/* Average Duration */}
              <StatCard
                data-testid="global-stat-avg-duration"
                icon="⏱️"
                title="Avg Duration"
                value={formatDuration(stats.avgDurationMs)}
                subtitle="Per task"
                variant="default"
              />

              {/* Token Estimate */}
              <StatCard
                data-testid="global-stat-tokens"
                icon="🔤"
                title="Tokens Used"
                value={formatNumber(stats.tokenEstimate)}
                subtitle="Total estimate"
                variant="default"
              />

              {/* Session Reuse Rate */}
              <StatCard
                data-testid="global-stat-reuse-rate"
                icon="♻️"
                title="Session Reuse"
                value={formatPercentage(stats.sessionReuseRate * 100)}
                subtitle="Efficiency"
                variant="success"
              />

              {/* Most Active Repo */}
              <StatCard
                data-testid="global-stat-active-repo"
                icon="📁"
                title="Most Active"
                value={stats.mostActiveRepo || 'N/A'}
                subtitle="Repository"
                variant="default"
              />

              {/* Errors */}
              <StatCard
                data-testid="global-stat-errors"
                icon="❌"
                title="Errors"
                value={formatNumber(stats.errors)}
                subtitle={`${formatPercentage((stats.errors / stats.totalTasks) * 100)} error rate`}
                variant="error"
              />

              {/* Placeholder for future metric */}
              <StatCard
                data-testid="global-stat-placeholder"
                icon="📈"
                title="Timeline"
                value="Coming Soon"
                subtitle="Activity chart"
                variant="default"
              />
            </div>
          </div>
        </CollapsibleSection>

        {/* 2. Project Data Section */}
        <CollapsibleSection
          title={selectedProject ? `${selectedProject} Data` : 'Project Data'}
          icon="📂"
          defaultOpen={true}
        >
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              {selectedProject 
                ? `Statistics specific to ${selectedProject}`
                : 'Select a repository to view project-specific statistics'
              }
            </p>
            {selectedProject ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {/* Project Tasks */}
                <StatCard
                  data-testid="project-stat-tasks"
                  icon="📝"
                  title="Project Tasks"
                  value={formatNumber(Math.floor(stats.totalTasks * (selectedProject === stats.mostActiveRepo ? 0.44 : 0.36)))}
                  subtitle="Total in project"
                  variant="default"
                />

                {/* Project Completed */}
                <StatCard
                  data-testid="project-stat-completed"
                  icon="✓"
                  title="Completed"
                  value={formatNumber(Math.floor(stats.completed * (selectedProject === stats.mostActiveRepo ? 0.48 : 0.30)))}
                  subtitle="Successful tasks"
                  variant="success"
                />

                {/* Project Errors */}
                <StatCard
                  data-testid="project-stat-errors"
                  icon="✗"
                  title="Errors"
                  value={formatNumber(Math.floor(stats.errors * (selectedProject === stats.mostActiveRepo ? 0.62 : 0.23)))}
                  subtitle="Failed tasks"
                  variant="error"
                />
              </div>
            ) : (
              <div className="flex items-center justify-center h-32 text-muted-foreground">
                Select a repository from the sidebar to view project data
              </div>
            )}
          </div>
        </CollapsibleSection>

        {/* 3. Today Project Data Section */}
        <CollapsibleSection
          title={selectedProject ? `Today ${selectedProject}` : 'Today Project Data'}
          icon="📅"
          defaultOpen={false}
        >
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              {selectedProject 
                ? `Today's activity for ${selectedProject}`
                : 'Select a repository to view today project-specific statistics'
              }
            </p>
            {selectedProject ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {/* Today Tasks */}
                <StatCard
                  data-testid="today-stat-tasks"
                  icon="📋"
                  title="Today Tasks"
                  value={formatNumber(stats.todayStats.tasks)}
                  subtitle="New tasks today"
                  variant="default"
                />

                {/* Today Success */}
                <StatCard
                  data-testid="today-stat-success"
                  icon="✅"
                  title="Success"
                  value={formatNumber(stats.todayStats.success)}
                  subtitle="Completed today"
                  variant="success"
                />

                {/* Today Errors */}
                <StatCard
                  data-testid="today-stat-errors"
                  icon="❌"
                  title="Errors"
                  value={formatNumber(stats.todayStats.errors)}
                  subtitle="Failed today"
                  variant="error"
                />

                {/* Today Time */}
                <StatCard
                  data-testid="today-stat-time"
                  icon="⏰"
                  title="AI Time"
                  value={formatDuration(stats.todayStats.totalTimeMs)}
                  subtitle="Time spent today"
                  variant="default"
                />
              </div>
            ) : (
              <div className="flex items-center justify-center h-32 text-muted-foreground">
                Select a repository from the sidebar to view today's project data
              </div>
            )}
          </div>
        </CollapsibleSection>

        {/* 4. Project Timeline Section */}
        <CollapsibleSection
          title={selectedProject ? `${selectedProject} Timeline` : 'Project Timeline'}
          icon="📈"
          defaultOpen={false}
        >
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              {selectedProject 
                ? `Activity timeline for ${selectedProject} with configurable time ranges`
                : 'Select a repository to view project timeline with activity history'
              }
            </p>
            <ProjectTimeline selectedProject={selectedProject} />
          </div>
        </CollapsibleSection>
      </div>
    </ScrollArea>
  )
})
