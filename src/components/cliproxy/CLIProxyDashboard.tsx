/**
 * CLIProxyDashboard Component
 *
 * Main dashboard view for CLIProxy token usage.
 * Displays header with connection status and stats cards grid.
 */

import { useTranslation } from 'react-i18next'
import { RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { TokenStatsCards } from './TokenStatsCards'
import { useUsageQuery } from '@/services/cliproxy/useUsageQuery'
import { useCLIProxyStore } from '@/store/cli-proxy-store'

interface CLIProxyDashboardProps {
  /** Proxy base URL */
  url?: string
  /** API secret/key */
  secret?: string
  /** Polling interval in ms (default: 5000) */
  pollingInterval?: number
}

/**
 * Format timestamp for "Last updated" display
 */
function formatTimestamp(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(date)
}

/**
 * Get connection status badge variant and text
 */
function getConnectionStatus(
  isLoading: boolean,
  isError: boolean,
  isSuccess: boolean
): { variant: 'default' | 'destructive' | 'secondary'; text: string } {
  if (isLoading) {
    return { variant: 'secondary', text: 'Connecting...' }
  }
  if (isError) {
    return { variant: 'destructive', text: 'Disconnected' }
  }
  if (isSuccess) {
    return { variant: 'default', text: 'Connected' }
  }
  return { variant: 'secondary', text: 'Unknown' }
}

/**
 * CLIProxy Dashboard with token usage stats
 *
 * Features:
 * - Header with connection status badge
 * - Last updated timestamp
 * - Manual refresh button
 * - 6-card grid with token metrics
 *
 * @example
 * ```tsx
 * <CLIProxyDashboard
 *   url="http://100.105.212.98:8317"
 *   secret="my-api-key"
 *   pollingInterval={5000}
 * />
 * ```
 */
export function CLIProxyDashboard({
  url: propsUrl = '',
  secret: propsSecret = '',
  pollingInterval = 5000,
}: CLIProxyDashboardProps) {
  const { t } = useTranslation()
  
  // Get config from store (this will have the loaded values)
  const storeUrl = useCLIProxyStore(state => state.url)
  const storeKey = useCLIProxyStore(state => state.key)
  const isConfigLoaded = useCLIProxyStore(state => state.isConfigLoaded)
  
  // Use store values if loaded, otherwise fall back to props
  const url = isConfigLoaded ? storeUrl : propsUrl
  const secret = isConfigLoaded ? storeKey : propsSecret

  console.log('[CLIProxyDashboard] Config state:', {
    isConfigLoaded,
    propsUrl,
    propsSecret: propsSecret ? '***' : 'empty',
    storeUrl,
    storeSecret: storeKey ? '***' : 'empty',
    finalUrl: url,
    finalSecret: secret ? '***' : 'empty',
    enabled: !!(url && secret),
  })

  // Fetch usage data with TanStack Query (always uses Bearer token)
  const { data, isLoading, isError, isSuccess, dataUpdatedAt, refetch } =
    useUsageQuery({
      url,
      secret,
      pollingInterval,
      enabled: !!(url && secret), // Only enable if config provided
    })

  console.log('[CLIProxyDashboard] Query state:', {
    isLoading,
    isError,
    isSuccess,
    hasData: !!data,
  })

  // Get connection status
  const connectionStatus = getConnectionStatus(isLoading, isError, isSuccess)

  // Show loading state while config is being loaded
  if (!isConfigLoaded) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 p-6">
        <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
        <p className="text-muted-foreground">Loading configuration...</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Dashboard Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h1 className="text-3xl font-bold">
            {t('cliproxy.dashboard.title', 'Token Usage')}
          </h1>
          <Badge
            variant={connectionStatus.variant}
            className={
              connectionStatus.variant === 'default'
                ? 'bg-green-500 hover:bg-green-600'
                : connectionStatus.variant === 'destructive'
                  ? 'bg-red-500 hover:bg-red-600'
                  : 'bg-yellow-500 hover:bg-yellow-600'
            }
          >
            {connectionStatus.text}
          </Badge>
        </div>

        <div className="flex items-center gap-4">
          {/* Last updated timestamp */}
          {dataUpdatedAt && (
            <p className="text-sm text-muted-foreground">
              {t('cliproxy.dashboard.lastUpdated', 'Last updated')}:{' '}
              {formatTimestamp(new Date(dataUpdatedAt))}
            </p>
          )}

          {/* Manual refresh button */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isLoading}
          >
            <RefreshCw
              className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`}
            />
            <span className="ml-2">
              {t('cliproxy.dashboard.refresh', 'Refresh')}
            </span>
          </Button>
        </div>
      </div>

      {/* Stats Cards Grid */}
      <TokenStatsCards stats={data?.by_provider} isLoading={isLoading} />

      {/* Error state */}
      {isError && (
        <div className="rounded-lg border border-red-500 bg-red-50 p-4 text-red-800 dark:bg-red-950 dark:text-red-200">
          <p className="font-semibold">
            {t('cliproxy.dashboard.error', 'Failed to load usage data')}
          </p>
          <p className="text-sm">
            {t(
              'cliproxy.dashboard.errorDesc',
              'Check your proxy URL and API key configuration'
            )}
          </p>
        </div>
      )}

      {/* No config state */}
      {!url || !secret ? (
        <div className="rounded-lg border bg-muted p-4">
          <p className="font-semibold">
            {t('cliproxy.dashboard.noConfig', 'Configuration required')}
          </p>
          <p className="text-sm text-muted-foreground">
            {t(
              'cliproxy.dashboard.noConfigDesc',
              'Configure your CLIProxy URL and API key in preferences'
            )}
          </p>
        </div>
      ) : null}
    </div>
  )
}
