/**
 * TimelineChart component
 *
 * Visual timeline chart component for displaying activity over time using line charts
 */

import { memo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface TimelinePoint {
  date: string
  completedTasks: number
  failedTasks: number
  durationMs: number
}

interface TimelineChartProps {
  data: TimelinePoint[]
  title?: string
  className?: string
}

/**
 * TimelineChart component (memoized for performance)
 */
export const TimelineChart = memo(function TimelineChart({
  data,
  title = 'Activity Timeline',
  className,
}: TimelineChartProps) {
  if (!data || data.length === 0) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-64 text-muted-foreground">
            <p>No data available for the selected period</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  // Prepare data for the chart
  const chartData = data.map((point, index) => ({
    ...point,
    index,
    totalTasks: point.completedTasks + point.failedTasks,
  })).filter(point => point.totalTasks > 0) // Only include points with tasks

  if (chartData.length === 0) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-64 text-muted-foreground">
            <p>No activity recorded for the selected period</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  // Find max value for scaling the chart
  const maxValue = Math.max(
    ...chartData.map(d => d.totalTasks),
    1 // Ensure we have at least 1 for scaling
  )

  // Calculate dimensions
  const width = 100 // Will be scaled with percentage
  const height = 200
  const padding = 20
  const chartWidth = width - 2 * padding
  const chartHeight = height - 2 * padding

  // Generate SVG path for completed tasks
  const completedPath = chartData.map((point, i) => {
    const x = padding + (i / Math.max(chartData.length - 1, 1)) * chartWidth
    const y = height - padding - (point.completedTasks / maxValue) * chartHeight
    return `${i === 0 ? 'M' : 'L'} ${x} ${y}`
  }).join(' ')

  // Generate SVG path for failed tasks
  const failedPath = chartData.map((point, i) => {
    const x = padding + (i / Math.max(chartData.length - 1, 1)) * chartWidth
    const y = height - padding - (point.failedTasks / maxValue) * chartHeight
    return `${i === 0 ? 'M' : 'L'} ${x} ${y}`
  }).join(' ')

  // Generate SVG path for total tasks
  const totalPath = chartData.map((point, i) => {
    const x = padding + (i / Math.max(chartData.length - 1, 1)) * chartWidth
    const y = height - padding - (point.totalTasks / maxValue) * chartHeight
    return `${i === 0 ? 'M' : 'L'} ${x} ${y}`
  }).join(' ')

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Chart visualization */}
          <div className="relative h-60">
            <svg 
              viewBox={`0 0 ${width} ${height}`} 
              className="w-full h-full"
              preserveAspectRatio="none"
            >
              {/* Grid lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => (
                <g key={i}>
                  <line
                    x1={padding}
                    y1={padding + ratio * chartHeight}
                    x2={width - padding}
                    y2={padding + ratio * chartHeight}
                    stroke="#e5e7eb"
                    strokeWidth="0.5"
                  />
                  <text
                    x={padding - 5}
                    y={padding + ratio * chartHeight + 4}
                    fontSize="8"
                    textAnchor="end"
                    fill="#9ca3af"
                  >
                    {Math.round(maxValue * (1 - ratio))}
                  </text>
                </g>
              ))}

              {/* Completed tasks line */}
              {completedPath && (
                <>
                  <path
                    d={completedPath}
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {/* Points for completed tasks */}
                  {chartData.map((point, i) => {
                    const x = padding + (i / Math.max(chartData.length - 1, 1)) * chartWidth
                    const y = height - padding - (point.completedTasks / maxValue) * chartHeight
                    return (
                      <circle
                        key={`completed-${i}`}
                        cx={x}
                        cy={y}
                        r="3"
                        fill="#10b981"
                        title={`${point.date}: ${point.completedTasks} completed`}
                      />
                    )
                  })}
                </>
              )}

              {/* Failed tasks line */}
              {failedPath && (
                <>
                  <path
                    d={failedPath}
                    fill="none"
                    stroke="#ef4444"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {/* Points for failed tasks */}
                  {chartData.map((point, i) => {
                    const x = padding + (i / Math.max(chartData.length - 1, 1)) * chartWidth
                    const y = height - padding - (point.failedTasks / maxValue) * chartHeight
                    return (
                      <circle
                        key={`failed-${i}`}
                        cx={x}
                        cy={y}
                        r="3"
                        fill="#ef4444"
                        title={`${point.date}: ${point.failedTasks} failed`}
                      />
                    )
                  })}
                </>
              )}

              {/* Total tasks line */}
              {totalPath && (
                <>
                  <path
                    d={totalPath}
                    fill="none"
                    stroke="#3b82f6"
                    strokeWidth="2"
                    strokeDasharray="4 2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {/* Points for total tasks */}
                  {chartData.map((point, i) => {
                    const x = padding + (i / Math.max(chartData.length - 1, 1)) * chartWidth
                    const y = height - padding - (point.totalTasks / maxValue) * chartHeight
                    return (
                      <circle
                        key={`total-${i}`}
                        cx={x}
                        cy={y}
                        r="3"
                        fill="#3b82f6"
                        title={`${point.date}: ${point.totalTasks} total`}
                      />
                    )
                  })}
                </>
              )}

              {/* X-axis labels */}
              {chartData.filter((_, i) => i % Math.ceil(chartData.length / 6) === 0).map((point, i) => {
                const x = padding + (point.index / Math.max(chartData.length - 1, 1)) * chartWidth
                return (
                  <text
                    key={`label-${point.index}`}
                    x={x}
                    y={height - 5}
                    fontSize="8"
                    textAnchor="middle"
                    fill="#9ca3af"
                  >
                    {new Date(point.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </text>
                )
              })}
            </svg>
          </div>

          {/* Legend */}
          <div className="flex justify-center gap-6 pt-2 flex-wrap">
            <div className="flex items-center gap-2">
              <div className="w-3 h-0.5 bg-green-500"></div>
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="text-sm text-muted-foreground">Completed</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-0.5 bg-red-500"></div>
              <div className="w-2 h-2 bg-red-500 rounded-full"></div>
              <span className="text-sm text-muted-foreground">Failed</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-0.5 bg-blue-500" style={{ strokeDasharray: '2,1' }}></div>
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span className="text-sm text-muted-foreground">Total</span>
            </div>
          </div>

          {/* Stats summary */}
          <div className="grid grid-cols-3 gap-4 pt-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {data.reduce((sum, point) => sum + point.completedTasks, 0)}
              </div>
              <div className="text-sm text-muted-foreground">Completed</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">
                {data.reduce((sum, point) => sum + point.failedTasks, 0)}
              </div>
              <div className="text-sm text-muted-foreground">Failed</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">
                {data.reduce((sum, point) => sum + point.completedTasks + point.failedTasks, 0)}
              </div>
              <div className="text-sm text-muted-foreground">Total</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
})
