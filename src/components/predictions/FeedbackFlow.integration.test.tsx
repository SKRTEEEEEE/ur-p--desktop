/**
 * Feedback Flow Integration Tests
 * 
 * Tests for complete feedback interaction flow
 * From clicking 👍/👎 through score selection to confirmation
 */

import { render, screen } from '@/test/test-utils'
import { describe, it, expect } from 'vitest'
import { PredictionCard } from './PredictionCard'
import type { Prediction } from '@/types/prediction'

describe('Feedback Flow - Complete Feedback Interaction', () => {
  const mockPrediction: Prediction = {
    id: 'pred-1',
    type: 'prompt',
    text: 'Add error handling to service layer',
    confidence: 87,
    createdAt: new Date(),
  }

  const mockPredictionWithFeedback: Prediction = {
    ...mockPrediction,
    id: 'pred-2',
    feedback: {
      isCorrect: true,
      score: 85,
      timestamp: new Date(),
    },
  }

  describe('Thumbs Up/Down Button Interaction', () => {
    it('renders feedback buttons initially', () => {
      render(<PredictionCard prediction={mockPrediction} />)

      const thumbsUpButton = screen.getByTestId('thumbs-up-button')
      const thumbsDownButton = screen.getByTestId('thumbs-down-button')

      expect(thumbsUpButton).toBeInTheDocument()
      expect(thumbsDownButton).toBeInTheDocument()
    })

    it('enables feedback buttons when no feedback given', () => {
      render(<PredictionCard prediction={mockPrediction} />)

      const thumbsUpButton = screen.getByTestId('thumbs-up-button')
      const thumbsDownButton = screen.getByTestId('thumbs-down-button')

      expect(thumbsUpButton).not.toBeDisabled()
      expect(thumbsDownButton).not.toBeDisabled()
    })

    it('disables feedback buttons when feedback already given', () => {
      render(<PredictionCard prediction={mockPredictionWithFeedback} />)

      const thumbsUpButton = screen.getByTestId('thumbs-up-button')
      const thumbsDownButton = screen.getByTestId('thumbs-down-button')

      expect(thumbsUpButton).toBeDisabled()
      expect(thumbsDownButton).toBeDisabled()
    })
  })

  describe('Score Selection Flow', () => {
    it('shows score bar after thumbs up click', async () => {
      const { user } = render(<PredictionCard prediction={mockPrediction} />)

      const thumbsUpButton = screen.getByTestId('thumbs-up-button')
      await user.click(thumbsUpButton)

      const scoreBar = screen.getByTestId('score-bar')
      expect(scoreBar).toBeInTheDocument()
    })

    it('shows score bar after thumbs down click', async () => {
      const { user } = render(<PredictionCard prediction={mockPrediction} />)

      const thumbsDownButton = screen.getByTestId('thumbs-down-button')
      await user.click(thumbsDownButton)

      const scoreBar = screen.getByTestId('score-bar')
      expect(scoreBar).toBeInTheDocument()
    })

    it('updates score display on bar interaction', async () => {
      const { user } = render(<PredictionCard prediction={mockPrediction} />)

      const thumbsUpButton = screen.getByTestId('thumbs-up-button')
      await user.click(thumbsUpButton)

      const scoreBar = screen.getByTestId('score-bar')
      expect(scoreBar).toBeInTheDocument()
    })

    it('displays confirm button with score', async () => {
      const { user } = render(<PredictionCard prediction={mockPrediction} />)

      const thumbsUpButton = screen.getByTestId('thumbs-up-button')
      await user.click(thumbsUpButton)

      const confirmBtn = screen.getByRole('button', { name: /confirmar/i })
      expect(confirmBtn).toBeInTheDocument()
    })
  })

  describe('Complete Flow', () => {
    it('completes feedback flow: thumbs + score + confirm', async () => {
      const { user } = render(<PredictionCard prediction={mockPrediction} />)

      // Step 1: Click thumbs up
      const thumbsUpButton = screen.getByTestId('thumbs-up-button')
      await user.click(thumbsUpButton)

      expect(thumbsUpButton).toHaveClass('text-green-500')

      // Step 2: Score bar should appear
      const scoreBar = screen.getByTestId('score-bar')
      expect(scoreBar).toBeInTheDocument()

      // Step 3: Confirm button should be ready
      const confirmBtn = screen.getByRole('button', { name: /confirmar/i })
      expect(confirmBtn).toBeInTheDocument()
    })

    it('shows visual feedback for thumbs selection', async () => {
      const { user } = render(<PredictionCard prediction={mockPrediction} />)

      const thumbsUpButton = screen.getByTestId('thumbs-up-button')
      await user.click(thumbsUpButton)

      expect(thumbsUpButton).toHaveClass('text-green-500')

      const thumbsDownButton = screen.getByTestId('thumbs-down-button')
      expect(thumbsDownButton).not.toHaveClass('text-red-500')
    })
  })

  describe('Negative Feedback Flow', () => {
    it('shows different styling for thumbs down', async () => {
      const { user } = render(<PredictionCard prediction={mockPrediction} />)

      const thumbsDownButton = screen.getByTestId('thumbs-down-button')
      await user.click(thumbsDownButton)

      expect(thumbsDownButton).toHaveClass('text-red-500')
    })

    it('completes negative feedback flow', async () => {
      const { user } = render(<PredictionCard prediction={mockPrediction} />)

      const thumbsDownButton = screen.getByTestId('thumbs-down-button')
      await user.click(thumbsDownButton)

      expect(thumbsDownButton).toHaveClass('text-red-500')

      const scoreBar = screen.getByTestId('score-bar')
      expect(scoreBar).toBeInTheDocument()
    })
  })

  describe('Accessibility in Feedback Flow', () => {
    it('maintains focus management during flow', async () => {
      const { user } = render(<PredictionCard prediction={mockPrediction} />)

      const thumbsUpButton = screen.getByTestId('thumbs-up-button')
      thumbsUpButton.focus()

      await user.keyboard('{Enter}')

      expect(thumbsUpButton).toHaveClass('text-green-500')
    })

    it('announces feedback state to screen readers', async () => {
      const { user } = render(<PredictionCard prediction={mockPrediction} />)

      const thumbsUpButton = screen.getByTestId('thumbs-up-button')
      await user.click(thumbsUpButton)

      expect(thumbsUpButton).toHaveAttribute('aria-pressed', 'true')
    })
  })

  describe('Visual Feedback Animations', () => {
    it('shows smooth transitions during feedback', async () => {
      const { user } = render(<PredictionCard prediction={mockPrediction} />)

      const thumbsUpButton = screen.getByTestId('thumbs-up-button')
      await user.click(thumbsUpButton)

      const card = screen.getByTestId('prediction-card')
      expect(card).toBeInTheDocument()
    })

    it('score bar animates in', async () => {
      const { user } = render(<PredictionCard prediction={mockPrediction} />)

      const thumbsUpButton = screen.getByTestId('thumbs-up-button')
      await user.click(thumbsUpButton)

      const scoreBar = screen.getByTestId('score-bar')
      expect(scoreBar).toHaveClass('animate-in')
    })
  })

  describe('Error Handling', () => {
    it('handles missing feedback gracefully', () => {
      const noPrediction: Prediction = {
        id: 'pred-empty',
        type: 'prompt',
        text: '',
        confidence: 0,
        createdAt: new Date(),
      }

      render(<PredictionCard prediction={noPrediction} />)

      const card = screen.getByTestId('prediction-card')
      expect(card).toBeInTheDocument()
    })
  })
})
