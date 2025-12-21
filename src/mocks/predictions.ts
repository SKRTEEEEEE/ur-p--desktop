/**
 * Mock prediction data for testing and development
 */

import type {
  Prediction,
  PredictionContext,
  PredictionType,
} from '@/types/prediction'

/**
 * Mock current context
 */
export const mockContext: PredictionContext = {
  folder: '/Users/laptop/code/agente666/ur-p/apps/desktop-tauri',
  project: 'ur-p Desktop',
  lastMessage: 'Implementar panel de predicciones con feedback',
  branch: 'agent666/3-ui-layout-base',
  modifiedFiles: 8,
}

/**
 * Realistic prediction texts for different types
 */
const PROMPT_PREDICTIONS = [
  'npm run test -- src/components/predictions/ --coverage',
  'git add src/components/predictions/ && git commit -m "feat: add predictions panel"',
  'npm run check:all',
  'npm run tauri dev',
  'Implementar sistema de feedback para predicciones con almacenamiento local',
]

const SUB_PROMPT_PREDICTIONS = [
  '¿Quieres que agregue animaciones de entrada para las tarjetas de predicción?',
  '¿Debería implementar virtualización para listas largas de predicciones?',
  'Necesito más contexto sobre el formato del feedback - ¿dónde se almacena?',
  '¿Prefieres usar Zustand o React Query para el estado de predicciones?',
]

const TASK_ID_PREDICTIONS = [
  'Tarea #3.4: Implementar panel de Live Feed con streaming real',
  'Tarea #4.1: Conectar header con estado de conexión del AgentCLI',
  'Tarea #4.2: Implementar servicios mock para simulación completa',
  'Tarea #3.5: Integrar selección de sesión con actualización de predicciones',
]

/**
 * Generate mock predictions
 * @param count Number of predictions to generate
 * @param options Generation options
 * @returns Array of mock predictions
 */
export function generateMockPredictions(
  count = 5,
  options: {
    includeAllTypes?: boolean
    minConfidence?: number
    maxConfidence?: number
  } = {}
): Prediction[] {
  const {
    includeAllTypes = true,
    minConfidence = 25,
    maxConfidence = 95,
  } = options

  const predictions: Prediction[] = []
  const types: PredictionType[] = includeAllTypes
    ? ['prompt', 'sub-prompt', 'task-id']
    : ['prompt']

  for (let i = 0; i < count; i++) {
    const type = types[i % types.length]
    const texts =
      type === 'prompt'
        ? PROMPT_PREDICTIONS
        : type === 'sub-prompt'
          ? SUB_PROMPT_PREDICTIONS
          : TASK_ID_PREDICTIONS

    const text = texts[i % texts.length]

    // Generate confidence - higher for first predictions
    const baseConfidence =
      maxConfidence - ((maxConfidence - minConfidence) * i) / count
    const confidence = Math.max(
      minConfidence,
      Math.min(maxConfidence, baseConfidence + (Math.random() * 10 - 5))
    )

    const prediction: Prediction = {
      id: `prediction-${i + 1}`,
      type,
      text,
      confidence: Math.round(confidence),
      createdAt: new Date(Date.now() - i * 5000), // 5 seconds apart
    }

    // Add reasoning for higher confidence predictions
    if (confidence >= 70) {
      prediction.reasoning = `Based on recent activity pattern and ${confidence.toFixed(0)}% similarity to previous workflows`
    }

    predictions.push(prediction)
  }

  return predictions.sort((a, b) => b.confidence - a.confidence)
}

/**
 * Default mock predictions (5 predictions with all types)
 */
export const mockPredictions: Prediction[] = generateMockPredictions(5, {
  includeAllTypes: true,
  minConfidence: 28,
  maxConfidence: 95,
})

/**
 * High confidence predictions only
 */
export const mockHighConfidencePredictions: Prediction[] =
  generateMockPredictions(3, {
    includeAllTypes: false,
    minConfidence: 75,
    maxConfidence: 95,
  })

/**
 * Low confidence predictions (for collapse testing)
 */
export const mockLowConfidencePredictions: Prediction[] =
  generateMockPredictions(3, {
    includeAllTypes: true,
    minConfidence: 10,
    maxConfidence: 29,
  })

/**
 * Single top prediction
 */
export const mockTopPrediction: Prediction = {
  id: 'prediction-top',
  type: 'prompt',
  text: 'npm run test -- --coverage --watch',
  confidence: 95,
  createdAt: new Date(),
  reasoning: 'Based on your TDD workflow and recent test file modifications',
}

/**
 * Prediction with feedback
 */
export const mockPredictionWithFeedback: Prediction = {
  id: 'prediction-feedback',
  type: 'prompt',
  text: 'git commit -m "feat: add predictions"',
  confidence: 85,
  createdAt: new Date(Date.now() - 60000),
  feedback: {
    isCorrect: true,
    score: 90,
    timestamp: new Date(),
  },
}

/**
 * Get mock prediction by ID
 */
export function getMockPredictionById(id: string): Prediction | undefined {
  return mockPredictions.find(p => p.id === id)
}

/**
 * Get mock predictions by type
 */
export function getMockPredictionsByType(type: PredictionType): Prediction[] {
  return mockPredictions.filter(p => p.type === type)
}

/**
 * Get predictions above confidence threshold
 */
export function getMockPredictionsAboveConfidence(
  threshold: number
): Prediction[] {
  return mockPredictions.filter(p => p.confidence >= threshold)
}
