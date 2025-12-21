/**
 * Prediction types for UR-P Centro de Control
 *
 * Represents AI predictions of what UR-P would do next.
 */

/**
 * Prediction type - three layers of prediction
 * - prompt: Main message prediction (green)
 * - sub-prompt: Interruption/clarification prediction (yellow)
 * - task-id: Next task prediction (blue)
 */
export type PredictionType = 'prompt' | 'sub-prompt' | 'task-id'

/**
 * User feedback on prediction accuracy
 */
export interface PredictionFeedback {
  isCorrect?: boolean // 👍 true, 👎 false
  score?: number // 0-100 numerical score
  notes?: string // Optional user notes
  timestamp: Date
}

/**
 * Current context for predictions
 */
export interface PredictionContext {
  folder: string // Current working directory
  project: string // Project name
  lastMessage: string // Last user message or command
  branch?: string // Git branch
  modifiedFiles?: number // Count of modified files
}

/**
 * Prediction interface
 */
export interface Prediction {
  id: string
  type: PredictionType
  text: string // The predicted prompt/command
  confidence: number // 0-100 percentage
  createdAt: Date
  feedback?: PredictionFeedback
  reasoning?: string // Why this prediction was made
}

/**
 * Format confidence as percentage string
 * @param confidence Number 0-100
 * @returns Formatted string with % sign
 */
export function formatConfidence(confidence: number): string {
  return `${Math.round(confidence)}%`
}

/**
 * Get Tailwind border color class for prediction type
 * @param type Prediction type
 * @returns Tailwind border color class
 */
export function getPredictionTypeColor(type: PredictionType): string {
  switch (type) {
    case 'prompt':
      return 'border-green-500'
    case 'sub-prompt':
      return 'border-yellow-500'
    case 'task-id':
      return 'border-blue-500'
    default:
      return 'border-gray-500'
  }
}

/**
 * Get human-readable label for prediction type (Spanish)
 * @param type Prediction type
 * @returns Spanish label
 */
export function getPredictionTypeLabel(type: PredictionType): string {
  switch (type) {
    case 'prompt':
      return 'Mensaje Principal'
    case 'sub-prompt':
      return 'Interrupción'
    case 'task-id':
      return 'Siguiente Tarea'
    default:
      return type
  }
}

/**
 * Get background color for prediction type
 * @param type Prediction type
 * @returns Tailwind background color class
 */
export function getPredictionTypeBg(type: PredictionType): string {
  switch (type) {
    case 'prompt':
      return 'bg-green-500/10'
    case 'sub-prompt':
      return 'bg-yellow-500/10'
    case 'task-id':
      return 'bg-blue-500/10'
    default:
      return 'bg-gray-500/10'
  }
}

/**
 * Check if prediction should be collapsed (low confidence)
 * @param confidence Confidence percentage 0-100
 * @returns True if should be collapsed
 */
export function shouldCollapsePrediction(confidence: number): boolean {
  return confidence < 30
}

/**
 * Get confidence bar color based on value
 * @param confidence Confidence percentage 0-100
 * @returns Tailwind background color class
 */
export function getConfidenceColor(confidence: number): string {
  if (confidence >= 75) return 'bg-green-500'
  if (confidence >= 50) return 'bg-yellow-500'
  if (confidence >= 25) return 'bg-orange-500'
  return 'bg-red-500'
}
