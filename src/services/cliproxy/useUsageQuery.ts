/**
 * TanStack Query Hook for CLIProxy Usage
 *
 * React hook for fetching and caching CLIProxy usage data with automatic polling.
 * Uses stale-while-revalidate pattern for optimal UX.
 */

import { useQuery, type UseQueryResult } from '@tanstack/react-query'
import { useEffect } from 'react'
import type { UsageResponse } from '@/types/cliproxy'
import { fetchUsage, validateConfig } from './cliproxyApi'
import { useCLIProxyStore } from '@/store/cli-proxy-store'

/**
 * Configuration for the usage query hook
 */
export interface UseUsageQueryConfig {
  /** Proxy base URL */
  url: string
  /** API secret/key */
  secret: string
  /** Polling interval in milliseconds (default: 5000) */
  pollingInterval?: number
  /** Enable/disable the query (default: true if config valid) */
  enabled?: boolean
  /** Use Authorization Bearer instead of X-Management-Key (default: false) */
  useBearer?: boolean
}

/**
 * Default polling interval (5 seconds)
 */
export const DEFAULT_POLLING_INTERVAL = 5000

/**
 * Default stale time (2 seconds)
 * Data is considered fresh for 2 seconds before marking as stale
 */
export const DEFAULT_STALE_TIME = 2000

/**
 * Query key for CLIProxy usage data
 */
export const USAGE_QUERY_KEY = ['cliproxy', 'usage'] as const

/**
 * Hook for fetching CLIProxy usage data with TanStack Query
 *
 * Features:
 * - Automatic polling at configurable interval
 * - Stale-while-revalidate pattern (shows stale data while refetching)
 * - Pauses polling when window is not focused
 * - Caches last valid data on errors
 * - Type-safe with full TypeScript support
 *
 * @param config - Query configuration
 * @returns TanStack Query result with usage data
 *
 * @example
 * ```typescript
 * function Dashboard() {
 *   const { data, isLoading, error } = useUsageQuery({
 *     url: 'http://100.105.212.98:8317',
 *     secret: 'my-api-key',
 *     pollingInterval: 5000
 *   })
 *
 *   if (isLoading) return <div>Loading...</div>
 *   if (error) return <div>Error: {error.message}</div>
 *
 *   return <div>Total requests: {data.total_requests}</div>
 * }
 * ```
 */
export function useUsageQuery(
  config: UseUsageQueryConfig
): UseQueryResult<UsageResponse, Error> {
  const {
    url,
    secret,
    pollingInterval = DEFAULT_POLLING_INTERVAL,
    enabled,
    useBearer = false,
  } = config

  // Validate config - only enable query if valid
  const isConfigValid = validateConfig(url, secret)
  const shouldEnable = enabled !== undefined ? enabled : isConfigValid
  
  const setConnectionStatus = useCLIProxyStore(state => state.setConnectionStatus)

  const query = useQuery<UsageResponse, Error>({
    queryKey: USAGE_QUERY_KEY,
    queryFn: async () => {
      // Always use Bearer token authentication
      return await fetchUsage(url, secret, true)
    },
    // Stale time: data is fresh for 2 seconds
    staleTime: DEFAULT_STALE_TIME,
    // Refetch interval: poll every N milliseconds
    refetchInterval: shouldEnable ? pollingInterval : false,
    // Only refetch when window is focused
    refetchIntervalInBackground: false,
    // Refetch on window focus (resume polling)
    refetchOnWindowFocus: true,
    // Keep previous data while refetching (stale-while-revalidate)
    placeholderData: previousData => previousData,
    // Enable/disable query based on config validity
    enabled: shouldEnable,
    // Retry on error (3 attempts with exponential backoff)
    retry: 3,
    retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000),
  })

  // Update connection status in store based on query state
  useEffect(() => {
    if (shouldEnable) {
      if (query.isSuccess) {
        console.log('[useUsageQuery] Connection successful, updating store')
        setConnectionStatus({ isConnected: true, isError: false })
      } else if (query.isError) {
        console.log('[useUsageQuery] Connection error, updating store:', query.error)
        setConnectionStatus({ isConnected: false, isError: true })
      }
    }
  }, [query.isSuccess, query.isError, shouldEnable, setConnectionStatus, query.error])

  return query
}

/**
 * Type guard to check if query has data
 *
 * @param result - Query result
 * @returns True if data is available
 *
 * @example
 * ```typescript
 * const result = useUsageQuery(config)
 * if (hasUsageData(result)) {
 *   console.log(result.data.total_requests)
 * }
 * ```
 */
export function hasUsageData(
  result: UseQueryResult<UsageResponse, Error>
): result is UseQueryResult<UsageResponse, Error> & { data: UsageResponse } {
  return result.data !== undefined
}
