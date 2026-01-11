/**
 * CyberpunkTimelineChart component
 *
 * Ultra futuristic cyberpunk styled timeline chart component for displaying activity over time
 */

import { memo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface TimelinePoint {
  date: string
  completedTasks: number
  failedTasks: number
  durationMs: number
}

interface CyberpunkTimelineChartProps {
  data: TimelinePoint[]
  title?: string
  className?: string
}

/**
 * CyberpunkTimelineChart component (memoized for performance)
 */
export const CyberpunkTimelineChart = memo(function CyberpunkTimelineChart({
  data,
  title = 'CYBER-TIMELINE ANALYSIS',
  className,
}: CyberpunkTimelineChartProps) {
  if (!data || data.length === 0) {
    return (
      <Card className={`bg-gray-900 border-cyan-500 shadow-lg shadow-cyan-500/20 ${className}`}>
        <CardHeader className="border-b border-cyan-500/30">
          <CardTitle className="text-cyan-400 font-mono text-xl tracking-wider">
            {title}
            <div className="h-0.5 bg-gradient-to-r from-transparent via-cyan-500 to-transparent mt-1"></div>
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="flex items-center justify-center h-64 text-cyan-300 font-mono">
            <div className="text-center">
              <div className="text-2xl mb-2 animate-pulse">█▓▒░ NULL ░▒▓█</div>
              <p className="text-sm opacity-70">NO DATA AVAILABLE FOR PERIOD</p>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  // Prepare data for the chart - use all data points without filtering
  const chartData = data.map((point, index) => ({
    ...point,
    index,
    totalTasks: point.completedTasks + point.failedTasks,
  }))

  if (chartData.length === 0) {
    return (
      <Card className={`bg-gray-900 border-cyan-500 shadow-lg shadow-cyan-500/20 ${className}`}>
        <CardHeader className="border-b border-cyan-500/30">
          <CardTitle className="text-cyan-400 font-mono text-xl tracking-wider">
            {title}
            <div className="h-0.5 bg-gradient-to-r from-transparent via-cyan-500 to-transparent mt-1"></div>
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="flex items-center justify-center h-64 text-cyan-300 font-mono">
            <div className="text-center">
              <div className="text-2xl mb-2 animate-pulse">█▓▒░ INACTIVE ░▒▓█</div>
              <p className="text-sm opacity-70">NO ACTIVITY RECORDED</p>
            </div>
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

  // Generate SVG path for completed tasks (green neon)
  const completedPath = chartData.map((point, i) => {
    const x = padding + (i / Math.max(chartData.length - 1, 1)) * chartWidth
    const y = height - padding - (point.completedTasks / maxValue) * chartHeight
    return `${i === 0 ? 'M' : 'L'} ${x} ${y}`
  }).join(' ')

  // Generate SVG path for failed tasks (red neon)
  const failedPath = chartData.map((point, i) => {
    const x = padding + (i / Math.max(chartData.length - 1, 1)) * chartWidth
    const y = height - padding - (point.failedTasks / maxValue) * chartHeight
    return `${i === 0 ? 'M' : 'L'} ${x} ${y}`
  }).join(' ')

  // Generate SVG path for total tasks (blue neon)
  const totalPath = chartData.map((point, i) => {
    const x = padding + (i / Math.max(chartData.length - 1, 1)) * chartWidth
    const y = height - padding - (point.totalTasks / maxValue) * chartHeight
    return `${i === 0 ? 'M' : 'L'} ${x} ${y}`
  }).join(' ')

  return (
    <Card className={`bg-gray-900 border-cyan-500 shadow-lg shadow-cyan-500/20 ${className}`}>
      <CardHeader className="border-b border-cyan-500/30">
        <CardTitle className="text-cyan-400 font-mono text-xl tracking-wider">
          {title}
          <div className="h-0.5 bg-gradient-to-r from-transparent via-cyan-500 to-transparent mt-1"></div>
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-6">
        <div className="space-y-6">
          {/* Futuristic Chart Visualization */}
          <div className="relative h-64 bg-black/30 rounded-lg border border-cyan-500/20 overflow-hidden">
            {/* Grid pattern */}
            <div className="absolute inset-0 opacity-20">
              <div className="grid grid-cols-10 grid-rows-10 h-full w-full">
                {Array.from({ length: 100 }).map((_, i) => (
                  <div key={i} className="border border-cyan-400/10"></div>
                ))}
              </div>
            </div>
            
            {/* Glowing center line */}
            <div className="absolute left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-cyan-500/30 to-transparent"></div>
            
            {/* Chart visualization */}
            <div className="relative h-full">
              <svg 
                viewBox={`0 0 ${width} ${height}`} 
                className="w-full h-full"
                preserveAspectRatio="none"
              >
                {/* Glow effect for completed tasks */}
                <defs>
                  <filter id="glow-completed">
                    <feGaussianBlur stdDeviation="2.5" result="coloredBlur"/>
                    <feMerge> 
                      <feMergeNode in="coloredBlur"/>
                      <feMergeNode in="SourceGraphic"/> 
                    </feMerge>
                  </filter>
                  <filter id="glow-failed">
                    <feGaussianBlur stdDeviation="2.5" result="coloredBlur"/>
                    <feMerge> 
                      <feMergeNode in="coloredBlur"/>
                      <feMergeNode in="SourceGraphic"/> 
                    </feMerge>
                  </filter>
                  <filter id="glow-total">
                    <feGaussianBlur stdDeviation="2.5" result="coloredBlur"/>
                    <feMerge> 
                      <feMergeNode in="coloredBlur"/>
                      <feMergeNode in="SourceGraphic"/> 
                    </feMerge>
                  </filter>
                </defs>

                {/* Completed tasks line with glow */}
                {completedPath && (
                  <>
                    <path
                      d={completedPath}
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      filter="url(#glow-completed)"
                      opacity="0.8"
                    />
                    {/* Animated points for completed tasks */}
                    {chartData.map((point, i) => {
                      const x = padding + (i / Math.max(chartData.length - 1, 1)) * chartWidth
                      const y = height - padding - (point.completedTasks / maxValue) * chartHeight
                      return (
                        <g key={`completed-${i}`}>
                          <circle
                            cx={x}
                            cy={y}
                            r="4"
                            fill="#10b981"
                            opacity="0.9"
                          >
                            <animate
                              attributeName="r"
                              values="4;5;4"
                              dur="2s"
                              repeatCount="indefinite"
                            />
                          </circle>
                          <circle
                            cx={x}
                            cy={y}
                            r="6"
                            fill="#10b981"
                            opacity="0.3"
                          >
                            <animate
                              attributeName="r"
                              values="6;8;6"
                              dur="2s"
                              repeatCount="indefinite"
                            />
                          </circle>
                        </g>
                      )
                    })}
                  </>
                )}

                {/* Failed tasks line with glow */}
                {failedPath && (
                  <>
                    <path
                      d={failedPath}
                      fill="none"
                      stroke="#ef4444"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      filter="url(#glow-failed)"
                      opacity="0.8"
                    />
                    {/* Animated points for failed tasks */}
                    {chartData.map((point, i) => {
                      const x = padding + (i / Math.max(chartData.length - 1, 1)) * chartWidth
                      const y = height - padding - (point.failedTasks / maxValue) * chartHeight
                      return (
                        <g key={`failed-${i}`}>
                          <circle
                            cx={x}
                            cy={y}
                            r="4"
                            fill="#ef4444"
                            opacity="0.9"
                          >
                            <animate
                              attributeName="r"
                              values="4;5;4"
                              dur="2s"
                              repeatCount="indefinite"
                              begin={i * 0.2}
                            />
                          </circle>
                          <circle
                            cx={x}
                            cy={y}
                            r="6"
                            fill="#ef4444"
                            opacity="0.3"
                          >
                            <animate
                              attributeName="r"
                              values="6;8;6"
                              dur="2s"
                              repeatCount="indefinite"
                              begin={i * 0.2}
                            />
                          </circle>
                        </g>
                      )
                    })}
                  </>
                )}

                {/* Total tasks line with glow */}
                {totalPath && (
                  <>
                    <path
                      d={totalPath}
                      fill="none"
                      stroke="#3b82f6"
                      strokeWidth="2"
                      strokeDasharray="6 4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      filter="url(#glow-total)"
                      opacity="0.7"
                    />
                    {/* Animated points for total tasks */}
                    {chartData.map((point, i) => {
                      const x = padding + (i / Math.max(chartData.length - 1, 1)) * chartWidth
                      const y = height - padding - (point.totalTasks / maxValue) * chartHeight
                      return (
                        <g key={`total-${i}`}>
                          <circle
                            cx={x}
                            cy={y}
                            r="3"
                            fill="#3b82f6"
                            opacity="0.8"
                          >
                            <animate
                              attributeName="opacity"
                              values="0.8;1;0.8"
                              dur="1.5s"
                              repeatCount="indefinite"
                            />
                          </circle>
                        </g>
                      )
                    })}
                  </>
                )}
              </svg>
            </div>
          </div>

          {/* Futuristic Legend */}
          <div className="grid grid-cols-3 gap-4 pt-2">
            <div className="flex items-center gap-3">
              <div className="flex flex-col items-center">
                <div className="w-4 h-0.5 bg-green-500 animate-pulse"></div>
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              </div>
              <div>
                <div className="text-green-400 font-mono text-sm">COMPLETED</div>
                <div className="text-xs text-gray-400 font-mono">
                  {data.reduce((sum, point) => sum + point.completedTasks, 0)} TASKS
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex flex-col items-center">
                <div className="w-4 h-0.5 bg-red-500 animate-pulse"></div>
                <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
              </div>
              <div>
                <div className="text-red-400 font-mono text-sm">FAILED</div>
                <div className="text-xs text-gray-400 font-mono">
                  {data.reduce((sum, point) => sum + point.failedTasks, 0)} TASKS
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex flex-col items-center">
                <div className="w-4 h-0.5 bg-blue-500 animate-pulse" style={{ strokeDasharray: '2,1' }}></div>
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
              </div>
              <div>
                <div className="text-blue-400 font-mono text-sm">TOTAL</div>
                <div className="text-xs text-gray-400 font-mono">
                  {data.reduce((sum, point) => sum + point.completedTasks + point.failedTasks, 0)} TASKS
                </div>
              </div>
            </div>
          </div>

          {/* Data Matrix */}
          <div className="bg-black/20 rounded border border-cyan-500/20 p-3 font-mono text-xs">
            <div className="grid grid-cols-3 gap-2 text-cyan-300">
              <div className="text-center">
                <div className="text-green-400">MAX SUCCESS</div>
                <div className="text-white">{Math.max(...data.map(d => d.completedTasks), 0)}</div>
              </div>
              <div className="text-center">
                <div className="text-red-400">MAX FAILURE</div>
                <div className="text-white">{Math.max(...data.map(d => d.failedTasks), 0)}</div>
              </div>
              <div className="text-center">
                <div className="text-blue-400">PEAK LOAD</div>
                <div className="text-white">{maxValue}</div>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
})
