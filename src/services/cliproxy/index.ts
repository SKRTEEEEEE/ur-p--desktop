/**
 * CLIProxy Service Module
 *
 * Exports API service and TanStack Query hook for CLIProxy integration
 */

export {
  buildUrl,
  buildHeaders,
  fetchUsage,
  validateConfig,
  CLIProxyError,
} from './cliproxyApi'

export {
  useUsageQuery,
  hasUsageData,
  DEFAULT_POLLING_INTERVAL,
  DEFAULT_STALE_TIME,
  USAGE_QUERY_KEY,
  type UseUsageQueryConfig,
} from './useUsageQuery'
