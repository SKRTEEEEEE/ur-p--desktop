/**
 * ProjectTimeline component
 *
 * Timeline component with filtering options for project-specific activity
 */

import { memo, useState, useMemo, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { formatDuration, formatNumber } from '@/types/stats'
import { commands } from '@/lib/bindings'
import { CyberpunkTimelineChart } from './CyberpunkTimelineChart'

export type TimeRange = '1day' | '1week' | '1month' | '3months' | '1year'

interface TimelineData {
  date: string
  completedTasks: number
  failedTasks: number
  durationMs: number
}

interface ProjectTimelineProps {
  selectedProject?: string | null
  className?: string
}

// Time range options configuration
const timeRangeOptions: { value: TimeRange; label: string; days: number }[] = [
  { value: '1day', label: '1 Day', days: 1 },
  { value: '1week', label: '1 Week', days: 7 },
  { value: '1month', label: '1 Month', days: 30 },
  { value: '3months', label: '3 Months', days: 90 },
  { value: '1year', label: '1 Year', days: 365 },
]

// Convert days to appropriate time range value
const getRangeFromDays = (days: number): TimeRange => {
  if (days <= 1) return '1day'
  if (days <= 7) return '1week'
  if (days <= 30) return '1month'
  if (days <= 90) return '3months'
  return '1year'
}

/**
 * Process raw task data to generate timeline data for a specific project and time range
 */
const processTimelineData = (rawData: any, projectName: string, days: number): TimelineData[] => {
  if (!rawData || !rawData.tasks) return []

  // Calculate date range
  const endDate = new Date()
  const startDate = new Date()
  startDate.setDate(startDate.getDate() - days)

  // Initialize daily data with zeros for the date range
  const timelineData: TimelineData[] = []
  for (let i = 0; i <= days; i++) {
    const currentDate = new Date()
    currentDate.setDate(endDate.getDate() - i)
    const dateStr = currentDate.toISOString().split('T')[0]
    
    timelineData.push({
      date: dateStr,
      completedTasks: 0,
      failedTasks: 0,
      durationMs: 0
    })
  }

  // Process each task
  for (const task of rawData.tasks) {
    // Check if task belongs to the selected project
    if (task.repoName !== projectName) continue

    // Get task date
    const taskDate = task.timeline?.createdAt ? new Date(task.timeline.createdAt) : null
    if (!taskDate || isNaN(taskDate.getTime())) continue

    // Check if task is within our date range
    if (taskDate < startDate || taskDate > endDate) continue

    // Format task date to YYYY-MM-DD
    const taskDateStr = taskDate.toISOString().split('T')[0]
    
    // Find corresponding day in timeline data
    const dayIndex = timelineData.findIndex(day => day.date === taskDateStr)
    if (dayIndex !== -1) {
      // Count status
      const status = task.result?.status || 'unknown'
      if (status === 'completed') {
        timelineData[dayIndex].completedTasks++
      } else if (status === 'failed' || status === 'error') {
        timelineData[dayIndex].failedTasks++
      }

      // Add duration
      if (task.sessions) {
        for (const sessionData of Object.values(task.sessions)) {
          if (sessionData && typeof sessionData === 'object' && sessionData.durationMs) {
            timelineData[dayIndex].durationMs += sessionData.durationMs
          }
        }
      }
    }
  }

  return timelineData
}

/**
 * ProjectTimeline component (memoized for performance)
 */
export const ProjectTimeline = memo(function ProjectTimeline({
  selectedProject,
  className,
}: ProjectTimelineProps) {
  const [selectedRange, setSelectedRange] = useState<TimeRange>('1week')
  const [rawData, setRawData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Load raw data when component mounts
  useEffect(() => {
    const loadData = async () => {
      if (!selectedProject) {
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        setError(null)
        const result = await commands.loadAllTasksData()
        
        if (result.status === 'ok') {
          setRawData(result.data)
        } else {
          setError(result.error)
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error')
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [selectedProject])

  // Get days for selected range
  const selectedRangeDays = timeRangeOptions.find(opt => opt.value === selectedRange)?.days || 7

  // Process timeline data based on selected range and project
  const timelineData = useMemo(() => {
    if (!rawData || !selectedProject) return []
    return processTimelineData(rawData, selectedProject, selectedRangeDays)
  }, [rawData, selectedProject, selectedRangeDays])

  // Calculate statistics from timeline data
  const stats = useMemo(() => {
    const totalCompleted = timelineData.reduce((sum, day) => sum + day.completedTasks, 0)
    const totalFailed = timelineData.reduce((sum, day) => sum + day.failedTasks, 0)
    const totalDuration = timelineData.reduce((sum, day) => sum + day.durationMs, 0)
    
    return {
      totalTasks: totalCompleted + totalFailed,
      completedTasks: totalCompleted,
      failedTasks: totalFailed,
      totalDuration,
      successRate: totalCompleted + totalFailed > 0 
        ? Math.round((totalCompleted / (totalCompleted + totalFailed)) * 100)
        : 0,
    }
  }, [timelineData])

  if (!selectedProject) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
        <div className="text-center p-6">
          <div className="text-xl mb-2">No Project Selected</div>
          <p>Select a repository from the sidebar to view project timeline</p>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
        <div className="text-center p-6">
          <div className="text-xl mb-2">Loading Timeline Data...</div>
          <p>Fetching task history from ~/.agent666/tasks/</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-red-500">
        <div className="text-center p-6">
          <div className="text-xl mb-2">Error Loading Data</div>
          <p>{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className={cn('space-y-6', className)}>
      {/* Time range selector */}
      <div className="flex flex-wrap gap-2">
        {timeRangeOptions.map(option => (
          <Button
            key={option.value}
            variant={selectedRange === option.value ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSelectedRange(option.value)}
            data-testid={`timeline-range-${option.value}`}
          >
            {option.label}
          </Button>
        ))}
      </div>

      {/* Summary statistics */}
      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
        <div className="rounded-lg border bg-card p-4">
          <div className="text-sm text-muted-foreground">Total Tasks</div>
          <div className="text-2xl font-bold" data-testid="timeline-total-tasks">
            {formatNumber(stats.totalTasks)}
          </div>
        </div>
        <div className="rounded-lg border border-green-200 bg-green-50/50 p-4 dark:border-green-800 dark:bg-green-950/20">
          <div className="text-sm text-muted-foreground">Completed</div>
          <div className="text-2xl font-bold text-green-600 dark:text-green-400" data-testid="timeline-completed">
            {formatNumber(stats.completedTasks)}
          </div>
        </div>
        <div className="rounded-lg border border-red-200 bg-red-50/50 p-4 dark:border-red-800 dark:bg-red-950/20">
          <div className="text-sm text-muted-foreground">Failed</div>
          <div className="text-2xl font-bold text-red-600 dark:text-red-400" data-testid="timeline-failed">
            {formatNumber(stats.failedTasks)}
          </div>
        </div>
        <div className="rounded-lg border bg-card p-4">
          <div className="text-sm text-muted-foreground">Success Rate</div>
          <div className="text-2xl font-bold" data-testid="timeline-success-rate">
            {stats.successRate}%
          </div>
        </div>
      </div>

      {/* Timeline chart */}
      <CyberpunkTimelineChart 
        data={timelineData}
        title={`${selectedProject} - Last ${timeRangeOptions.find(opt => opt.value === selectedRange)?.label}`}
      />

      {/* Activity list */}
      <div className="rounded-lg border bg-card p-4">
        <h4 className="font-semibold mb-3">Recent Activity</h4>
        <div className="space-y-3">
          {timelineData.slice(-5).reverse().map((day) => (
            <div key={day.date} className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">{day.date}</span>
              <div className="flex items-center gap-4">
                <span className="text-green-600">{day.completedTasks} completed</span>
                <span className="text-red-600">{day.failedTasks} failed</span>
                <span className="text-muted-foreground">{formatDuration(day.durationMs)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
})

// Helper function for className merging
function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ')
}
