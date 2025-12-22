import { describe, it, expect } from 'vitest'
import type {
  Prediction,
  PredictionType,
  PredictionFeedback,
  PredictionContext,
} from './prediction'
import {
  formatConfidence,
  getPredictionTypeColor,
  getPredictionTypeLabel,
  getPredictionTypeBg,
} from './prediction'

describe('Prediction Types and Utilities', () => {
  const mockPromptPrediction: Prediction = {
    id: 'pred-1',
    type: 'prompt',
    text: '¿Quieres que ejecute npm test?',
    confidence: 95,
    createdAt: new Date('2025-12-21T10:00:00Z'),
  }

  const mockSubPromptPrediction: Prediction = {
    id: 'pred-2',
    type: 'sub-prompt',
    text: '¿Necesitas ayuda?',
    confidence: 78,
    createdAt: new Date('2025-12-21T10:05:00Z'),
  }

  const mockTaskIdPrediction: Prediction = {
    id: 'pred-3',
    type: 'task-id',
    text: 'Siguiente tarea: 3-4',
    confidence: 65,
    createdAt: new Date('2025-12-21T10:10:00Z'),
  }

  describe('Prediction Type Structure', () => {
    it('validates Prediction interface structure', () => {
      const prediction: Prediction = {
        id: 'test-1',
        type: 'prompt',
        text: 'Test prediction',
        confidence: 85,
        createdAt: new Date(),
      }

      expect(prediction.id).toBe('test-1')
      expect(prediction.type).toBe('prompt')
      expect(prediction.text).toBe('Test prediction')
      expect(prediction.confidence).toBe(85)
    })

    it('supports all prediction types', () => {
      const types: PredictionType[] = ['prompt', 'sub-prompt', 'task-id']

      types.forEach(type => {
        const pred: Prediction = {
          id: `pred-${type}`,
          type,
          text: 'Test',
          confidence: 50,
          createdAt: new Date(),
        }
        expect(pred.type).toBe(type)
      })
    })
  })

  describe('Prediction Feedback', () => {
    it('accepts feedback with score', () => {
      const feedback: PredictionFeedback = {
        isCorrect: true,
        score: 85,
        timestamp: new Date(),
      }

      expect(feedback.isCorrect).toBe(true)
      expect(feedback.score).toBe(85)
    })

    it('accepts feedback with notes', () => {
      const feedback: PredictionFeedback = {
        isCorrect: false,
        notes: 'Wrong prediction',
        timestamp: new Date(),
      }

      expect(feedback.isCorrect).toBe(false)
      expect(feedback.notes).toBe('Wrong prediction')
    })
  })

  describe('formatConfidence', () => {
    it('formats confidence as percentage', () => {
      expect(formatConfidence(95)).toBe('95%')
      expect(formatConfidence(50)).toBe('50%')
      expect(formatConfidence(100)).toBe('100%')
    })

    it('rounds decimal values', () => {
      expect(formatConfidence(95.5)).toBe('96%')
      expect(formatConfidence(50.4)).toBe('50%')
    })
  })

  describe('getPredictionTypeColor', () => {
    it('returns green for prompt type', () => {
      expect(getPredictionTypeColor('prompt')).toBe('border-green-500')
    })

    it('returns yellow for sub-prompt type', () => {
      expect(getPredictionTypeColor('sub-prompt')).toBe('border-yellow-500')
    })

    it('returns blue for task-id type', () => {
      expect(getPredictionTypeColor('task-id')).toBe('border-blue-500')
    })
  })

  describe('getPredictionTypeLabel', () => {
    it('returns Spanish label for prompt', () => {
      expect(getPredictionTypeLabel('prompt')).toBe('Mensaje Principal')
    })

    it('returns Spanish label for sub-prompt', () => {
      expect(getPredictionTypeLabel('sub-prompt')).toBe('Interrupción')
    })

    it('returns Spanish label for task-id', () => {
      expect(getPredictionTypeLabel('task-id')).toBe('Siguiente Tarea')
    })
  })

  describe('getPredictionTypeBg', () => {
    it('returns green background for prompt', () => {
      expect(getPredictionTypeBg('prompt')).toBe('bg-green-500/10')
    })

    it('returns yellow background for sub-prompt', () => {
      expect(getPredictionTypeBg('sub-prompt')).toBe('bg-yellow-500/10')
    })

    it('returns blue background for task-id', () => {
      expect(getPredictionTypeBg('task-id')).toBe('bg-blue-500/10')
    })
  })

  describe('Confidence levels', () => {
    it('supports high confidence (75+)', () => {
      const highConf: Prediction = {
        ...mockPromptPrediction,
        confidence: 95,
      }
      expect(highConf.confidence).toBeGreaterThanOrEqual(75)
    })

    it('supports medium confidence (50-74)', () => {
      const mediumConf: Prediction = {
        ...mockSubPromptPrediction,
        confidence: 78,
      }
      expect(mediumConf.confidence).toBeGreaterThanOrEqual(50)
      expect(mediumConf.confidence).toBeLessThan(75)
    })

    it('supports low confidence (<50)', () => {
      const lowConf: Prediction = {
        ...mockTaskIdPrediction,
        confidence: 25,
      }
      expect(lowConf.confidence).toBeLessThan(50)
    })
  })
})
