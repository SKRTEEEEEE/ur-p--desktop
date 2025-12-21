import { render, screen, waitFor } from '@/test/test-utils'
import { describe, it, expect, vi } from 'vitest'
import { PredictionCard } from './PredictionCard'
import type { Prediction } from '@/types/prediction'

describe('PredictionCard - TDD Red: Individual Prediction Card Component', () => {
  const mockPromptPrediction: Prediction = {
    id: 'pred-1',
    type: 'prompt',
    text: '¿Quieres que ejecute npm test para verificar los cambios?',
    confidence: 95,
    context: {
      folder: '/home/user/project/src/components',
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
      folder: '/home/user/project/src',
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

  const mockLowConfidencePrediction: Prediction = {
    id: 'pred-low',
    type: 'prompt',
    text: 'Predicción de muy baja confianza',
    confidence: 25,
    context: mockPromptPrediction.context,
    timestamp: new Date('2025-12-21T10:15:00Z'),
  }

  describe('Basic Rendering', () => {
    it('renders the prediction card', () => {
      render(<PredictionCard prediction={mockPromptPrediction} />)

      // TDD Red: Should render card container
      const card = screen.getByTestId('prediction-card')
      expect(card).toBeInTheDocument()
    })

    it('displays prediction text', () => {
      render(<PredictionCard prediction={mockPromptPrediction} />)

      // TDD Red: Should show prediction content
      expect(screen.getByText(/npm test/i)).toBeInTheDocument()
    })

    it('displays prediction type label', () => {
      render(<PredictionCard prediction={mockPromptPrediction} />)

      // TDD Red: Should show type badge
      expect(screen.getByText(/prompt principal/i)).toBeInTheDocument()
    })

    it('displays confidence percentage', () => {
      render(<PredictionCard prediction={mockPromptPrediction} />)

      // TDD Red: Should show confidence as percentage
      expect(screen.getByText('95%')).toBeInTheDocument()
    })

    it('has proper card structure with padding and spacing', () => {
      render(<PredictionCard prediction={mockPromptPrediction} />)

      // TDD Red: Should have card styling
      const card = screen.getByTestId('prediction-card')
      expect(card).toHaveClass('rounded-lg', 'p-4')
    })
  })

  describe('Type-Based Styling', () => {
    it('applies green border for "prompt" type', () => {
      render(<PredictionCard prediction={mockPromptPrediction} />)

      // TDD Red: Prompt predictions should have green border
      const card = screen.getByTestId('prediction-card')
      expect(card).toHaveClass('border-green-500')
    })

    it('applies yellow/amber border for "sub-prompt" type', () => {
      render(<PredictionCard prediction={mockSubPromptPrediction} />)

      // TDD Red: Sub-prompt predictions should have yellow/amber border
      const card = screen.getByTestId('prediction-card')
      expect(card.className).toMatch(/border-(yellow|amber)-500/)
    })

    it('applies blue border for "task-id" type', () => {
      render(<PredictionCard prediction={mockTaskIdPrediction} />)

      // TDD Red: Task-id predictions should have blue border
      const card = screen.getByTestId('prediction-card')
      expect(card).toHaveClass('border-blue-500')
    })

    it('applies different background colors for types', () => {
      const { rerender } = render(
        <PredictionCard prediction={mockPromptPrediction} />
      )

      // TDD Red: Background should vary by type
      let card = screen.getByTestId('prediction-card')
      const promptBg = card.className

      rerender(<PredictionCard prediction={mockSubPromptPrediction} />)
      card = screen.getByTestId('prediction-card')
      const subPromptBg = card.className

      expect(promptBg).not.toBe(subPromptBg)
    })

    it('displays correct type label for each type', () => {
      const { rerender } = render(
        <PredictionCard prediction={mockPromptPrediction} />
      )

      // TDD Red: Each type should have its own label
      expect(screen.getByText(/prompt principal/i)).toBeInTheDocument()

      rerender(<PredictionCard prediction={mockSubPromptPrediction} />)
      expect(screen.getByText(/interrupción/i)).toBeInTheDocument()

      rerender(<PredictionCard prediction={mockTaskIdPrediction} />)
      expect(screen.getByText(/tarea siguiente/i)).toBeInTheDocument()
    })

    it('applies type-specific icons', () => {
      render(<PredictionCard prediction={mockPromptPrediction} />)

      // TDD Red: Should have icon matching type
      const typeIcon = screen.getByTestId('prediction-type-icon')
      expect(typeIcon).toBeInTheDocument()
    })
  })

  describe('Confidence Bar Display', () => {
    it('renders visual confidence bar', () => {
      render(<PredictionCard prediction={mockPromptPrediction} />)

      // TDD Red: Should have progress/bar element
      const confidenceBar = screen.getByTestId('confidence-bar')
      expect(confidenceBar).toBeInTheDocument()
    })

    it('sets confidence bar width based on percentage', () => {
      render(<PredictionCard prediction={mockPromptPrediction} />)

      // TDD Red: Bar width should match confidence
      const confidenceBar = screen.getByTestId('confidence-bar')
      expect(confidenceBar).toHaveStyle({ width: '95%' })
    })

    it('applies color gradient to confidence bar', () => {
      render(<PredictionCard prediction={mockPromptPrediction} />)

      // TDD Red: High confidence should be green
      const confidenceBar = screen.getByTestId('confidence-bar')
      expect(confidenceBar).toHaveClass('bg-green-500')
    })

    it('shows amber color for medium confidence (50-70%)', () => {
      const mediumPrediction: Prediction = {
        ...mockPromptPrediction,
        confidence: 60,
      }

      render(<PredictionCard prediction={mediumPrediction} />)

      // TDD Red: Medium confidence should be amber
      const confidenceBar = screen.getByTestId('confidence-bar')
      expect(confidenceBar.className).toMatch(/bg-(yellow|amber)-500/)
    })

    it('shows red color for low confidence (<50%)', () => {
      render(<PredictionCard prediction={mockLowConfidencePrediction} />)

      // TDD Red: Low confidence should be red
      const confidenceBar = screen.getByTestId('confidence-bar')
      expect(confidenceBar).toHaveClass('bg-red-500')
    })

    it('displays numeric confidence percentage next to bar', () => {
      render(<PredictionCard prediction={mockPromptPrediction} />)

      // TDD Red: Should show exact percentage
      const confidenceText = screen.getByTestId('confidence-text')
      expect(confidenceText).toHaveTextContent('95%')
    })

    it('has accessible label for confidence bar', () => {
      render(<PredictionCard prediction={mockPromptPrediction} />)

      // TDD Red: Should announce confidence to screen readers
      const confidenceBar = screen.getByTestId('confidence-bar')
      expect(confidenceBar).toHaveAttribute(
        'aria-label',
        expect.stringMatching(/95.*confianza/i)
      )
    })

    it('animates confidence bar fill on mount', () => {
      render(<PredictionCard prediction={mockPromptPrediction} />)

      // TDD Red: Bar should animate in
      const confidenceBar = screen.getByTestId('confidence-bar')
      expect(confidenceBar).toHaveClass('transition-all')
    })
  })

  describe('Feedback Buttons', () => {
    it('displays thumbs up button', () => {
      render(<PredictionCard prediction={mockPromptPrediction} />)

      // TDD Red: Should have correct feedback button
      const thumbsUpBtn = screen.getByRole('button', { name: /correcto/i })
      expect(thumbsUpBtn).toBeInTheDocument()
      expect(thumbsUpBtn).toHaveTextContent('👍')
    })

    it('displays thumbs down button', () => {
      render(<PredictionCard prediction={mockPromptPrediction} />)

      // TDD Red: Should have incorrect feedback button
      const thumbsDownBtn = screen.getByRole('button', { name: /incorrecto/i })
      expect(thumbsDownBtn).toBeInTheDocument()
      expect(thumbsDownBtn).toHaveTextContent('👎')
    })

    it('displays score input (0-100)', () => {
      render(<PredictionCard prediction={mockPromptPrediction} />)

      // TDD Red: Should have numeric score input
      const scoreInput = screen.getByRole('spinbutton', { name: /puntuación/i })
      expect(scoreInput).toBeInTheDocument()
      expect(scoreInput).toHaveAttribute('min', '0')
      expect(scoreInput).toHaveAttribute('max', '100')
    })

    it('positions feedback buttons on the left side', () => {
      render(<PredictionCard prediction={mockPromptPrediction} />)

      // TDD Red: Buttons should be on left per spec
      const feedbackContainer = screen.getByTestId('feedback-buttons')
      expect(feedbackContainer).toHaveClass('justify-start')
    })

    it('calls onFeedback with correct=true when thumbs up clicked', () => {
      const onFeedback = vi.fn()
      render(
        <PredictionCard
          prediction={mockPromptPrediction}
          onFeedback={onFeedback}
        />
      )

      // TDD Red: Should trigger callback with positive feedback
      const thumbsUpBtn = screen.getByRole('button', { name: /correcto/i })
      thumbsUpBtn.click()

      expect(onFeedback).toHaveBeenCalledWith(mockPromptPrediction.id, {
        isCorrect: true,
        timestamp: expect.any(Date),
      })
    })

    it('calls onFeedback with correct=false when thumbs down clicked', () => {
      const onFeedback = vi.fn()
      render(
        <PredictionCard
          prediction={mockPromptPrediction}
          onFeedback={onFeedback}
        />
      )

      // TDD Red: Should trigger callback with negative feedback
      const thumbsDownBtn = screen.getByRole('button', { name: /incorrecto/i })
      thumbsDownBtn.click()

      expect(onFeedback).toHaveBeenCalledWith(mockPromptPrediction.id, {
        isCorrect: false,
        timestamp: expect.any(Date),
      })
    })

    it('calls onFeedback with numeric score when score submitted', async () => {
      const onFeedback = vi.fn()
      const { user } = render(
        <PredictionCard
          prediction={mockPromptPrediction}
          onFeedback={onFeedback}
        />
      )

      // TDD Red: Should submit numeric score
      const scoreInput = screen.getByRole('spinbutton', { name: /puntuación/i })
      await user.clear(scoreInput)
      await user.type(scoreInput, '85')

      // Trigger submission (Enter key or blur)
      await user.keyboard('{Enter}')

      expect(onFeedback).toHaveBeenCalledWith(mockPromptPrediction.id, {
        score: 85,
        timestamp: expect.any(Date),
      })
    })

    it('shows visual feedback when thumbs up clicked', async () => {
      const { user } = render(
        <PredictionCard prediction={mockPromptPrediction} />
      )

      // TDD Red: Button should change appearance on click
      const thumbsUpBtn = screen.getByRole('button', { name: /correcto/i })
      await user.click(thumbsUpBtn)

      expect(thumbsUpBtn).toHaveClass('bg-green-100')
    })

    it('shows visual feedback when thumbs down clicked', async () => {
      const { user } = render(
        <PredictionCard prediction={mockPromptPrediction} />
      )

      // TDD Red: Button should change appearance on click
      const thumbsDownBtn = screen.getByRole('button', { name: /incorrecto/i })
      await user.click(thumbsDownBtn)

      expect(thumbsDownBtn).toHaveClass('bg-red-100')
    })

    it('disables feedback buttons after feedback given', () => {
      const predictionWithFeedback: Prediction = {
        ...mockPromptPrediction,
        feedback: {
          isCorrect: true,
          timestamp: new Date(),
        },
      }

      render(<PredictionCard prediction={predictionWithFeedback} />)

      // TDD Red: Should disable after feedback
      const thumbsUpBtn = screen.getByRole('button', { name: /correcto/i })
      const thumbsDownBtn = screen.getByRole('button', { name: /incorrecto/i })

      expect(thumbsUpBtn).toBeDisabled()
      expect(thumbsDownBtn).toBeDisabled()
    })

    it('shows which feedback was given when disabled', () => {
      const predictionWithFeedback: Prediction = {
        ...mockPromptPrediction,
        feedback: {
          isCorrect: true,
          score: 90,
          timestamp: new Date(),
        },
      }

      render(<PredictionCard prediction={predictionWithFeedback} />)

      // TDD Red: Should highlight selected feedback
      const thumbsUpBtn = screen.getByRole('button', { name: /correcto/i })
      expect(thumbsUpBtn).toHaveClass('bg-green-200')
    })

    it('validates score input is between 0-100', async () => {
      const { user } = render(
        <PredictionCard prediction={mockPromptPrediction} />
      )

      // TDD Red: Should reject invalid scores
      const scoreInput = screen.getByRole('spinbutton', {
        name: /puntuación/i,
      }) as HTMLInputElement

      await user.clear(scoreInput)
      await user.type(scoreInput, '150')

      expect(scoreInput.validity.valid).toBe(false)
    })
  })

  describe('Send to Agent Button (Future)', () => {
    it('displays send to agent button with hand emoji', () => {
      render(<PredictionCard prediction={mockPromptPrediction} />)

      // TDD Red: Should show future feature button
      const sendBtn = screen.getByRole('button', { name: /enviar a agente/i })
      expect(sendBtn).toBeInTheDocument()
      expect(sendBtn).toHaveTextContent('🫲')
    })

    it('disables send to agent button (future feature)', () => {
      render(<PredictionCard prediction={mockPromptPrediction} />)

      // TDD Red: Should be disabled until implemented
      const sendBtn = screen.getByRole('button', { name: /enviar a agente/i })
      expect(sendBtn).toBeDisabled()
    })

    it('shows tooltip explaining future feature', async () => {
      const { user } = render(
        <PredictionCard prediction={mockPromptPrediction} />
      )

      // TDD Red: Should explain this is coming
      const sendBtn = screen.getByRole('button', { name: /enviar a agente/i })
      await user.hover(sendBtn)

      const tooltip = await screen.findByRole('tooltip')
      expect(tooltip).toHaveTextContent(/próximamente/i)
    })
  })

  describe('Top/Featured Prediction Styling', () => {
    it('applies featured styling when isTop prop is true', () => {
      render(<PredictionCard prediction={mockPromptPrediction} isTop={true} />)

      // TDD Red: Top prediction should be more prominent
      const card = screen.getByTestId('prediction-card')
      expect(card).toHaveClass('ring-2', 'ring-primary')
    })

    it('does not apply featured styling by default', () => {
      render(<PredictionCard prediction={mockPromptPrediction} />)

      // TDD Red: Regular cards should not have ring
      const card = screen.getByTestId('prediction-card')
      expect(card).not.toHaveClass('ring-2')
    })

    it('has larger text for top prediction', () => {
      render(<PredictionCard prediction={mockPromptPrediction} isTop={true} />)

      // TDD Red: Top prediction text should be bigger
      const predictionText = screen.getByText(/npm test/i)
      expect(predictionText).toHaveClass('text-lg')
    })

    it('has badge indicating top prediction', () => {
      render(<PredictionCard prediction={mockPromptPrediction} isTop={true} />)

      // TDD Red: Should show "top" indicator
      expect(screen.getByText(/principal/i)).toBeInTheDocument()
    })
  })

  describe('Collapsed/Expanded State for Low Confidence', () => {
    it('renders in collapsed state when confidence < 30%', () => {
      render(<PredictionCard prediction={mockLowConfidencePrediction} />)

      // TDD Red: Low confidence should start collapsed
      const card = screen.getByTestId('prediction-card')
      expect(card).toHaveAttribute('aria-expanded', 'false')
    })

    it('shows truncated text when collapsed', () => {
      render(<PredictionCard prediction={mockLowConfidencePrediction} />)

      // TDD Red: Text should be truncated
      const predictionText = screen.getByText(/predicción/i)
      expect(predictionText).toHaveClass('line-clamp-2')
    })

    it('shows expand button when collapsed', () => {
      render(<PredictionCard prediction={mockLowConfidencePrediction} />)

      // TDD Red: Should have button to expand
      const expandBtn = screen.getByRole('button', { name: /ver más/i })
      expect(expandBtn).toBeInTheDocument()
    })

    it('expands when expand button clicked', async () => {
      const { user } = render(
        <PredictionCard prediction={mockLowConfidencePrediction} />
      )

      // TDD Red: Should expand on click
      const expandBtn = screen.getByRole('button', { name: /ver más/i })
      await user.click(expandBtn)

      const card = screen.getByTestId('prediction-card')
      expect(card).toHaveAttribute('aria-expanded', 'true')
    })

    it('shows full text when expanded', async () => {
      const { user } = render(
        <PredictionCard prediction={mockLowConfidencePrediction} />
      )

      // TDD Red: Full text should be visible when expanded
      const expandBtn = screen.getByRole('button', { name: /ver más/i })
      await user.click(expandBtn)

      const predictionText = screen.getByText(/predicción de muy baja/i)
      expect(predictionText).not.toHaveClass('line-clamp-2')
    })

    it('shows collapse button when expanded', async () => {
      const { user } = render(
        <PredictionCard prediction={mockLowConfidencePrediction} />
      )

      // TDD Red: Should allow collapsing again
      const expandBtn = screen.getByRole('button', { name: /ver más/i })
      await user.click(expandBtn)

      const collapseBtn = screen.getByRole('button', { name: /ver menos/i })
      expect(collapseBtn).toBeInTheDocument()
    })

    it('does not collapse high confidence predictions', () => {
      render(<PredictionCard prediction={mockPromptPrediction} />)

      // TDD Red: High confidence should not have collapse UI
      expect(screen.queryByRole('button', { name: /ver más/i })).toBeNull()
    })
  })

  describe('Long Text Handling', () => {
    it('handles very long prediction text gracefully', () => {
      const longTextPrediction: Prediction = {
        ...mockPromptPrediction,
        text: 'Esta es una predicción extremadamente larga que contiene muchísimo texto para verificar que el componente maneja adecuadamente el overflow y no rompe el layout cuando hay contenido extenso. '.repeat(
          5
        ),
      }

      render(<PredictionCard prediction={longTextPrediction} />)

      // TDD Red: Should not overflow container
      const card = screen.getByTestId('prediction-card')
      expect(card).toHaveClass('break-words')
    })

    it('applies proper text wrapping for long words', () => {
      const longWordPrediction: Prediction = {
        ...mockPromptPrediction,
        text: 'Superlongwordwithoutspacesthatcouldbreakthelayout',
      }

      render(<PredictionCard prediction={longWordPrediction} />)

      // TDD Red: Should break long words
      const predictionText = screen.getByText(/Superlongword/i)
      expect(predictionText).toHaveClass('break-all')
    })
  })

  describe('Timestamp Display', () => {
    it('displays relative timestamp', () => {
      render(<PredictionCard prediction={mockPromptPrediction} />)

      // TDD Red: Should show when prediction was made
      expect(screen.getByText(/hace|ago/i)).toBeInTheDocument()
    })

    it('shows exact timestamp on hover', async () => {
      const { user } = render(
        <PredictionCard prediction={mockPromptPrediction} />
      )

      // TDD Red: Tooltip should show full timestamp
      const timestamp = screen.getByText(/hace|ago/i)
      await user.hover(timestamp)

      const tooltip = await screen.findByRole('tooltip')
      expect(tooltip).toHaveTextContent(/2025-12-21/)
    })

    it('updates relative time when prediction is recent', () => {
      const recentPrediction: Prediction = {
        ...mockPromptPrediction,
        timestamp: new Date(Date.now() - 30000), // 30 seconds ago
      }

      render(<PredictionCard prediction={recentPrediction} />)

      // TDD Red: Should show "just now" or similar
      expect(screen.getByText(/ahora|just now|segundos/i)).toBeInTheDocument()
    })
  })

  describe('Animations', () => {
    it('applies fade-in animation on mount', () => {
      render(<PredictionCard prediction={mockPromptPrediction} />)

      // TDD Red: Card should fade in
      const card = screen.getByTestId('prediction-card')
      expect(card).toHaveClass('animate-in', 'fade-in')
    })

    it('applies slide-in animation when streaming new prediction', () => {
      render(
        <PredictionCard prediction={mockPromptPrediction} isStreaming={true} />
      )

      // TDD Red: Streaming predictions should slide in
      const card = screen.getByTestId('prediction-card')
      expect(card).toHaveClass('slide-in-from-bottom')
    })

    it('animates confidence bar fill', async () => {
      render(<PredictionCard prediction={mockPromptPrediction} />)

      // TDD Red: Bar should animate to final width
      const confidenceBar = screen.getByTestId('confidence-bar')

      await waitFor(() => {
        expect(confidenceBar).toHaveStyle({ width: '95%' })
      })
    })

    it('animates feedback button click', async () => {
      const { user } = render(
        <PredictionCard prediction={mockPromptPrediction} />
      )

      // TDD Red: Button should have click animation
      const thumbsUpBtn = screen.getByRole('button', { name: /correcto/i })
      await user.click(thumbsUpBtn)

      expect(thumbsUpBtn).toHaveClass('animate-pulse')
    })
  })

  describe('Accessibility', () => {
    it('has proper ARIA role for card', () => {
      render(<PredictionCard prediction={mockPromptPrediction} />)

      // TDD Red: Should be an article or listitem
      const card = screen.getByRole('article')
      expect(card).toBeInTheDocument()
    })

    it('has descriptive ARIA label', () => {
      render(<PredictionCard prediction={mockPromptPrediction} />)

      // TDD Red: Should describe prediction type and confidence
      const card = screen.getByRole('article')
      expect(card).toHaveAttribute(
        'aria-label',
        expect.stringMatching(/prompt.*95%/i)
      )
    })

    it('announces feedback to screen readers', () => {
      render(<PredictionCard prediction={mockPromptPrediction} />)

      // TDD Red: Feedback buttons should have clear labels
      const thumbsUpBtn = screen.getByRole('button', { name: /correcto/i })
      expect(thumbsUpBtn).toHaveAccessibleName()
    })

    it('supports keyboard navigation', () => {
      render(<PredictionCard prediction={mockPromptPrediction} />)

      // TDD Red: Interactive elements should be keyboard accessible
      const thumbsUpBtn = screen.getByRole('button', { name: /correcto/i })
      const thumbsDownBtn = screen.getByRole('button', { name: /incorrecto/i })

      expect(thumbsUpBtn).toHaveAttribute('tabIndex')
      expect(thumbsDownBtn).toHaveAttribute('tabIndex')
    })

    it('has proper focus indicators', () => {
      render(<PredictionCard prediction={mockPromptPrediction} />)

      // TDD Red: Buttons should show focus ring
      const thumbsUpBtn = screen.getByRole('button', { name: /correcto/i })
      expect(thumbsUpBtn).toHaveClass('focus-visible:ring-2')
    })

    it('has sufficient color contrast for text', () => {
      render(<PredictionCard prediction={mockPromptPrediction} />)

      // TDD Red: Text should be readable
      const predictionText = screen.getByText(/npm test/i)
      expect(predictionText).toHaveClass('text-foreground')
    })
  })

  describe('Custom Props', () => {
    it('accepts and applies custom className', () => {
      render(
        <PredictionCard
          prediction={mockPromptPrediction}
          className="custom-class"
        />
      )

      // TDD Red: Should merge classes
      const card = screen.getByTestId('prediction-card')
      expect(card).toHaveClass('custom-class')
    })

    it('maintains base styles with custom className', () => {
      render(
        <PredictionCard
          prediction={mockPromptPrediction}
          className="custom-class"
        />
      )

      // TDD Red: Should keep default styling
      const card = screen.getByTestId('prediction-card')
      expect(card).toHaveClass('rounded-lg', 'custom-class')
    })

    it('accepts onClick callback', () => {
      const onClick = vi.fn()
      render(
        <PredictionCard prediction={mockPromptPrediction} onClick={onClick} />
      )

      // TDD Red: Should trigger callback when card clicked
      const card = screen.getByTestId('prediction-card')
      card.click()

      expect(onClick).toHaveBeenCalledWith(mockPromptPrediction)
    })
  })

  describe('Performance', () => {
    it('uses memo to prevent unnecessary re-renders', () => {
      const { rerender } = render(
        <PredictionCard prediction={mockPromptPrediction} />
      )

      // TDD Red: Should not re-render if props unchanged
      const firstRender = screen.getByTestId('prediction-card')

      rerender(<PredictionCard prediction={mockPromptPrediction} />)

      const secondRender = screen.getByTestId('prediction-card')
      expect(firstRender).toBe(secondRender)
    })

    it('only re-renders when prediction data changes', () => {
      const { rerender } = render(
        <PredictionCard prediction={mockPromptPrediction} />
      )

      // TDD Red: Should re-render when prediction changes
      const updatedPrediction: Prediction = {
        ...mockPromptPrediction,
        confidence: 85,
      }

      rerender(<PredictionCard prediction={updatedPrediction} />)

      expect(screen.getByText('85%')).toBeInTheDocument()
    })
  })

  describe('Edge Cases', () => {
    it('handles zero confidence gracefully', () => {
      const zeroPrediction: Prediction = {
        ...mockPromptPrediction,
        confidence: 0,
      }

      render(<PredictionCard prediction={zeroPrediction} />)

      // TDD Red: Should show 0% without errors
      expect(screen.getByText('0%')).toBeInTheDocument()
    })

    it('handles 100% confidence', () => {
      const perfectPrediction: Prediction = {
        ...mockPromptPrediction,
        confidence: 100,
      }

      render(<PredictionCard prediction={perfectPrediction} />)

      // TDD Red: Should show 100% with full bar
      const confidenceBar = screen.getByTestId('confidence-bar')
      expect(confidenceBar).toHaveStyle({ width: '100%' })
    })

    it('handles empty prediction text', () => {
      const emptyPrediction: Prediction = {
        ...mockPromptPrediction,
        text: '',
      }

      render(<PredictionCard prediction={emptyPrediction} />)

      // TDD Red: Should show placeholder or empty state
      expect(screen.getByText(/sin texto|no disponible/i)).toBeInTheDocument()
    })

    it('handles missing context gracefully', () => {
      const noContextPrediction: Prediction = {
        ...mockPromptPrediction,
        context: {
          folder: '',
          project: '',
          lastMessage: '',
        },
      }

      render(<PredictionCard prediction={noContextPrediction} />)

      // TDD Red: Should render without errors
      const card = screen.getByTestId('prediction-card')
      expect(card).toBeInTheDocument()
    })

    it('handles future timestamps without errors', () => {
      const futurePrediction: Prediction = {
        ...mockPromptPrediction,
        timestamp: new Date(Date.now() + 1000 * 60 * 60), // 1 hour ahead
      }

      render(<PredictionCard prediction={futurePrediction} />)

      // TDD Red: Should handle clock skew
      const card = screen.getByTestId('prediction-card')
      expect(card).toBeInTheDocument()
    })
  })
})
