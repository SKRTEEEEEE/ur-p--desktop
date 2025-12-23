/**
 * Shared types for service layer
 *
 * Service layer sits between UI components and data sources (mock or real sidecar).
 */

import type { Session } from '@/types/session'
import type { Prediction, PredictionContext, PredictionFeedback } from '@/types/prediction'

/**
 * Configuration for mock vs real sidecar
 */
export const USE_MOCK = false // Toggle to switch between mock and real implementations

/**
 * Simulated network delay range (ms)
 */
export const MOCK_DELAY_MIN = 200
export const MOCK_DELAY_MAX = 500

/**
 * Service response wrapper for error handling
 */
export interface ServiceResponse<T> {
  data?: T
  error?: string
}

/**
 * Feed event types
 */
export type FeedEventType = 'session' | 'prediction' | 'status'

/**
 * Feed event structure
 */
export interface FeedEvent {
  type: FeedEventType
  data: Session | Prediction | Record<string, unknown>
  timestamp: Date
}

/**
 * Feed subscription callback
 */
export type FeedCallback = (event: FeedEvent) => void

/**
 * Feed subscription ID
 */
export type SubscriptionId = string
