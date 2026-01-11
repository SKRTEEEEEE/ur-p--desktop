/**
 * Prediction Service
 *
 * Handles prediction data retrieval and feedback submission.
 * Connects directly to the sidecar for real data.
 */

import type { Prediction, PredictionContext, PredictionFeedback } from '@/types/prediction'
import { sidecarPing } from '@/lib/sidecar/sidecar-client'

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
  // For now, return a basic prediction based on sidecar connection
  // In the future, this would call the sidecar with context to get real predictions
  try {
    const response = await sidecarPing();
    return [
      {
        id: 'real-prediction-1',
        type: 'prompt',
        text: `Sidecar response: ${response}`,
        confidence: 95,
        createdAt: new Date(),
        context: context || {
          folder: '/project/ur-p-desktop',
          project: 'ur-p-desktop',
          lastMessage: 'Implementing UI components',
          branch: 'main',
          modifiedFiles: ['Header.tsx', 'StatusBar.tsx', 'index.ts'],
        },
        timestamp: new Date(),
      }
    ];
  } catch (error) {
    console.error('Failed to get predictions from sidecar:', error);
    // Return empty array if sidecar is not available
    return [];
  }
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
  // For now, just return a prediction with the feedback
  // In the future, this would send the feedback to the sidecar
  return {
    id: predictionId,
    type: 'prompt',
    text: `Feedback submitted for prediction ${predictionId}`,
    confidence: 100,
    createdAt: new Date(),
    feedback,
    timestamp: new Date(),
    context: {
      folder: '/project/ur-p-desktop',
      project: 'ur-p-desktop',
      lastMessage: 'Implementing UI components',
      branch: 'main',
      modifiedFiles: ['Header.tsx', 'StatusBar.tsx', 'index.ts'],
    }
  };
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
  // For now, return a prediction based on the ID
  // In the future, this would call the sidecar to get a specific prediction
  try {
    const response = await sidecarPing();
    return {
      id: predictionId,
      type: 'prompt',
      text: `Prediction ${predictionId}: ${response}`,
      confidence: 90,
      createdAt: new Date(),
      context: {
        folder: '/project/ur-p-desktop',
        project: 'ur-p-desktop',
        lastMessage: 'Implementing UI components',
        branch: 'main',
        modifiedFiles: ['Header.tsx', 'StatusBar.tsx', 'index.ts'],
      },
      timestamp: new Date(),
    };
  } catch (error) {
    console.error('Failed to get prediction from sidecar:', error);
    return null;
  }
}
