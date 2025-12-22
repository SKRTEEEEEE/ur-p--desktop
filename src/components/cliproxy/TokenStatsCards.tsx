/**
 * TokenStatsCards Component
 *
 * Displays 6 cards with token usage metrics in a responsive grid.
 * Cards: Total Requests, Input Tokens, Output Tokens, Cache Read, Cache Creation, Estimated Cost
 */

import { useTranslation } from 'react-i18next'
import {
  Activity,
  ArrowRight,
  ArrowLeft,
  Database,
  Save,
  DollarSign,
} from 'lucide-react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import type { UsageBreakdown } from '@/types/cliproxy'
import {
  formatNumber,
  formatNumberCompact,
  calculateCost,
  formatCurrency,
} from '@/lib/format'

interface TokenStatsCardsProps {
  /** Token usage statistics */
  stats: UsageBreakdown
  /** Whether data is loading */
  isLoading?: boolean
}

/**
 * Single stat card component
 */
interface StatCardProps {
  title: string
  value: number | string
  icon: React.ReactNode
  description?: string
  className?: string
}

function StatCard({
  title,
  value,
  icon,
  description,
  className,
}: StatCardProps) {
  return (
    <Card className={className}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <div className="text-muted-foreground">{icon}</div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {description && (
          <CardDescription className="text-xs">{description}</CardDescription>
        )}
      </CardContent>
    </Card>
  )
}

/**
 * Loading skeleton card
 */
function SkeletonCard() {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-5 w-5 rounded-full" />
      </CardHeader>
      <CardContent>
        <Skeleton className="h-8 w-32 mb-2" />
        <Skeleton className="h-3 w-40" />
      </CardContent>
    </Card>
  )
}

/**
 * Grid of 6 token stats cards
 *
 * @example
 * ```tsx
 * <TokenStatsCards
 *   stats={usageData.by_provider}
 *   isLoading={isLoading}
 * />
 * ```
 */
export function TokenStatsCards({
  stats,
  isLoading = false,
}: TokenStatsCardsProps) {
  const { t } = useTranslation()

  // Show skeletons while loading
  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    )
  }

  // Safely handle undefined or null stats
  const safeStats = stats || {
    requests: 0,
    input_tokens: 0,
    output_tokens: 0,
    cache_read_tokens: 0,
    cache_creation_tokens: 0,
  }

  // Calculate estimated cost
  const cost = calculateCost(
    safeStats.input_tokens || 0,
    safeStats.output_tokens || 0,
    safeStats.cache_creation_tokens || 0,
    safeStats.cache_read_tokens || 0
  )

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      {/* Card 1: Total Requests */}
      <StatCard
        title={t('cliproxy.stats.totalRequests', 'Total Requests')}
        value={formatNumber(safeStats.requests || 0)}
        icon={<Activity className="h-4 w-4" />}
      />

      {/* Card 2: Input Tokens */}
      <StatCard
        title={t('cliproxy.stats.inputTokens', 'Input Tokens')}
        value={formatNumberCompact(safeStats.input_tokens || 0)}
        icon={<ArrowRight className="h-4 w-4 text-blue-500" />}
      />

      {/* Card 3: Output Tokens */}
      <StatCard
        title={t('cliproxy.stats.outputTokens', 'Output Tokens')}
        value={formatNumberCompact(safeStats.output_tokens || 0)}
        icon={<ArrowLeft className="h-4 w-4 text-purple-500" />}
      />

      {/* Card 4: Cache Read (savings) */}
      <StatCard
        title={t('cliproxy.stats.cacheRead', 'Cache Read')}
        value={formatNumberCompact(safeStats.cache_read_tokens || 0)}
        icon={<Database className="h-4 w-4 text-green-500" />}
        description={t('cliproxy.stats.cacheReadDesc', 'Cost savings')}
      />

      {/* Card 5: Cache Creation */}
      <StatCard
        title={t('cliproxy.stats.cacheCreation', 'Cache Creation')}
        value={formatNumberCompact(safeStats.cache_creation_tokens || 0)}
        icon={<Save className="h-4 w-4 text-orange-500" />}
      />

      {/* Card 6: Estimated Cost */}
      <StatCard
        title={t('cliproxy.stats.estimatedCost', 'Estimated Cost')}
        value={formatCurrency(cost)}
        icon={<DollarSign className="h-4 w-4 text-red-500" />}
        description={t(
          'cliproxy.stats.costDisclaimer',
          'Based on Claude Sonnet 4 pricing'
        )}
      />
    </div>
  )
}
