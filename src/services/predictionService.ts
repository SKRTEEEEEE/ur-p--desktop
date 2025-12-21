/**
 * Prediction Service
 *
 * Handles prediction data retrieval and feedback submission.
 * Provides mock data when USE_MOCK is true, otherwise calls real sidecar.
 */

import type { Prediction, PredictionContext, PredictionFeedback } from '@/types/prediction'
import { USE_MOCK, MOCK_DELAY_MIN, MOCK_DELAY_MAX } from './types'
import { mockPredictions, getMockPredictionById } from '@/mocks/predictions'

/**
 * Simulate network delay
 */
function delay(ms?: number): Promise<void> {
  const actualDelay = ms || Math.random() * (MOCK_DELAY_MAX - MOCK_DELAY_MIN) + MOCK_DELAY_MIN
  return new Promise(resolve => setTimeout(resolve, actualDelay))
}

/**
 * In-memory feedback storage (mock only)
 */
const feedbackStore = new Map<string, PredictionFeedback>()

/**
 * Get predictions for current context
 *
 * @param context - Optional context to filter predictions
 * @returns Promise resolving to array of predictions
 * @example
 * ```typescript
 * const predictions = await getPredictions({
 *   folder: '/project',
 *   lastMessage: 'fix bug'
 * })
 * console.log(`Got ${predictions.length} predictions`)
 * ```
 */
export async function getPredictions(context?: PredictionContext): Promise<Prediction[]> {
  if (USE_MOCK) {
    await delay(250) // Faster delay
    
    // Return predictions with feedback, context, and timestamp
    return mockPredictions.map(prediction => {
      const feedback = feedbackStore.get(prediction.id)
      return {
        ...prediction,
        context: context || {
          folder: '/project/ur-p-desktop',
          project: 'ur-p-desktop',
          lastMessage: 'Implementing UI components',
          branch: 'main',
          modifiedFiles: ['Header.tsx', 'StatusBar.tsx', 'index.ts'],
        },
        timestamp: prediction.createdAt, // Add timestamp alias
        ...(feedback && { feedback }),
      }
    })
  }

  // TODO: Implement real sidecar call with context
  throw new Error('Real sidecar not implemented yet')
}

/**
 * Submit feedback for a prediction
 *
 * @param predictionId - ID of the prediction
 * @param feedback - Feedback data (score and/or correctness)
 * @returns Promise resolving to the prediction with feedback attached
 * @throws Error if prediction not found
 * @example
 * ```typescript
 * const updated = await submitFeedback('pred-1', {
 *   isCorrect: true,
 *   score: 90,
 *   timestamp: new Date()
 * })
 * console.log(updated.feedback.score) // 90
 * ```
 */
export async function submitFeedback(
  predictionId: string,
  feedback: PredictionFeedback
): Promise<Prediction> {
  if (USE_MOCK) {
    await delay(250) // Faster delay
    
    // Verify prediction exists
    const prediction = getMockPredictionById(predictionId)
    if (!prediction) {
      throw new Error(`Prediction not found: ${predictionId}`)
    }
    
    // Store feedback
    feedbackStore.set(predictionId, feedback)
    
    // Return prediction with feedback
    return {
      ...prediction,
      feedback,
    }
  }

  // TODO: Implement real sidecar call
  throw new Error('Real sidecar not implemented yet')
}

/**
 * Get a specific prediction by ID
 *
 * @param predictionId - ID of the prediction to retrieve
 * @returns Promise resolving to prediction or null if not found
 * @example
 * ```typescript
 * const prediction = await getPredictionById('pred-1')
 * if (prediction) {
 *   console.log(prediction.text)
 * }
 * ```
 */
export async function getPredictionById(predictionId: string): Promise<Prediction | null> {
  if (USE_MOCK) {
    await delay(250) // Faster delay
    
    const prediction = getMockPredictionById(predictionId)
    if (!prediction) {
      return null
    }
    
    // Include feedback if exists, plus context and timestamp
    const feedback = feedbackStore.get(predictionId)
    return {
      ...prediction,
      context: {
        folder: '/project/ur-p-desktop',
        project: 'ur-p-desktop',
        lastMessage: 'Implementing UI components',
        branch: 'main',
        modifiedFiles: ['Header.tsx', 'StatusBar.tsx', 'index.ts'],
      },
      timestamp: prediction.createdAt,
      ...(feedback && { feedback }),
    }
  }

  // TODO: Implement real sidecar call
  throw new Error('Real sidecar not implemented yet')
}
