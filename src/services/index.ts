/**
 * Service Layer Entry Point
 *
 * Centralized export for all services.
 * Services handle data fetching and state management between UI and backend.
 */

// Session service
export {
  getSessions,
  getActiveSession,
  selectSession,
  getSelectedSessionId,
} from './sessionService'

// Prediction service
export {
  getPredictions,
  submitFeedback,
  getPredictionById,
} from './predictionService'

// Feed service
export {
  subscribeFeed,
  unsubscribeFeed,
  getFeedStatus,
} from './feedService'

// CLIProxy service
export {
  buildUrl,
  buildHeaders,
  fetchUsage,
  validateConfig,
  CLIProxyError,
  useUsageQuery,
  hasUsageData,
  DEFAULT_POLLING_INTERVAL,
  DEFAULT_STALE_TIME,
  USAGE_QUERY_KEY,
  type UseUsageQueryConfig,
} from './cliproxy'

// Types
export type {
  ServiceResponse,
  FeedEvent,
  FeedEventType,
  FeedCallback,
  SubscriptionId,
} from './types'


