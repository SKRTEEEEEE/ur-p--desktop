import { render, screen, waitFor } from '@/test/test-utils'
import { describe, it, expect, vi } from 'vitest'
import { PredictionPanel } from './PredictionPanel'
import type { Prediction } from '@/types/prediction'

describe('PredictionPanel - TDD Red: Central Predictions Panel', () => {
  const mockPredictions: Prediction[] = [
    {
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
    },
    {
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
    },
    {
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
    },
  ]

  describe('Basic Rendering', () => {
    it('renders the prediction panel', () => {
      render(<PredictionPanel predictions={mockPredictions} />)

      // TDD Red: Should render main container
      const panel = screen.getByTestId('prediction-panel')
      expect(panel).toBeInTheDocument()
    })

    it('displays panel title "¿Qué haría UR-P ahora?"', () => {
      render(<PredictionPanel predictions={mockPredictions} />)

      // TDD Red: Should show main question
      expect(screen.getByText(/¿Qué haría UR-P ahora\?/i)).toBeInTheDocument()
    })

    it('has proper heading level for title', () => {
      render(<PredictionPanel predictions={mockPredictions} />)

      // TDD Red: Should be h2 for section heading
      const heading = screen.getByRole('heading', {
        name: /¿Qué haría UR-P ahora\?/i,
      })
      expect(heading.tagName).toBe('H2')
    })

    it('has proper ARIA labeling', () => {
      render(<PredictionPanel predictions={mockPredictions} />)

      // TDD Red: Should have accessible region
      const panel = screen.getByRole('region', {
        name: /predicciones/i,
      })
      expect(panel).toBeInTheDocument()
    })
  })

  describe('Current Context Display', () => {
    it('displays current folder context', () => {
      render(<PredictionPanel predictions={mockPredictions} />)

      // TDD Red: Should show active folder
      expect(screen.getByText(/carpeta.*components/i)).toBeInTheDocument()
    })

    it('displays current project name', () => {
      render(<PredictionPanel predictions={mockPredictions} />)

      // TDD Red: Should show project name
      expect(screen.getByText(/proyecto.*ur-p-desktop/i)).toBeInTheDocument()
    })

    it('displays last message context', () => {
      render(<PredictionPanel predictions={mockPredictions} />)

      // TDD Red: Should show last user message
      expect(screen.getByText(/último mensaje/i)).toBeInTheDocument()
    })

    it('uses context from highest confidence prediction', () => {
      render(<PredictionPanel predictions={mockPredictions} />)

      // TDD Red: Should use context from 95% confidence prediction
      expect(screen.getByText(/SessionList\.tsx/i)).toBeInTheDocument()
    })

    it('truncates long folder paths elegantly', () => {
      const longPathPredictions: Prediction[] = [
        {
          ...mockPredictions[0],
          context: {
            ...mockPredictions[0].context,
            folder:
              '/home/user/very/long/path/to/project/src/components/layout',
          },
        },
      ]

      render(<PredictionPanel predictions={longPathPredictions} />)

      // TDD Red: Should show truncated path with ellipsis
      const folderText = screen.getByText(/carpeta/i).parentElement
      expect(folderText?.textContent).toMatch(/\.\.\./)
    })

    it('shows folder icon next to folder path', () => {
      render(<PredictionPanel predictions={mockPredictions} />)

      // TDD Red: Should have folder icon
      const folderIcon = screen.getByTestId('context-folder-icon')
      expect(folderIcon).toBeInTheDocument()
    })

    it('shows project icon next to project name', () => {
      render(<PredictionPanel predictions={mockPredictions} />)

      // TDD Red: Should have project icon
      const projectIcon = screen.getByTestId('context-project-icon')
      expect(projectIcon).toBeInTheDocument()
    })

    it('shows message icon next to last message', () => {
      render(<PredictionPanel predictions={mockPredictions} />)

      // TDD Red: Should have message icon
      const messageIcon = screen.getByTestId('context-message-icon')
      expect(messageIcon).toBeInTheDocument()
    })
  })

  describe('Predictions List Display', () => {
    it('displays all provided predictions', () => {
      render(<PredictionPanel predictions={mockPredictions} />)

      // TDD Red: Should render all prediction cards
      const cards = screen.getAllByTestId('prediction-card')
      expect(cards).toHaveLength(3)
    })

    it('sorts predictions by confidence descending', () => {
      render(<PredictionPanel predictions={mockPredictions} />)

      // TDD Red: Highest confidence should be first
      const cards = screen.getAllByTestId('prediction-card')

      expect(cards[0]).toHaveTextContent('95%')
      expect(cards[1]).toHaveTextContent('78%')
      expect(cards[2]).toHaveTextContent('65%')
    })

    it('highlights top prediction prominently', () => {
      render(<PredictionPanel predictions={mockPredictions} />)

      // TDD Red: First card should have distinct styling
      const topCard = screen.getAllByTestId('prediction-card')[0]

      expect(topCard).toHaveClass('ring-2', 'ring-primary')
    })

    it('renders predictions within scrollable area', () => {
      render(<PredictionPanel predictions={mockPredictions} />)

      // TDD Red: Should be in ScrollArea component
      const scrollArea = screen.getByTestId('predictions-scroll-area')
      expect(scrollArea).toBeInTheDocument()
    })

    it('applies proper spacing between prediction cards', () => {
      render(<PredictionPanel predictions={mockPredictions} />)

      // TDD Red: Should have gap classes
      const container = screen.getByTestId('predictions-list')
      expect(container).toHaveClass('space-y-3')
    })

    it('displays prediction count', () => {
      render(<PredictionPanel predictions={mockPredictions} />)

      // TDD Red: Should show "3 predicciones"
      expect(screen.getByText(/3 predicciones/i)).toBeInTheDocument()
    })
  })

  describe('Empty State', () => {
    it('shows empty state when no predictions available', () => {
      render(<PredictionPanel predictions={[]} />)

      // TDD Red: Should show empty message
      expect(
        screen.getByText(/no hay predicciones disponibles/i)
      ).toBeInTheDocument()
    })

    it('shows appropriate icon for empty state', () => {
      render(<PredictionPanel predictions={[]} />)

      // TDD Red: Should show lightbulb or similar icon
      const emptyIcon = screen.getByTestId('empty-predictions-icon')
      expect(emptyIcon).toBeInTheDocument()
    })

    it('does not show context section when no predictions', () => {
      render(<PredictionPanel predictions={[]} />)

      // TDD Red: Context should be hidden
      const context = screen.queryByText(/carpeta/i)
      expect(context).not.toBeInTheDocument()
    })

    it('shows helpful message in empty state', () => {
      render(<PredictionPanel predictions={[]} />)

      // TDD Red: Should guide user
      expect(
        screen.getByText(/continúa trabajando para obtener predicciones/i)
      ).toBeInTheDocument()
    })
  })

  describe('Loading State', () => {
    it('shows loading skeletons when isLoading is true', () => {
      render(<PredictionPanel predictions={[]} isLoading={true} />)

      // TDD Red: Should show skeleton loaders
      const skeletons = screen.getAllByTestId('prediction-skeleton')
      expect(skeletons.length).toBeGreaterThanOrEqual(3)
    })

    it('does not show predictions while loading', () => {
      render(<PredictionPanel predictions={mockPredictions} isLoading={true} />)

      // TDD Red: Cards should be hidden during loading
      const cards = screen.queryAllByTestId('prediction-card')
      expect(cards).toHaveLength(0)
    })

    it('shows loading indicator with accessible label', () => {
      render(<PredictionPanel predictions={[]} isLoading={true} />)

      // TDD Red: Should announce loading state
      const loadingRegion = screen.getByRole('status')
      expect(loadingRegion).toHaveAttribute('aria-label', /cargando/i)
    })
  })

  describe('Error State', () => {
    it('shows error message when error prop provided', () => {
      render(
        <PredictionPanel
          predictions={[]}
          error="No se pudieron cargar las predicciones"
        />
      )

      // TDD Red: Should display error message
      expect(
        screen.getByText(/no se pudieron cargar las predicciones/i)
      ).toBeInTheDocument()
    })

    it('shows error icon with error message', () => {
      render(<PredictionPanel predictions={[]} error="Error loading" />)

      // TDD Red: Should have alert icon
      const errorIcon = screen.getByTestId('error-icon')
      expect(errorIcon).toBeInTheDocument()
    })

    it('shows retry button on error', () => {
      render(<PredictionPanel predictions={[]} error="Error loading" />)

      // TDD Red: Should allow retry
      const retryButton = screen.getByRole('button', { name: /reintentar/i })
      expect(retryButton).toBeInTheDocument()
    })

    it('calls onRetry callback when retry button clicked', () => {
      const onRetry = vi.fn()
      render(
        <PredictionPanel predictions={[]} error="Error" onRetry={onRetry} />
      )

      // TDD Red: Should trigger retry callback
      const retryButton = screen.getByRole('button', { name: /reintentar/i })
      retryButton.click()

      expect(onRetry).toHaveBeenCalledOnce()
    })

    it('applies error styling to panel', () => {
      render(<PredictionPanel predictions={[]} error="Error" />)

      // TDD Red: Should have error border/background
      const errorRegion = screen.getByRole('alert')
      expect(errorRegion).toHaveClass('border-destructive')
    })
  })

  describe('Collapsible Low Confidence Predictions', () => {
    it('collapses predictions with confidence < 30%', () => {
      const predictionsWithLow: Prediction[] = [
        ...mockPredictions,
        {
          id: 'pred-low',
          type: 'prompt',
          text: 'Baja confianza',
          confidence: 25,
          context: mockPredictions[0].context,
          timestamp: new Date(),
        },
      ]

      render(<PredictionPanel predictions={predictionsWithLow} />)

      // TDD Red: Low confidence should be collapsed initially
      const lowConfCard = screen
        .getByText(/baja confianza/i)
        .closest('[data-testid="prediction-card"]')
      expect(lowConfCard).toHaveAttribute('aria-expanded', 'false')
    })

    it('shows expand button for collapsed predictions', () => {
      const predictionsWithLow: Prediction[] = [
        {
          id: 'pred-low',
          type: 'prompt',
          text: 'Baja confianza',
          confidence: 25,
          context: mockPredictions[0].context,
          timestamp: new Date(),
        },
      ]

      render(<PredictionPanel predictions={predictionsWithLow} />)

      // TDD Red: Should show expand affordance
      expect(
        screen.getByText(/mostrar predicciones de baja confianza/i)
      ).toBeInTheDocument()
    })

    it('expands collapsed predictions when clicked', async () => {
      const predictionsWithLow: Prediction[] = [
        {
          id: 'pred-low',
          type: 'prompt',
          text: 'Baja confianza',
          confidence: 25,
          context: mockPredictions[0].context,
          timestamp: new Date(),
        },
      ]

      const { user } = render(
        <PredictionPanel predictions={predictionsWithLow} />
      )

      // TDD Red: Should expand when clicked
      const expandButton = screen.getByRole('button', {
        name: /mostrar predicciones de baja confianza/i,
      })
      await user.click(expandButton)

      const lowConfCard = screen
        .getByText(/baja confianza/i)
        .closest('[data-testid="prediction-card"]')
      expect(lowConfCard).toHaveAttribute('aria-expanded', 'true')
    })

    it('shows count of collapsed predictions', () => {
      const predictionsWithLow: Prediction[] = [
        ...mockPredictions,
        {
          id: 'pred-low-1',
          type: 'prompt',
          text: 'Low 1',
          confidence: 20,
          context: mockPredictions[0].context,
          timestamp: new Date(),
        },
        {
          id: 'pred-low-2',
          type: 'prompt',
          text: 'Low 2',
          confidence: 15,
          context: mockPredictions[0].context,
          timestamp: new Date(),
        },
      ]

      render(<PredictionPanel predictions={predictionsWithLow} />)

      // TDD Red: Should show "2 more predictions"
      expect(screen.getByText(/2.*predicciones más/i)).toBeInTheDocument()
    })
  })

  describe('Animations', () => {
    it('applies fade-in animation to new predictions', async () => {
      const { rerender } = render(<PredictionPanel predictions={[]} />)

      // TDD Red: New predictions should fade in
      rerender(<PredictionPanel predictions={mockPredictions} />)

      await waitFor(() => {
        const cards = screen.getAllByTestId('prediction-card')
        cards.forEach(card => {
          expect(card).toHaveClass('animate-in', 'fade-in')
        })
      })
    })

    it('applies staggered animation to prediction list', () => {
      render(<PredictionPanel predictions={mockPredictions} />)

      // TDD Red: Cards should have staggered delays
      const cards = screen.getAllByTestId('prediction-card')

      cards.forEach((card, index) => {
        expect(card).toHaveStyle({
          animationDelay: `${index * 100}ms`,
        })
      })
    })

    it('applies smooth transition when sorting changes', async () => {
      const { rerender } = render(
        <PredictionPanel predictions={mockPredictions} />
      )

      // TDD Red: Should transition smoothly on re-sort
      const reorderedPredictions = [...mockPredictions].reverse()
      rerender(<PredictionPanel predictions={reorderedPredictions} />)

      const container = screen.getByTestId('predictions-list')
      expect(container).toHaveClass('transition-all')
    })
  })

  describe('Responsive Layout', () => {
    it('applies proper padding for desktop', () => {
      render(<PredictionPanel predictions={mockPredictions} />)

      // TDD Red: Should have desktop padding
      const panel = screen.getByTestId('prediction-panel')
      expect(panel).toHaveClass('p-6')
    })

    it('stacks context items vertically on mobile', () => {
      // TDD Red: Should use flex-col on small screens
      render(<PredictionPanel predictions={mockPredictions} />)

      const contextContainer = screen.getByTestId('context-container')
      expect(contextContainer).toHaveClass('flex-col', 'md:flex-row')
    })

    it('adjusts prediction card width for small screens', () => {
      render(<PredictionPanel predictions={mockPredictions} />)

      // TDD Red: Should be full width on mobile
      const cards = screen.getAllByTestId('prediction-card')
      cards.forEach(card => {
        expect(card).toHaveClass('w-full')
      })
    })
  })

  describe('Accessibility', () => {
    it('has proper heading hierarchy', () => {
      render(<PredictionPanel predictions={mockPredictions} />)

      // TDD Red: Should have logical heading levels
      const mainHeading = screen.getByRole('heading', { level: 2 })
      expect(mainHeading).toHaveTextContent(/¿Qué haría UR-P ahora\?/i)
    })

    it('announces prediction count to screen readers', () => {
      render(<PredictionPanel predictions={mockPredictions} />)

      // TDD Red: Should have live region for count
      const countElement = screen.getByText(/3 predicciones/i)
      expect(countElement).toHaveAttribute('role', 'status')
    })

    it('provides keyboard navigation for predictions', () => {
      render(<PredictionPanel predictions={mockPredictions} />)

      // TDD Red: Predictions should be keyboard accessible
      const cards = screen.getAllByTestId('prediction-card')
      cards.forEach(card => {
        expect(card).toHaveAttribute('tabIndex')
      })
    })

    it('has skip link to jump to predictions', () => {
      render(<PredictionPanel predictions={mockPredictions} />)

      // TDD Red: Should allow skipping context
      const skipLink = screen.getByText(/ir a predicciones/i)
      expect(skipLink).toBeInTheDocument()
    })

    it('announces loading state changes', () => {
      const { rerender } = render(
        <PredictionPanel predictions={[]} isLoading={true} />
      )

      // TDD Red: Should announce when loading completes
      rerender(
        <PredictionPanel predictions={mockPredictions} isLoading={false} />
      )

      const statusRegion = screen.getByRole('status')
      expect(statusRegion).toBeInTheDocument()
    })
  })

  describe('Performance', () => {
    it('uses memo to prevent unnecessary re-renders', () => {
      const { rerender } = render(
        <PredictionPanel predictions={mockPredictions} />
      )

      // TDD Red: Should not re-render if props unchanged
      const firstRender = screen.getByTestId('prediction-panel')

      rerender(<PredictionPanel predictions={mockPredictions} />)

      const secondRender = screen.getByTestId('prediction-panel')
      expect(firstRender).toBe(secondRender)
    })

    it('virtualizes long lists of predictions', () => {
      const manyPredictions = Array.from({ length: 50 }, (_, i) => ({
        ...mockPredictions[0],
        id: `pred-${i}`,
      }))

      render(<PredictionPanel predictions={manyPredictions} />)

      // TDD Red: Should not render all 50 cards immediately
      const cards = screen.getAllByTestId('prediction-card')
      expect(cards.length).toBeLessThan(50)
    })
  })

  describe('Custom Styling', () => {
    it('accepts and applies custom className', () => {
      render(
        <PredictionPanel
          predictions={mockPredictions}
          className="custom-class"
        />
      )

      // TDD Red: Should merge classes
      const panel = screen.getByTestId('prediction-panel')
      expect(panel).toHaveClass('custom-class')
    })

    it('maintains base styles with custom className', () => {
      render(
        <PredictionPanel
          predictions={mockPredictions}
          className="custom-class"
        />
      )

      // TDD Red: Should keep default styling
      const panel = screen.getByTestId('prediction-panel')
      expect(panel).toHaveClass('rounded-lg', 'custom-class')
    })
  })
})
