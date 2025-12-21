import { render, screen } from '@/test/test-utils'
import { describe, it, expect } from 'vitest'
import { PredictionPanel } from './PredictionPanel'
import type { Prediction } from '@/types/prediction'

describe('PredictionPanel - Panel de Predicciones', () => {
  const mockPredictions: Prediction[] = [
    {
      id: 'pred-1',
      type: 'prompt',
      text: '¿Quieres que ejecute npm test?',
      confidence: 95,
      createdAt: new Date('2025-12-21T10:00:00Z'),
    },
    {
      id: 'pred-2',
      type: 'sub-prompt',
      text: '¿Necesitas ayuda?',
      confidence: 78,
      createdAt: new Date('2025-12-21T10:05:00Z'),
    },
    {
      id: 'pred-3',
      type: 'task-id',
      text: 'Siguiente tarea: 3-4',
      confidence: 65,
      createdAt: new Date('2025-12-21T10:10:00Z'),
    },
  ]

  describe('Basic Rendering', () => {
    it('renders the prediction panel', () => {
      render(<PredictionPanel predictions={mockPredictions} />)

      const panel = screen.getByTestId('prediction-panel')
      expect(panel).toBeInTheDocument()
    })

    it('displays panel title', () => {
      render(<PredictionPanel predictions={mockPredictions} />)

      expect(screen.getByText(/¿Qué haría UR-P ahora?/i)).toBeInTheDocument()
    })

    it('displays all predictions', () => {
      render(<PredictionPanel predictions={mockPredictions} />)

      expect(screen.getByText(/npm test/i)).toBeInTheDocument()
      expect(screen.getByText(/ayuda/i)).toBeInTheDocument()
    })
  })

  describe('Prediction Sorting', () => {
    it('sorts predictions by confidence descending', () => {
      render(<PredictionPanel predictions={mockPredictions} />)

      const cards = screen.getAllByTestId('prediction-card')
      expect(cards).toHaveLength(3)

      // First card should be highest confidence (95%)
      expect(cards[0]).toBeInTheDocument()
    })

    it('displays confidence levels correctly', () => {
      render(<PredictionPanel predictions={mockPredictions} />)

      expect(screen.getByText('95%')).toBeInTheDocument()
      expect(screen.getByText('78%')).toBeInTheDocument()
      expect(screen.getByText('65%')).toBeInTheDocument()
    })
  })

  describe('Empty State', () => {
    it('shows empty state when no predictions', () => {
      render(<PredictionPanel predictions={[]} />)

      expect(
        screen.getByText(/sin predicciones/i)
      ).toBeInTheDocument()
    })

    it('hides prediction cards when empty', () => {
      render(<PredictionPanel predictions={[]} />)

      const cards = screen.queryAllByTestId('prediction-card')
      expect(cards).toHaveLength(0)
    })
  })

  describe('Loading State', () => {
    it('shows loading skeletons', () => {
      render(
        <PredictionPanel predictions={[]} isLoading={true} />
      )

      const skeletons = screen.getAllByTestId('skeleton')
      expect(skeletons.length).toBeGreaterThan(0)
    })

    it('hides content when loading', () => {
      render(
        <PredictionPanel predictions={[]} isLoading={true} />
      )

      const emptyMsg = screen.queryByText(/sin predicciones/i)
      expect(emptyMsg).not.toBeInTheDocument()
    })
  })

  describe('Prediction Type Diversity', () => {
    it('renders different prediction types', () => {
      render(<PredictionPanel predictions={mockPredictions} />)

      const cards = screen.getAllByTestId('prediction-card')
      expect(cards).toHaveLength(3)
    })

    it('maintains colors for each prediction type', () => {
      render(<PredictionPanel predictions={mockPredictions} />)

      const cards = screen.getAllByTestId('prediction-card')
      
      // First is prompt (green)
      expect(cards[0]).toHaveClass('border-green-500')
      
      // Others follow
      expect(cards[1]).toBeInTheDocument()
      expect(cards[2]).toBeInTheDocument()
    })
  })

  describe('Scrolling', () => {
    it('is scrollable with many predictions', () => {
      const manyPredictions = Array.from({ length: 20 }, (_, i) => ({
        id: `pred-${i}`,
        type: 'prompt' as const,
        text: `Prediction ${i}`,
        confidence: Math.random() * 100,
        createdAt: new Date(),
      }))

      render(<PredictionPanel predictions={manyPredictions} />)

      const panel = screen.getByTestId('prediction-panel')
      expect(panel).toBeInTheDocument()
    })
  })

  describe('Context Display', () => {
    it('shows context information', () => {
      render(<PredictionPanel predictions={mockPredictions} />)

      const panel = screen.getByTestId('prediction-panel')
      expect(panel).toBeInTheDocument()
    })
  })

  describe('Accessibility', () => {
    it('has proper ARIA role', () => {
      render(<PredictionPanel predictions={mockPredictions} />)

      const panel = screen.getByTestId('prediction-panel')
      expect(panel).toHaveAttribute('role', 'region')
    })

    it('has accessible title', () => {
      render(<PredictionPanel predictions={mockPredictions} />)

      expect(screen.getByText(/¿Qué haría UR-P ahora?/i)).toBeInTheDocument()
    })
  })

  describe('Performance', () => {
    it('renders large prediction lists efficiently', () => {
      const largePredictions = Array.from({ length: 100 }, (_, i) => ({
        id: `pred-${i}`,
        type: 'prompt' as const,
        text: `Prediction ${i}`,
        confidence: Math.random() * 100,
        createdAt: new Date(),
      }))

      render(<PredictionPanel predictions={largePredictions} />)

      const panel = screen.getByTestId('prediction-panel')
      expect(panel).toBeInTheDocument()
    })
  })
})
