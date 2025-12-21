import { describe, it, expect } from 'vitest'
import type {
  Prediction,
  PredictionType,
  PredictionFeedback,
  PredictionContext,
  PredictionsFilter,
} from './prediction'
import {
  formatConfidence,
  getPredictionTypeColor,
  filterPredictions,
  sortPredictionsByConfidence,
  isPredictionHighConfidence,
  getPredictionTypeLabel,
} from './prediction'

describe('Prediction Types and Utilities - TDD Red', () => {
  const mockPromptPrediction: Prediction = {
    id: 'pred-1',
    type: 'prompt',
    text: '¿Quieres que ejecute npm test para verificar los cambios?',
    confidence: 95,
    context: {
      folder: '/home/user/project',
      project: 'ur-p-desktop',
      lastMessage: 'Acabo de modificar SessionList.tsx',
    },
    timestamp: new Date('2025-12-21T10:00:00Z'),
  }

  const mockSubPromptPrediction: Prediction = {
    id: 'pred-2',
    type: 'sub-prompt',
    text: '¿Necesitas que te ayude a corregir el error de TypeScript?',
    confidence: 78,
    context: {
      folder: '/home/user/project',
      project: 'ur-p-desktop',
      lastMessage: 'Error en línea 45',
    },
    timestamp: new Date('2025-12-21T10:05:00Z'),
  }

  const mockTaskIdPrediction: Prediction = {
    id: 'pred-3',
    type: 'task-id',
    text: 'Siguiente tarea: 3-4-ui-panel-livefeed',
    confidence: 65,
    context: {
      folder: '/home/user/project/docs/task',
      project: 'ur-p-desktop',
      lastMessage: 'Completé el panel de predicciones',
    },
    timestamp: new Date('2025-12-21T10:10:00Z'),
  }

  describe('Prediction Interface Structure', () => {
    it('validates Prediction interface has required fields', () => {
      // TDD Red: Prediction should have all required fields
      const prediction: Prediction = {
        id: 'test-pred',
        type: 'prompt',
        text: 'Test prediction text',
        confidence: 85,
        context: {
          folder: '/test',
          project: 'test-project',
          lastMessage: 'test message',
        },
        timestamp: new Date(),
      }

      expect(prediction.id).toBe('test-pred')
      expect(prediction.type).toBe('prompt')
      expect(prediction.text).toBe('Test prediction text')
      expect(prediction.confidence).toBe(85)
      expect(prediction.context).toHaveProperty('folder')
      expect(prediction.timestamp).toBeInstanceOf(Date)
    })

    it('allows optional feedback field', () => {
      // TDD Red: feedback should be optional
      const predictionWithFeedback: Prediction = {
        ...mockPromptPrediction,
        feedback: {
          isCorrect: true,
          score: 90,
          timestamp: new Date(),
        },
      }

      expect(predictionWithFeedback.feedback).toBeDefined()
      expect(predictionWithFeedback.feedback?.isCorrect).toBe(true)
    })

    it('allows optional metadata field', () => {
      // TDD Red: metadata should be optional for extensibility
      const predictionWithMetadata: Prediction = {
        ...mockPromptPrediction,
        metadata: {
          modelVersion: '1.0.0',
          processingTime: 150,
        },
      }

      expect(predictionWithMetadata.metadata).toBeDefined()
    })
  })

  describe('PredictionType Enum', () => {
    it('accepts "prompt" as valid type', () => {
      // TDD Red: Should allow prompt type
      const type: PredictionType = 'prompt'
      expect(type).toBe('prompt')
    })

    it('accepts "sub-prompt" as valid type', () => {
      // TDD Red: Should allow sub-prompt type
      const type: PredictionType = 'sub-prompt'
      expect(type).toBe('sub-prompt')
    })

    it('accepts "task-id" as valid type', () => {
      // TDD Red: Should allow task-id type
      const type: PredictionType = 'task-id'
      expect(type).toBe('task-id')
    })
  })

  describe('PredictionFeedback Interface', () => {
    it('validates feedback structure with thumbs up/down', () => {
      // TDD Red: Should have boolean correct/incorrect
      const feedback: PredictionFeedback = {
        isCorrect: true,
        timestamp: new Date(),
      }

      expect(feedback.isCorrect).toBe(true)
      expect(feedback.timestamp).toBeInstanceOf(Date)
    })

    it('validates feedback structure with numeric score', () => {
      // TDD Red: Should allow 0-100 score
      const feedback: PredictionFeedback = {
        isCorrect: true,
        score: 85,
        timestamp: new Date(),
      }

      expect(feedback.score).toBe(85)
      expect(feedback.score).toBeGreaterThanOrEqual(0)
      expect(feedback.score).toBeLessThanOrEqual(100)
    })

    it('allows optional notes field in feedback', () => {
      // TDD Red: Should allow user comments
      const feedback: PredictionFeedback = {
        isCorrect: false,
        score: 30,
        notes: 'La predicción no tuvo en cuenta el contexto actual',
        timestamp: new Date(),
      }

      expect(feedback.notes).toBeDefined()
      expect(feedback.notes).toContain('contexto')
    })
  })

  describe('PredictionContext Interface', () => {
    it('validates context has folder, project, lastMessage', () => {
      // TDD Red: Context should have required fields
      const context: PredictionContext = {
        folder: '/home/user/project/src',
        project: 'ur-p-desktop',
        lastMessage: 'Implementé el SessionList',
      }

      expect(context.folder).toBe('/home/user/project/src')
      expect(context.project).toBe('ur-p-desktop')
      expect(context.lastMessage).toBe('Implementé el SessionList')
    })

    it('allows optional branch field', () => {
      // TDD Red: Should track git branch
      const context: PredictionContext = {
        folder: '/test',
        project: 'test',
        lastMessage: 'test',
        branch: 'feature/predictions',
      }

      expect(context.branch).toBe('feature/predictions')
    })

    it('allows optional modifiedFiles field', () => {
      // TDD Red: Should track file changes
      const context: PredictionContext = {
        folder: '/test',
        project: 'test',
        lastMessage: 'test',
        modifiedFiles: ['src/App.tsx', 'src/components/Panel.tsx'],
      }

      expect(context.modifiedFiles).toHaveLength(2)
    })
  })

  describe('formatConfidence', () => {
    it('formats confidence as percentage with % sign', () => {
      // TDD Red: Should format as "95%"
      expect(formatConfidence(95)).toBe('95%')
    })

    it('formats confidence with one decimal place', () => {
      // TDD Red: Should format as "87.5%"
      expect(formatConfidence(87.5)).toBe('87.5%')
    })

    it('handles 100% confidence', () => {
      // TDD Red: Should format max confidence
      expect(formatConfidence(100)).toBe('100%')
    })

    it('handles low confidence', () => {
      // TDD Red: Should format low values
      expect(formatConfidence(15)).toBe('15%')
    })

    it('rounds to one decimal place', () => {
      // TDD Red: Should round 87.456 to 87.5%
      expect(formatConfidence(87.456)).toBe('87.5%')
    })
  })

  describe('getPredictionTypeColor', () => {
    it('returns green color for "prompt" type', () => {
      // TDD Red: prompt predictions should be green
      const color = getPredictionTypeColor('prompt')
      expect(color).toContain('green')
    })

    it('returns yellow color for "sub-prompt" type', () => {
      // TDD Red: sub-prompt predictions should be yellow/amber
      const color = getPredictionTypeColor('sub-prompt')
      expect(color).toMatch(/yellow|amber/)
    })

    it('returns blue color for "task-id" type', () => {
      // TDD Red: task-id predictions should be blue
      const color = getPredictionTypeColor('task-id')
      expect(color).toContain('blue')
    })

    it('returns Tailwind class format', () => {
      // TDD Red: Should return proper Tailwind classes
      const color = getPredictionTypeColor('prompt')
      expect(color).toMatch(/border-\w+-\d+/)
    })
  })

  describe('getPredictionTypeLabel', () => {
    it('returns human-readable label for "prompt"', () => {
      // TDD Red: Should return Spanish label
      expect(getPredictionTypeLabel('prompt')).toBe('Prompt Principal')
    })

    it('returns human-readable label for "sub-prompt"', () => {
      // TDD Red: Should return Spanish label
      expect(getPredictionTypeLabel('sub-prompt')).toBe('Interrupción')
    })

    it('returns human-readable label for "task-id"', () => {
      // TDD Red: Should return Spanish label
      expect(getPredictionTypeLabel('task-id')).toBe('Tarea Siguiente')
    })
  })

  describe('isPredictionHighConfidence', () => {
    it('returns true for predictions above 70% confidence', () => {
      // TDD Red: High confidence threshold is 70%
      expect(isPredictionHighConfidence(mockPromptPrediction)).toBe(true)
      expect(isPredictionHighConfidence(mockSubPromptPrediction)).toBe(true)
    })

    it('returns false for predictions below 70% confidence', () => {
      // TDD Red: Low confidence should return false
      const lowConfPrediction: Prediction = {
        ...mockPromptPrediction,
        confidence: 50,
      }

      expect(isPredictionHighConfidence(lowConfPrediction)).toBe(false)
    })

    it('returns true for exactly 70% confidence', () => {
      // TDD Red: Boundary case should be inclusive
      const boundaryPrediction: Prediction = {
        ...mockPromptPrediction,
        confidence: 70,
      }

      expect(isPredictionHighConfidence(boundaryPrediction)).toBe(true)
    })

    it('accepts custom threshold parameter', () => {
      // TDD Red: Should allow custom threshold
      expect(isPredictionHighConfidence(mockTaskIdPrediction, 60)).toBe(true)
      expect(isPredictionHighConfidence(mockTaskIdPrediction, 70)).toBe(false)
    })
  })

  describe('filterPredictions', () => {
    const predictions: Prediction[] = [
      mockPromptPrediction,
      mockSubPromptPrediction,
      mockTaskIdPrediction,
    ]

    it('filters by prediction type', () => {
      // TDD Red: Should filter by type
      const filter: PredictionsFilter = { type: 'prompt' }

      const result = filterPredictions(predictions, filter)

      expect(result).toHaveLength(1)
      expect(result[0].type).toBe('prompt')
    })

    it('filters by minimum confidence', () => {
      // TDD Red: Should filter by confidence threshold
      const filter: PredictionsFilter = { minConfidence: 75 }

      const result = filterPredictions(predictions, filter)

      expect(result).toHaveLength(2)
      expect(result.every(p => p.confidence >= 75)).toBe(true)
    })

    it('filters by search text in prediction text', () => {
      // TDD Red: Should search in text field
      const filter: PredictionsFilter = { searchText: 'npm test' }

      const result = filterPredictions(predictions, filter)

      expect(result).toHaveLength(1)
      expect(result[0].text).toContain('npm test')
    })

    it('filters case-insensitively', () => {
      // TDD Red: Search should ignore case
      const filter: PredictionsFilter = { searchText: 'NPM TEST' }

      const result = filterPredictions(predictions, filter)

      expect(result).toHaveLength(1)
    })

    it('filters by has feedback', () => {
      // TDD Red: Should filter predictions with feedback
      const predictionsWithFeedback = [
        {
          ...mockPromptPrediction,
          feedback: { isCorrect: true, timestamp: new Date() },
        },
        mockSubPromptPrediction,
        mockTaskIdPrediction,
      ]

      const filter: PredictionsFilter = { hasFeedback: true }

      const result = filterPredictions(predictionsWithFeedback, filter)

      expect(result).toHaveLength(1)
      expect(result[0].feedback).toBeDefined()
    })

    it('combines multiple filters with AND logic', () => {
      // TDD Red: All filters should apply together
      const filter: PredictionsFilter = {
        type: 'prompt',
        minConfidence: 90,
      }

      const result = filterPredictions(predictions, filter)

      expect(result).toHaveLength(1)
      expect(result[0].type).toBe('prompt')
      expect(result[0].confidence).toBeGreaterThanOrEqual(90)
    })

    it('returns all predictions when no filters applied', () => {
      // TDD Red: Empty filter should return all
      const filter: PredictionsFilter = {}

      const result = filterPredictions(predictions, filter)

      expect(result).toHaveLength(predictions.length)
    })

    it('returns empty array when no matches', () => {
      // TDD Red: No matches should return empty
      const filter: PredictionsFilter = { searchText: 'nonexistent text' }

      const result = filterPredictions(predictions, filter)

      expect(result).toHaveLength(0)
    })
  })

  describe('sortPredictionsByConfidence', () => {
    const predictions: Prediction[] = [
      mockTaskIdPrediction, // 65%
      mockPromptPrediction, // 95%
      mockSubPromptPrediction, // 78%
    ]

    it('sorts predictions by confidence descending (highest first)', () => {
      // TDD Red: Should sort high to low by default
      const sorted = sortPredictionsByConfidence(predictions, 'desc')

      expect(sorted[0].confidence).toBe(95)
      expect(sorted[1].confidence).toBe(78)
      expect(sorted[2].confidence).toBe(65)
    })

    it('sorts predictions by confidence ascending (lowest first)', () => {
      // TDD Red: Should sort low to high
      const sorted = sortPredictionsByConfidence(predictions, 'asc')

      expect(sorted[0].confidence).toBe(65)
      expect(sorted[1].confidence).toBe(78)
      expect(sorted[2].confidence).toBe(95)
    })

    it('defaults to descending order', () => {
      // TDD Red: No order specified should default to desc
      const sorted = sortPredictionsByConfidence(predictions)

      expect(sorted[0].confidence).toBe(95)
    })

    it('does not mutate original array', () => {
      // TDD Red: Should return new array
      const original = [...predictions]
      const sorted = sortPredictionsByConfidence(predictions, 'desc')

      expect(predictions).toEqual(original)
      expect(sorted).not.toBe(predictions)
    })

    it('handles empty array', () => {
      // TDD Red: Empty input should return empty output
      const sorted = sortPredictionsByConfidence([], 'desc')

      expect(sorted).toHaveLength(0)
    })

    it('handles single prediction', () => {
      // TDD Red: Single item should return as-is
      const sorted = sortPredictionsByConfidence([mockPromptPrediction], 'desc')

      expect(sorted).toHaveLength(1)
      expect(sorted[0]).toEqual(mockPromptPrediction)
    })
  })

  describe('Prediction Edge Cases', () => {
    it('handles predictions with zero confidence', () => {
      // TDD Red: Should allow 0% confidence
      const zeroPrediction: Prediction = {
        ...mockPromptPrediction,
        confidence: 0,
      }

      expect(formatConfidence(zeroPrediction.confidence)).toBe('0%')
      expect(isPredictionHighConfidence(zeroPrediction)).toBe(false)
    })

    it('handles predictions with very long text', () => {
      // TDD Red: Should handle long prediction text
      const longTextPrediction: Prediction = {
        ...mockPromptPrediction,
        text: 'A'.repeat(500),
      }

      expect(longTextPrediction.text).toHaveLength(500)
    })

    it('handles predictions with empty context fields', () => {
      // TDD Red: Context fields can be empty strings
      const emptyContextPrediction: Prediction = {
        ...mockPromptPrediction,
        context: {
          folder: '',
          project: '',
          lastMessage: '',
        },
      }

      expect(emptyContextPrediction.context.folder).toBe('')
    })

    it('handles predictions with future timestamps', () => {
      // TDD Red: Should handle future dates (clock skew)
      const futureDate = new Date(Date.now() + 1000 * 60 * 60) // 1 hour ahead
      const futurePrediction: Prediction = {
        ...mockPromptPrediction,
        timestamp: futureDate,
      }

      expect(futurePrediction.timestamp.getTime()).toBeGreaterThan(Date.now())
    })
  })

  describe('PredictionsFilter Type', () => {
    it('validates filter interface structure', () => {
      // TDD Red: Should have all optional filter fields
      const filter: PredictionsFilter = {
        type: 'prompt',
        minConfidence: 70,
        searchText: 'test',
        hasFeedback: true,
      }

      expect(filter.type).toBe('prompt')
      expect(filter.minConfidence).toBe(70)
      expect(filter.searchText).toBe('test')
      expect(filter.hasFeedback).toBe(true)
    })

    it('allows partial filter objects', () => {
      // TDD Red: All fields should be optional
      const filter1: PredictionsFilter = { type: 'prompt' }
      const filter2: PredictionsFilter = { minConfidence: 80 }
      const filter3: PredictionsFilter = {}

      expect(filter1.type).toBe('prompt')
      expect(filter2.minConfidence).toBe(80)
      expect(filter3).toEqual({})
    })
  })
})
