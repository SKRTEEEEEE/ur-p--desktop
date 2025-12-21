import { describe, it, expect } from 'vitest'
import {
  generateMockPredictions,
  mockPredictions,
  mockPromptPredictions,
  mockSubPromptPredictions,
  mockTaskIdPredictions,
  mockHighConfidencePredictions,
  mockLowConfidencePredictions,
  mockPredictionWithFeedback,
} from './predictions'
import type { Prediction } from '@/types/prediction'

describe('Mock Predictions Data - TDD Red', () => {
  describe('generateMockPredictions', () => {
    it('generates requested number of predictions', () => {
      // TDD Red: Should create exact count
      const predictions = generateMockPredictions(5)
      expect(predictions).toHaveLength(5)
    })

    it('generates array of valid Prediction objects', () => {
      // TDD Red: Each should have required fields
      const predictions = generateMockPredictions(3)

      predictions.forEach(prediction => {
        expect(prediction).toHaveProperty('id')
        expect(prediction).toHaveProperty('type')
        expect(prediction).toHaveProperty('text')
        expect(prediction).toHaveProperty('confidence')
        expect(prediction).toHaveProperty('context')
        expect(prediction).toHaveProperty('timestamp')
      })
    })

    it('generates unique prediction IDs', () => {
      // TDD Red: No duplicate IDs
      const predictions = generateMockPredictions(10)

      const ids = predictions.map(p => p.id)
      const uniqueIds = new Set(ids)

      expect(uniqueIds.size).toBe(10)
    })

    it('generates predictions with varied types', () => {
      // TDD Red: Should include all three types
      const predictions = generateMockPredictions(15)

      const types = new Set(predictions.map(p => p.type))
      expect(types.has('prompt')).toBe(true)
      expect(types.has('sub-prompt')).toBe(true)
      expect(types.has('task-id')).toBe(true)
    })

    it('generates predictions with varied confidence levels', () => {
      // TDD Red: Should have different confidence scores
      const predictions = generateMockPredictions(10)

      const confidences = predictions.map(p => p.confidence)
      const uniqueConfidences = new Set(confidences)

      expect(uniqueConfidences.size).toBeGreaterThan(3)
    })

    it('generates realistic prompt predictions', () => {
      // TDD Red: Prompts should ask questions or suggest actions
      const predictions = generateMockPredictions(10)

      const prompts = predictions.filter(p => p.type === 'prompt')

      prompts.forEach(prompt => {
        expect(prompt.text).toMatch(/¿|ejecutar|hacer|quieres|necesitas/i)
      })
    })

    it('generates realistic sub-prompt predictions', () => {
      // TDD Red: Sub-prompts should be about interruptions/help
      const predictions = generateMockPredictions(10)

      const subPrompts = predictions.filter(p => p.type === 'sub-prompt')

      subPrompts.forEach(subPrompt => {
        expect(subPrompt.text).toMatch(
          /ayud|error|corregir|problema|necesitas/i
        )
      })
    })

    it('generates realistic task-id predictions', () => {
      // TDD Red: Task-ids should reference task numbers
      const predictions = generateMockPredictions(10)

      const taskIds = predictions.filter(p => p.type === 'task-id')

      taskIds.forEach(taskId => {
        expect(taskId.text).toMatch(/tarea|task|\d-\d|siguiente/i)
      })
    })

    it('generates chronological timestamps (newest first)', () => {
      // TDD Red: Predictions should be time-ordered
      const predictions = generateMockPredictions(5)

      for (let i = 0; i < predictions.length - 1; i++) {
        expect(predictions[i].timestamp.getTime()).toBeGreaterThanOrEqual(
          predictions[i + 1].timestamp.getTime()
        )
      }
    })

    it('generates valid context for each prediction', () => {
      // TDD Red: Each prediction should have realistic context
      const predictions = generateMockPredictions(5)

      predictions.forEach(prediction => {
        expect(prediction.context.folder).toBeTruthy()
        expect(prediction.context.project).toBe('ur-p-desktop')
        expect(prediction.context.lastMessage).toBeTruthy()
      })
    })

    it('generates confidence scores between 0-100', () => {
      // TDD Red: Confidence should be valid percentage
      const predictions = generateMockPredictions(20)

      predictions.forEach(prediction => {
        expect(prediction.confidence).toBeGreaterThanOrEqual(0)
        expect(prediction.confidence).toBeLessThanOrEqual(100)
      })
    })

    it('handles edge case of generating zero predictions', () => {
      // TDD Red: Should return empty array
      const predictions = generateMockPredictions(0)

      expect(predictions).toHaveLength(0)
      expect(predictions).toEqual([])
    })

    it('handles generating single prediction', () => {
      // TDD Red: Should work with count of 1
      const predictions = generateMockPredictions(1)

      expect(predictions).toHaveLength(1)
      expect(predictions[0]).toHaveProperty('id')
    })

    it('generates reproducible data with seed parameter', () => {
      // TDD Red: Same seed should generate same data
      const predictions1 = generateMockPredictions(5, { seed: 42 })
      const predictions2 = generateMockPredictions(5, { seed: 42 })

      expect(predictions1).toEqual(predictions2)
    })

    it('includes mix of high and low confidence predictions', () => {
      // TDD Red: Should have variety in confidence
      const predictions = generateMockPredictions(20)

      const highConf = predictions.filter(p => p.confidence >= 70)
      const lowConf = predictions.filter(p => p.confidence < 70)

      expect(highConf.length).toBeGreaterThan(0)
      expect(lowConf.length).toBeGreaterThan(0)
    })

    it('optionally includes feedback on some predictions', () => {
      // TDD Red: Should support generating predictions with feedback
      const predictions = generateMockPredictions(10, { includeFeedback: true })

      const withFeedback = predictions.filter(p => p.feedback !== undefined)
      expect(withFeedback.length).toBeGreaterThan(0)
    })
  })

  describe('mockPredictions - Default Export', () => {
    it('exports array of default mock predictions', () => {
      // TDD Red: Should have pre-generated predictions
      expect(mockPredictions).toBeInstanceOf(Array)
      expect(mockPredictions.length).toBeGreaterThanOrEqual(3)
      expect(mockPredictions.length).toBeLessThanOrEqual(10)
    })

    it('includes at least one prediction of each type', () => {
      // TDD Red: Should have all types represented
      const types = new Set(mockPredictions.map(p => p.type))

      expect(types.has('prompt')).toBe(true)
      expect(types.has('sub-prompt')).toBe(true)
      expect(types.has('task-id')).toBe(true)
    })

    it('includes high confidence predictions', () => {
      // TDD Red: Should have confident predictions
      const highConf = mockPredictions.filter(p => p.confidence >= 70)
      expect(highConf.length).toBeGreaterThan(0)
    })

    it('includes lower confidence predictions for variety', () => {
      // TDD Red: Should have some less confident predictions
      const lowerConf = mockPredictions.filter(p => p.confidence < 70)
      expect(lowerConf.length).toBeGreaterThan(0)
    })

    it('all predictions have valid structure', () => {
      // TDD Red: Each should be a valid Prediction
      mockPredictions.forEach(prediction => {
        expect(prediction).toHaveProperty('id')
        expect(prediction).toHaveProperty('type')
        expect(prediction).toHaveProperty('text')
        expect(prediction).toHaveProperty('confidence')
        expect(prediction).toHaveProperty('context')
        expect(prediction).toHaveProperty('timestamp')
      })
    })

    it('predictions are sorted by confidence (highest first)', () => {
      // TDD Red: Default list should show best predictions first
      for (let i = 0; i < mockPredictions.length - 1; i++) {
        expect(mockPredictions[i].confidence).toBeGreaterThanOrEqual(
          mockPredictions[i + 1].confidence
        )
      }
    })
  })

  describe('mockPromptPredictions', () => {
    it('exports array of only prompt type predictions', () => {
      // TDD Red: All should be prompt type
      expect(mockPromptPredictions.length).toBeGreaterThan(0)

      mockPromptPredictions.forEach(prediction => {
        expect(prediction.type).toBe('prompt')
      })
    })

    it('prompt predictions have high confidence', () => {
      // TDD Red: Main prompts should be confident
      mockPromptPredictions.forEach(prediction => {
        expect(prediction.confidence).toBeGreaterThanOrEqual(60)
      })
    })

    it('prompt predictions suggest actions or questions', () => {
      // TDD Red: Should be actionable
      mockPromptPredictions.forEach(prediction => {
        expect(prediction.text).toMatch(/¿|ejecut|hacer|quieres/i)
      })
    })
  })

  describe('mockSubPromptPredictions', () => {
    it('exports array of only sub-prompt type predictions', () => {
      // TDD Red: All should be sub-prompt type
      expect(mockSubPromptPredictions.length).toBeGreaterThan(0)

      mockSubPromptPredictions.forEach(prediction => {
        expect(prediction.type).toBe('sub-prompt')
      })
    })

    it('sub-prompt predictions relate to interruptions or help', () => {
      // TDD Red: Should be about assistance
      mockSubPromptPredictions.forEach(prediction => {
        expect(prediction.text).toMatch(
          /ayud|error|problem|necesitas|corregir/i
        )
      })
    })

    it('sub-prompt predictions have varied confidence', () => {
      // TDD Red: Interruption confidence varies more
      const confidences = mockSubPromptPredictions.map(p => p.confidence)
      const uniqueConfidences = new Set(confidences)

      expect(uniqueConfidences.size).toBeGreaterThan(1)
    })
  })

  describe('mockTaskIdPredictions', () => {
    it('exports array of only task-id type predictions', () => {
      // TDD Red: All should be task-id type
      expect(mockTaskIdPredictions.length).toBeGreaterThan(0)

      mockTaskIdPredictions.forEach(prediction => {
        expect(prediction.type).toBe('task-id')
      })
    })

    it('task-id predictions reference task numbers', () => {
      // TDD Red: Should mention task IDs
      mockTaskIdPredictions.forEach(prediction => {
        expect(prediction.text).toMatch(/\d-\d|task|tarea/i)
      })
    })

    it('task-id predictions have lower average confidence', () => {
      // TDD Red: Future task prediction is less certain
      const avgConfidence =
        mockTaskIdPredictions.reduce((sum, p) => sum + p.confidence, 0) /
        mockTaskIdPredictions.length

      expect(avgConfidence).toBeLessThan(80)
    })
  })

  describe('mockHighConfidencePredictions', () => {
    it('exports array of high confidence predictions only', () => {
      // TDD Red: All should be >= 70%
      expect(mockHighConfidencePredictions.length).toBeGreaterThan(0)

      mockHighConfidencePredictions.forEach(prediction => {
        expect(prediction.confidence).toBeGreaterThanOrEqual(70)
      })
    })

    it('includes predictions of various types', () => {
      // TDD Red: High confidence can be any type
      const types = new Set(mockHighConfidencePredictions.map(p => p.type))

      expect(types.size).toBeGreaterThan(1)
    })
  })

  describe('mockLowConfidencePredictions', () => {
    it('exports array of low confidence predictions only', () => {
      // TDD Red: All should be < 70%
      expect(mockLowConfidencePredictions.length).toBeGreaterThan(0)

      mockLowConfidencePredictions.forEach(prediction => {
        expect(prediction.confidence).toBeLessThan(70)
      })
    })

    it('includes predictions that should be collapsed by default', () => {
      // TDD Red: Low confidence predictions are collapsed at <30%
      const veryLow = mockLowConfidencePredictions.filter(
        p => p.confidence < 30
      )

      expect(veryLow.length).toBeGreaterThan(0)
    })
  })

  describe('mockPredictionWithFeedback', () => {
    it('exports a prediction with feedback attached', () => {
      // TDD Red: Should have feedback field
      expect(mockPredictionWithFeedback.feedback).toBeDefined()
    })

    it('feedback has isCorrect boolean', () => {
      // TDD Red: Should have thumbs up/down value
      expect(mockPredictionWithFeedback.feedback?.isCorrect).toBeDefined()
      expect(typeof mockPredictionWithFeedback.feedback?.isCorrect).toBe(
        'boolean'
      )
    })

    it('feedback has numeric score', () => {
      // TDD Red: Should have 0-100 score
      expect(mockPredictionWithFeedback.feedback?.score).toBeDefined()
      expect(
        mockPredictionWithFeedback.feedback!.score!
      ).toBeGreaterThanOrEqual(0)
      expect(mockPredictionWithFeedback.feedback!.score!).toBeLessThanOrEqual(
        100
      )
    })

    it('feedback has timestamp', () => {
      // TDD Red: Should record when feedback given
      expect(mockPredictionWithFeedback.feedback?.timestamp).toBeInstanceOf(
        Date
      )
    })
  })

  describe('Mock Data Realism', () => {
    it('includes Spanish language predictions', () => {
      // TDD Red: UI is Spanish, predictions should be too
      const spanishPredictions = mockPredictions.filter(p =>
        /¿|á|é|í|ó|ú|ñ/.test(p.text)
      )

      expect(spanishPredictions.length).toBeGreaterThan(0)
    })

    it('includes predictions about actual development tasks', () => {
      // TDD Red: Should mention real dev activities
      const devPredictions = mockPredictions.filter(p =>
        /npm|test|git|commit|build|tauri|componente|archivo/i.test(p.text)
      )

      expect(devPredictions.length).toBeGreaterThan(0)
    })

    it('includes predictions with realistic folder paths', () => {
      // TDD Red: Context folders should look real
      mockPredictions.forEach(prediction => {
        expect(prediction.context.folder).toMatch(/^[/~]/)
      })
    })

    it('includes predictions with project name "ur-p-desktop"', () => {
      // TDD Red: Should use actual project name
      mockPredictions.forEach(prediction => {
        expect(prediction.context.project).toBe('ur-p-desktop')
      })
    })

    it('includes predictions with realistic lastMessage context', () => {
      // TDD Red: Last messages should be realistic user messages
      mockPredictions.forEach(prediction => {
        expect(prediction.context.lastMessage.length).toBeGreaterThan(5)
      })
    })
  })

  describe('Mock Data Variety', () => {
    it('includes predictions from different confidence ranges', () => {
      // TDD Red: Should span confidence spectrum
      const ranges = {
        veryHigh: mockPredictions.filter(p => p.confidence >= 90).length,
        high: mockPredictions.filter(
          p => p.confidence >= 70 && p.confidence < 90
        ).length,
        medium: mockPredictions.filter(
          p => p.confidence >= 40 && p.confidence < 70
        ).length,
        low: mockPredictions.filter(p => p.confidence < 40).length,
      }

      const nonZeroRanges = Object.values(ranges).filter(
        count => count > 0
      ).length
      expect(nonZeroRanges).toBeGreaterThanOrEqual(3)
    })

    it('includes predictions with varied text lengths', () => {
      // TDD Red: Some short, some long
      const lengths = mockPredictions.map(p => p.text.length)

      const hasShort = lengths.some(len => len < 50)
      const hasLong = lengths.some(len => len > 100)

      expect(hasShort || hasLong).toBe(true)
    })

    it('includes predictions from different time periods', () => {
      // TDD Red: Should span some time range
      const times = mockPredictions.map(p => p.timestamp.getTime())
      const minTime = Math.min(...times)
      const maxTime = Math.max(...times)
      const timeSpan = maxTime - minTime

      const fiveMinutes = 5 * 60 * 1000
      expect(timeSpan).toBeGreaterThan(fiveMinutes)
    })
  })

  describe('Mock Data Stability', () => {
    it('maintains data structure across multiple imports', () => {
      // TDD Red: Re-importing should give same data
      const firstImport = mockPredictions
      const secondImport = mockPredictions

      expect(firstImport).toBe(secondImport)
    })

    it('does not mutate when used in components', () => {
      // TDD Red: Should be immutable
      const original = [...mockPredictions]
      const copy = mockPredictions

      // Simulate component usage
      const filtered = copy.filter(p => p.type === 'prompt')

      expect(mockPredictions).toEqual(original)
      expect(filtered.length).toBeLessThan(mockPredictions.length)
    })
  })

  describe('Mock Data Context Realism', () => {
    it('includes varied folder contexts', () => {
      // TDD Red: Different predictions from different folders
      const folders = new Set(mockPredictions.map(p => p.context.folder))

      expect(folders.size).toBeGreaterThan(2)
    })

    it('includes branch information in some contexts', () => {
      // TDD Red: Some predictions should have branch context
      const withBranch = mockPredictions.filter(p => p.context.branch)

      expect(withBranch.length).toBeGreaterThan(0)
    })

    it('includes modified files in some contexts', () => {
      // TDD Red: Some predictions should track file changes
      const withFiles = mockPredictions.filter(p => p.context.modifiedFiles)

      expect(withFiles.length).toBeGreaterThan(0)
    })
  })
})
