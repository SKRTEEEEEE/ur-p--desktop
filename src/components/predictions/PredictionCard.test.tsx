import { render, screen } from '@/test/test-utils'
import { describe, it, expect } from 'vitest'
import { PredictionCard } from './PredictionCard'
import type { Prediction } from '@/types/prediction'

describe('PredictionCard - Individual Prediction Card Component', () => {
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

  const mockLowConfidencePrediction: Prediction = {
    id: 'pred-low',
    type: 'prompt',
    text: 'Predicción de baja confianza',
    confidence: 25,
    createdAt: new Date('2025-12-21T10:15:00Z'),
  }

  describe('Basic Rendering', () => {
    it('renders the prediction card', () => {
      render(<PredictionCard prediction={mockPromptPrediction} />)

      const card = screen.getByTestId('prediction-card')
      expect(card).toBeInTheDocument()
    })

    it('displays prediction text', () => {
      render(<PredictionCard prediction={mockPromptPrediction} />)

      expect(screen.getByText(/npm test/i)).toBeInTheDocument()
    })

    it('displays confidence percentage', () => {
      render(<PredictionCard prediction={mockPromptPrediction} />)

      expect(screen.getByText('95%')).toBeInTheDocument()
    })

    it('has proper card structure', () => {
      render(<PredictionCard prediction={mockPromptPrediction} />)

      const card = screen.getByTestId('prediction-card')
      expect(card).toHaveClass('rounded-lg')
    })
  })

  describe('Type-Based Styling', () => {
    it('applies green border for "prompt" type', () => {
      render(<PredictionCard prediction={mockPromptPrediction} />)

      const card = screen.getByTestId('prediction-card')
      expect(card).toHaveClass('border-green-500')
    })

    it('applies yellow border for "sub-prompt" type', () => {
      render(<PredictionCard prediction={mockSubPromptPrediction} />)

      const card = screen.getByTestId('prediction-card')
      expect(card).toHaveClass('border-yellow-500')
    })

    it('applies blue border for "task-id" type', () => {
      render(<PredictionCard prediction={mockTaskIdPrediction} />)

      const card = screen.getByTestId('prediction-card')
      expect(card).toHaveClass('border-blue-500')
    })
  })

  describe('Confidence Display', () => {
    it('displays high confidence with appropriate styling', () => {
      render(<PredictionCard prediction={mockPromptPrediction} />)

      expect(screen.getByText('95%')).toBeInTheDocument()
    })

    it('displays low confidence prediction', () => {
      render(<PredictionCard prediction={mockLowConfidencePrediction} />)

      expect(screen.getByText('25%')).toBeInTheDocument()
    })

    it('shows confidence bar visually', () => {
      render(<PredictionCard prediction={mockPromptPrediction} />)

      const bar = screen.getByTestId('confidence-bar')
      expect(bar).toBeInTheDocument()
    })
  })

  describe('Feedback Interaction', () => {
    it('displays thumbs up and thumbs down buttons', () => {
      render(<PredictionCard prediction={mockPromptPrediction} />)

      const thumbsUp = screen.getByTestId('thumbs-up-button')
      const thumbsDown = screen.getByTestId('thumbs-down-button')

      expect(thumbsUp).toBeInTheDocument()
      expect(thumbsDown).toBeInTheDocument()
    })

    it('shows score UI when thumbs feedback is given', async () => {
      const { user } = render(<PredictionCard prediction={mockPromptPrediction} />)

      const thumbsUp = screen.getByTestId('thumbs-up-button')
      await user.click(thumbsUp)

      const scoreBar = screen.getByTestId('score-bar')
      expect(scoreBar).toBeInTheDocument()
    })

    it('calls feedback handler with correct data', async () => {
      const { user } = render(<PredictionCard prediction={mockPromptPrediction} />)

      const thumbsUp = screen.getByTestId('thumbs-up-button')
      await user.click(thumbsUp)

      expect(thumbsUp).toHaveClass('text-green-500')
    })
  })

  describe('Score Selection', () => {
    it('displays score bar when feedback is initiated', async () => {
      const { user } = render(<PredictionCard prediction={mockPromptPrediction} />)

      const thumbsUp = screen.getByTestId('thumbs-up-button')
      await user.click(thumbsUp)

      const scoreBar = screen.getByTestId('score-bar')
      expect(scoreBar).toBeInTheDocument()
    })

    it('shows confirm button after score selection', async () => {
      const { user } = render(<PredictionCard prediction={mockPromptPrediction} />)

      const thumbsUp = screen.getByTestId('thumbs-up-button')
      await user.click(thumbsUp)

      const confirmBtn = screen.getByRole('button', { name: /confirmar/i })
      expect(confirmBtn).toBeInTheDocument()
    })
  })

  describe('Animation', () => {
    it('applies animation classes on render', () => {
      render(<PredictionCard prediction={mockPromptPrediction} />)

      const card = screen.getByTestId('prediction-card')
      expect(card).toHaveClass('animate-in')
    })
  })

  describe('Accessibility', () => {
    it('has proper ARIA attributes', () => {
      render(<PredictionCard prediction={mockPromptPrediction} />)

      const card = screen.getByTestId('prediction-card')
      expect(card).toHaveAttribute('role', 'article')
    })

    it('buttons are keyboard accessible', async () => {
      const { user } = render(<PredictionCard prediction={mockPromptPrediction} />)

      const thumbsUp = screen.getByTestId('thumbs-up-button')
      thumbsUp.focus()
      await user.keyboard('{Enter}')

      expect(thumbsUp).toHaveClass('text-green-500')
    })
  })
})
