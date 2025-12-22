/**
 * Feed Service
 *
 * Handles live feed subscriptions and event streaming.
 * Provides mock event stream when USE_MOCK is true, otherwise connects to real sidecar.
 */

import type { Session } from '@/types/session'
import type { Prediction } from '@/types/prediction'
import type { FeedEvent, FeedCallback, SubscriptionId } from './types'
import { USE_MOCK } from './types'
import { mockSessions } from '@/mocks/sessions'
import { mockPredictions } from '@/mocks/predictions'

/**
 * Active subscription state
 */
interface Subscription {
  id: SubscriptionId
  sessionId: string
  callback: FeedCallback
  intervalId?: ReturnType<typeof setInterval>
  subscribedAt: Date
  eventCount: number
}

/**
 * Current active subscription (only one at a time for now)
 */
let activeSubscription: Subscription | null = null

/**
 * Generate a unique subscription ID
 */
function generateSubscriptionId(): SubscriptionId {
  return `sub-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

/**
 * Generate mock feed events at intervals
 */
function startMockEventStream(subscription: Subscription): void {
  let eventIndex = 0
  const events: Array<'session' | 'prediction' | 'status'> = [
    'session',
    'prediction',
    'status',
    'prediction',
    'session',
  ]

  // Emit first event immediately for tests
  const emitEvent = () => {
    if (!activeSubscription || activeSubscription.id !== subscription.id) {
      return
    }

    const eventType = events[eventIndex % events.length]
    eventIndex++
    
    // Increment event count
    if (activeSubscription) {
      activeSubscription.eventCount++
    }

    let event: FeedEvent

    switch (eventType) {
      case 'session': {
        // Random session update
        const session = mockSessions[Math.floor(Math.random() * mockSessions.length)]
        event = {
          type: 'session',
          data: session,
          timestamp: new Date(),
        }
        break
      }
      case 'prediction': {
        // Random new prediction
        const prediction = mockPredictions[Math.floor(Math.random() * mockPredictions.length)]
        event = {
          type: 'prediction',
          data: prediction,
          timestamp: new Date(),
        }
        break
      }
      case 'status': {
        // System status update
        event = {
          type: 'status',
          data: {
            connected: true,
            eventsProcessed: eventIndex,
            uptime: Date.now(),
          },
          timestamp: new Date(),
        }
        break
      }
    }

    subscription.callback(event)
  }

  // Emit first event immediately
  setTimeout(emitEvent, 10)

  // Then emit events every 3-5 seconds
  const intervalId = setInterval(emitEvent, 3000 + Math.random() * 2000)

  subscription.intervalId = intervalId
}

/**
 * Subscribe to live feed for a session
 *
 * @param sessionId - ID of the session to monitor
 * @param callback - Function to call when events occur
 * @returns Promise resolving to subscription ID
 * @example
 * ```typescript
 * const subId = await subscribeFeed('session-1', (event) => {
 *   console.log(`Event: ${event.type}`, event.data)
 * })
 * ```
 */
export async function subscribeFeed(
  sessionId: string,
  callback: FeedCallback
): Promise<SubscriptionId> {
  if (USE_MOCK) {
    // Unsubscribe from any existing subscription first
    if (activeSubscription) {
      unsubscribeFeed()
    }

    const subscription: Subscription = {
      id: generateSubscriptionId(),
      sessionId,
      callback,
      subscribedAt: new Date(),
      eventCount: 0,
    }

    activeSubscription = subscription

    // Start generating mock events
    startMockEventStream(subscription)

    return subscription.id
  }

  // TODO: Implement real sidecar WebSocket/Event connection
  throw new Error('Real sidecar not implemented yet')
}

/**
 * Unsubscribe from current feed
 *
 * @example
 * ```typescript
 * unsubscribeFeed()
 * console.log('Feed unsubscribed')
 * ```
 */
export function unsubscribeFeed(): void {
  if (activeSubscription) {
    if (activeSubscription.intervalId) {
      clearInterval(activeSubscription.intervalId)
    }
    activeSubscription = null
  }
}

/**
 * Get current feed subscription status
 *
 * @returns Promise resolving to object with subscription status
 * @example
 * ```typescript
 * const status = await getFeedStatus()
 * if (status.isActive) {
 *   console.log(`Subscribed to: ${status.sessionId}`)
 * }
 * ```
 */
export async function getFeedStatus(): Promise<{
  isActive: boolean
  sessionId: string | null
  subscriptionId: SubscriptionId | null
  subscribedAt?: Date
  eventCount?: number
}> {
  // Return immediately (no delay needed for status check)
  return {
    isActive: activeSubscription !== null,
    sessionId: activeSubscription?.sessionId || null,
    subscriptionId: activeSubscription?.id || null,
    subscribedAt: activeSubscription?.subscribedAt,
    eventCount: activeSubscription?.eventCount,
  }
}
