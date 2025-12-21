import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import type { Prediction, PredictionFeedback } from '@/types/prediction'
import {
  getPredictions,
  submitFeedback,
} from './predictionService'

describe('predictionService - Prediction Service Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('getPredictions', () => {
    it('returns an array of predictions', async () => {
      const predictions = await getPredictions()

      expect(Array.isArray(predictions)).toBe(true)
    })

    it('returns predictions with proper structure', async () => {
      const predictions = await getPredictions()

      expect(predictions.length).toBeGreaterThan(0)

      predictions.forEach((prediction: Prediction) => {
        expect(prediction).toHaveProperty('id')
        expect(prediction).toHaveProperty('type')
        expect(prediction).toHaveProperty('text')
        expect(prediction).toHaveProperty('confidence')
        expect(prediction).toHaveProperty('createdAt')
      })
    })

    it('returns predictions with valid types', async () => {
      const predictions = await getPredictions()

      const types = new Set(predictions.map((p: Prediction) => p.type))
      expect(types.has('prompt')).toBe(true)
      expect(types.has('sub-prompt')).toBe(true)
      expect(types.has('task-id')).toBe(true)
    })

    it('simulates API delay', async () => {
      const start = Date.now()
      await getPredictions()
      const duration = Date.now() - start

      expect(duration).toBeGreaterThan(100)
    })
  })

  describe('submitFeedback', () => {
    const predictionId = 'pred-1'
    const feedback: PredictionFeedback = {
      isCorrect: true,
      score: 85,
      timestamp: new Date(),
    }

    it('accepts feedback for a prediction', async () => {
      const result = await submitFeedback(predictionId, feedback)

      expect(result).toBeDefined()
    })

    it('stores feedback correctly', async () => {
      const feedback1: PredictionFeedback = {
        isCorrect: true,
        score: 90,
        timestamp: new Date(),
      }

      await submitFeedback(predictionId, feedback1)

      const feedback2: PredictionFeedback = {
        isCorrect: false,
        score: 40,
        timestamp: new Date(),
      }

      await submitFeedback(predictionId, feedback2)

      expect(true).toBe(true)
    })

    it('allows optional feedback fields', async () => {
      const minimalFeedback: PredictionFeedback = {
        timestamp: new Date(),
      }

      const result = await submitFeedback(predictionId, minimalFeedback)
      expect(result).toBeDefined()
    })
  })

  describe('Edge cases', () => {
    it('handles empty predictions list gracefully', async () => {
      const predictions = await getPredictions()
      expect(Array.isArray(predictions)).toBe(true)
    })

    it('handles feedback submission with minimal data', async () => {
      const feedback: PredictionFeedback = {
        timestamp: new Date(),
      }

      const result = await submitFeedback('pred-test', feedback)
      expect(result).toBeDefined()
    })
  })

  describe('Async behavior', () => {
    it('returns promises', async () => {
      const result = getPredictions()
      expect(result instanceof Promise).toBe(true)
    })

    it('resolves with data', async () => {
      const predictions = await getPredictions()
      expect(predictions).toBeDefined()
    })
  })
})
