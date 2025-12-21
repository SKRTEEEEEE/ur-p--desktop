import { render, screen } from '@/test/test-utils'
import { describe, it, expect, beforeEach } from 'vitest'
import { MainWindowContent } from './MainWindowContent'
import { useUIStore } from '@/store/ui-store'

describe('MainWindowContent - TDD Red: Panel Central (Predicciones / Qué haría UR-P)', () => {
  beforeEach(() => {
    useUIStore.setState({
      lastQuickPaneEntry: null,
    })
  })

  describe('Basic Structure', () => {
    it('renders as main content container', () => {
      render(<MainWindowContent />)

      // TDD Red: Should render main content area
      const content = screen.getByTestId('main-content')
      expect(content).toBeInTheDocument()
    })

    it('has proper styling for full height layout', () => {
      render(<MainWindowContent />)

      // TDD Red: Should take full height and use flex layout
      const content = screen.getByTestId('main-content')
      expect(content).toHaveClass('h-full')
      expect(content).toHaveClass('flex-col')
      expect(content).toHaveClass('bg-background')
    })

    it('renders main role for accessibility', () => {
      render(<MainWindowContent />)

      // TDD Red: Should be marked as main content region
      const main = screen.getByRole('main')
      expect(main).toBeInTheDocument()
    })
  })

  describe('Predictions Section', () => {
    it('displays "Predicciones" header section', () => {
      render(<MainWindowContent />)

      // TDD Red: Should show predictions header
      expect(
        screen.getByRole('heading', { name: /predicciones/i })
      ).toBeInTheDocument()
    })

    it('shows mock prediction cards', () => {
      render(<MainWindowContent />)

      // TDD Red: Should display at least 3 prediction cards
      const predictionCards = screen.getAllByTestId('prediction-card')
      expect(predictionCards.length).toBeGreaterThanOrEqual(3)
    })

    it('displays prediction confidence score', () => {
      render(<MainWindowContent />)

      // TDD Red: Each prediction should show confidence percentage
      expect(screen.getByText(/85%|90%|95%/)).toBeInTheDocument()
    })

    it('shows prediction type indicator', () => {
      render(<MainWindowContent />)

      // TDD Red: Predictions should be categorized
      expect(
        screen.getByText(/comando|configuración|workflow/i)
      ).toBeInTheDocument()
    })

    it('displays predicted command or action', () => {
      render(<MainWindowContent />)

      // TDD Red: Should show what UR-P would do
      expect(
        screen.getByText(/npm install|git commit|tauri build/i)
      ).toBeInTheDocument()
    })

    it('shows reasoning or explanation for prediction', () => {
      render(<MainWindowContent />)

      // TDD Red: Should explain why this prediction was made
      const reasoningText = screen.getByTestId('prediction-reasoning')
      expect(reasoningText).toBeInTheDocument()
      expect(reasoningText.textContent).toMatch(/.{20,}/) // At least 20 chars
    })
  })

  describe('"Qué haría UR-P" Section', () => {
    it('displays "Qué haría UR-P" header section', () => {
      render(<MainWindowContent />)

      // TDD Red: Should show "What would UR-P do" section
      expect(
        screen.getByRole('heading', { name: /qué haría ur-p/i })
      ).toBeInTheDocument()
    })

    it('shows current context summary', () => {
      render(<MainWindowContent />)

      // TDD Red: Should display current working context
      expect(screen.getByTestId('context-summary')).toBeInTheDocument()
      expect(
        screen.getByText(/proyecto:|branch:|archivos modificados:/i)
      ).toBeInTheDocument()
    })

    it('displays suggested next actions', () => {
      render(<MainWindowContent />)

      // TDD Red: Should show actionable suggestions
      const suggestions = screen.getAllByTestId('suggested-action')
      expect(suggestions.length).toBeGreaterThanOrEqual(2)
    })

    it('shows action priority indicators', () => {
      render(<MainWindowContent />)

      // TDD Red: Actions should be prioritized
      expect(
        screen.getByText(/alta|media|baja|high|medium|low/i)
      ).toBeInTheDocument()
    })

    it('includes "Execute" button for each suggestion', () => {
      render(<MainWindowContent />)

      // TDD Red: Each suggestion should be executable
      const executeButtons = screen.getAllByRole('button', {
        name: /ejecutar|execute/i,
      })
      expect(executeButtons.length).toBeGreaterThan(0)
    })

    it('includes "Copy" button for each suggestion', () => {
      render(<MainWindowContent />)

      // TDD Red: Should allow copying commands
      const copyButtons = screen.getAllByRole('button', {
        name: /copiar|copy/i,
      })
      expect(copyButtons.length).toBeGreaterThan(0)
    })
  })

  describe('Learning Insights Section', () => {
    it('displays learning insights from observed patterns', () => {
      render(<MainWindowContent />)

      // TDD Red: Should show what UR-P learned
      expect(
        screen.getByRole('heading', { name: /insights|aprendizajes/i })
      ).toBeInTheDocument()
    })

    it('shows pattern frequency statistics', () => {
      render(<MainWindowContent />)

      // TDD Red: Should display usage patterns
      expect(
        screen.getByText(/usado \d+ veces|used \d+ times/i)
      ).toBeInTheDocument()
    })

    it('displays trend indicators (increasing/decreasing usage)', () => {
      render(<MainWindowContent />)

      // TDD Red: Should show trend arrows
      const trendIndicator = screen.getByTestId('trend-indicator')
      expect(trendIndicator).toBeInTheDocument()
      expect(trendIndicator).toHaveClass('text-green-500') // Or red for decreasing
    })
  })

  describe('Quick Pane Integration', () => {
    it('displays last quick pane entry when available', () => {
      useUIStore.setState({
        lastQuickPaneEntry: 'npm run test',
      })

      render(<MainWindowContent />)

      // TDD Red: Should show last quick pane command
      expect(
        screen.getByText(/last entry:|última entrada:/i)
      ).toBeInTheDocument()
      expect(screen.getByText('npm run test')).toBeInTheDocument()
    })

    it('shows default welcome message when no quick pane entry', () => {
      render(<MainWindowContent />)

      // TDD Red: Should show welcome when no activity
      expect(screen.getByText(/hello world|bienvenido/i)).toBeInTheDocument()
    })

    it('highlights quick pane entry section', () => {
      useUIStore.setState({
        lastQuickPaneEntry: 'npm install',
      })

      render(<MainWindowContent />)

      // TDD Red: Quick pane section should be visually distinct
      const quickPaneSection = screen.getByTestId('quick-pane-display')
      expect(quickPaneSection).toHaveClass('bg-accent/50')
    })
  })

  describe('Mock Data Display', () => {
    it('shows realistic mock data for predictions', () => {
      render(<MainWindowContent />)

      // TDD Red: Mock data should look realistic
      const predictions = screen.getAllByTestId('prediction-card')
      predictions.forEach(prediction => {
        expect(prediction.textContent).toMatch(/.{50,}/) // Substantial content
      })
    })

    it('displays timestamp for last prediction', () => {
      render(<MainWindowContent />)

      // TDD Red: Should show when last prediction was made
      expect(screen.getByText(/hace \d+ (min|seg|hora)/i)).toBeInTheDocument()
    })

    it('shows mock user session info', () => {
      render(<MainWindowContent />)

      // TDD Red: Should display current session context
      expect(screen.getByTestId('session-info')).toBeInTheDocument()
      expect(
        screen.getByText(/sesión activa|active session/i)
      ).toBeInTheDocument()
    })
  })

  describe('Interactive Elements', () => {
    it('allows expanding prediction cards for details', () => {
      render(<MainWindowContent />)

      // TDD Red: Predictions should be expandable
      const firstPrediction = screen.getAllByTestId('prediction-card')[0]
      expect(firstPrediction).toHaveAttribute('aria-expanded')
    })

    it('highlights hovered prediction cards', () => {
      render(<MainWindowContent />)

      // TDD Red: Should have hover state
      const firstPrediction = screen.getAllByTestId('prediction-card')[0]
      expect(firstPrediction).toHaveClass('hover:bg-accent/10')
    })

    it('shows tooltip on confidence score hover', () => {
      render(<MainWindowContent />)

      // TDD Red: Confidence scores should have explanatory tooltips
      const confidenceScore = screen.getAllByTestId('confidence-score')[0]
      expect(confidenceScore).toHaveAttribute('data-tooltip')
    })
  })

  describe('Empty States', () => {
    it('shows empty state when no predictions available', () => {
      render(<MainWindowContent predictions={[]} />)

      // TDD Red: Should handle no predictions gracefully
      expect(
        screen.getByText(/no hay predicciones|no predictions/i)
      ).toBeInTheDocument()
    })

    it('shows loading state while fetching predictions', () => {
      render(<MainWindowContent isLoading />)

      // TDD Red: Should show loading skeleton
      const loadingSkeletons = screen.getAllByTestId('prediction-skeleton')
      expect(loadingSkeletons.length).toBeGreaterThan(0)
    })

    it('shows error state when prediction fails', () => {
      render(<MainWindowContent error="Failed to load predictions" />)

      // TDD Red: Should show error message
      expect(screen.getByText(/error|failed/i)).toBeInTheDocument()
      expect(
        screen.getByRole('button', { name: /reintentar|retry/i })
      ).toBeInTheDocument()
    })
  })

  describe('Custom Content', () => {
    it('renders custom children when provided', () => {
      render(
        <MainWindowContent>
          <div data-testid="custom-main-content">Custom Centro de Control</div>
        </MainWindowContent>
      )

      // TDD Red: Should accept and render children
      expect(screen.getByTestId('custom-main-content')).toBeInTheDocument()
    })

    it('applies custom className when provided', () => {
      render(<MainWindowContent className="custom-content-class" />)

      // TDD Red: Should merge custom classes
      const content = screen.getByTestId('main-content')
      expect(content).toHaveClass('custom-content-class')
      expect(content).toHaveClass('bg-background') // Still has base classes
    })
  })

  describe('Responsive Layout', () => {
    it('stacks sections vertically in narrow views', () => {
      render(<MainWindowContent />)

      // TDD Red: Should use flex-col for vertical stacking
      const content = screen.getByTestId('main-content')
      expect(content).toHaveClass('flex-col')
    })

    it('maintains readable content width', () => {
      render(<MainWindowContent />)

      // TDD Red: Content should have max-width constraint
      const contentArea = screen.getByTestId('content-wrapper')
      expect(contentArea).toHaveClass('max-w-7xl')
    })

    it('centers content horizontally', () => {
      render(<MainWindowContent />)

      // TDD Red: Should be centered
      const contentArea = screen.getByTestId('content-wrapper')
      expect(contentArea).toHaveClass('mx-auto')
    })
  })

  describe('Accessibility', () => {
    it('has proper heading hierarchy', () => {
      render(<MainWindowContent />)

      // TDD Red: Should use h1, h2, h3 appropriately
      const h1 = screen.queryByRole('heading', { level: 1 })
      const h2s = screen.getAllByRole('heading', { level: 2 })

      expect(h1 || h2s.length > 0).toBeTruthy()
    })

    it('provides ARIA labels for sections', () => {
      render(<MainWindowContent />)

      // TDD Red: Sections should be labeled
      const predictionsRegion = screen.getByRole('region', {
        name: /predicciones/i,
      })
      expect(predictionsRegion).toBeInTheDocument()
    })

    it('announces prediction updates to screen readers', () => {
      render(<MainWindowContent />)

      // TDD Red: Should have live region for updates
      const liveRegion = screen.getByRole('status')
      expect(liveRegion).toHaveAttribute('aria-live', 'polite')
    })

    it('supports keyboard navigation for actions', () => {
      render(<MainWindowContent />)

      // TDD Red: All interactive elements should be keyboard accessible
      const interactiveElements = screen.getAllByRole('button')
      interactiveElements.forEach(element => {
        expect(element).toHaveAttribute('tabIndex')
      })
    })
  })
})
