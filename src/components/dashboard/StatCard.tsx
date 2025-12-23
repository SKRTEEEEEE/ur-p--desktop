/**
 * StatCard component
 *
 * Displays a single statistic in a card format with icon, title, value, and optional subtitle.
 */

import { memo } from 'react'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader } from '@/components/ui/card'

export interface StatCardProps {
  icon: string // Emoji icon
  title: string
  value: string
  subtitle?: string
  variant?: 'default' | 'success' | 'warning' | 'error'
  className?: string
  'data-testid'?: string
}

/**
 * Get variant styling classes
 */
function getVariantClasses(variant: StatCardProps['variant']) {
  switch (variant) {
    case 'success':
      return 'border-green-200 dark:border-green-800 bg-green-50/50 dark:bg-green-950/20'
    case 'warning':
      return 'border-yellow-200 dark:border-yellow-800 bg-yellow-50/50 dark:bg-yellow-950/20'
    case 'error':
      return 'border-red-200 dark:border-red-800 bg-red-50/50 dark:bg-red-950/20'
    default:
      return 'border-border'
  }
}

/**
 * StatCard component (memoized for performance)
 */
export const StatCard = memo(function StatCard({
  icon,
  title,
  value,
  subtitle,
  variant = 'default',
  className,
  'data-testid': testId,
}: StatCardProps) {
  const variantClasses = getVariantClasses(variant)

  return (
    <Card
      data-testid={testId || 'stat-card'}
      className={cn(
        'transition-all hover:shadow-md',
        variantClasses,
        className
      )}
    >
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <h3 className="text-sm font-medium text-muted-foreground" data-testid="stat-title">
          {title}
        </h3>
        <span className="text-2xl" aria-hidden="true" data-testid="stat-icon">
          {icon}
        </span>
      </CardHeader>
      <CardContent>
        <div className="space-y-1">
          <div
            className="text-2xl font-bold"
            data-testid="stat-value"
          >
            {value}
          </div>
          {subtitle && (
            <p
              className="text-xs text-muted-foreground"
              data-testid="stat-subtitle"
            >
              {subtitle}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  )
})
