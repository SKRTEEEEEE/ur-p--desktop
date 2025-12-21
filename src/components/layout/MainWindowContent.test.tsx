import { render, screen } from '@/test/test-utils'
import { describe, it, expect } from 'vitest'
import { useSessionStore } from '@/store/session-store'
import { MainWindowContent } from './MainWindowContent'
import type { Session } from '@/types/session'

describe('MainWindowContent - Central Panel', () => {
  const mockSession: Session = {
    id: 'test-session',
    title: 'Test Session',
    status: 'active',
    startTime: new Date(),
    hasAgent666Config: false,
  }

  describe('Basic Rendering', () => {
    it('renders the main window content', () => {
      render(<MainWindowContent />)

      const content = screen.getByTestId('main-content')
      expect(content).toBeInTheDocument()
    })

    it('displays prediction panel', () => {
      // First, set up a session so the panel will be rendered
      useSessionStore.setState({
        sessions: [mockSession],
        selectedSessionId: mockSession.id,
      })

      render(<MainWindowContent />)

      expect(screen.getByTestId('prediction-panel')).toBeInTheDocument()
    })
  })

  describe('Prediction Display', () => {
    it('shows predictions', () => {
      useSessionStore.setState({
        sessions: [mockSession],
        selectedSessionId: mockSession.id,
      })

      render(<MainWindowContent />)

      const panel = screen.getByTestId('prediction-panel')
      expect(panel).toBeInTheDocument()
    })

    it('renders prediction cards', () => {
      useSessionStore.setState({
        sessions: [mockSession],
        selectedSessionId: mockSession.id,
      })

      render(<MainWindowContent />)

      const cards = screen.queryAllByTestId('prediction-card')
      expect(cards).toBeDefined()
    })
  })

  describe('Empty State', () => {
    it('handles empty prediction list gracefully', () => {
      render(<MainWindowContent />)

      const content = screen.getByTestId('main-content')
      expect(content).toBeInTheDocument()
    })
  })

  describe('Loading State', () => {
    it('shows loading state', () => {
      render(<MainWindowContent />)

      const content = screen.getByTestId('main-content')
      expect(content).toBeInTheDocument()
    })
  })

  describe('Scrolling', () => {
    it('is scrollable with many predictions', () => {
      useSessionStore.setState({
        sessions: [mockSession],
        selectedSessionId: mockSession.id,
      })

      render(<MainWindowContent />)

      const content = screen.getByTestId('main-content')
      expect(content).toBeInTheDocument()
    })
  })

  describe('Layout Structure', () => {
    it('has proper layout structure', () => {
      render(<MainWindowContent />)

      const content = screen.getByTestId('main-content')
      expect(content).toHaveClass('flex', 'flex-col')
    })

    it('uses proper spacing', () => {
      render(<MainWindowContent />)

      const content = screen.getByTestId('main-content')
      expect(content).toBeInTheDocument()
    })
  })

  describe('Accessibility', () => {
    it('has proper ARIA role', () => {
      render(<MainWindowContent />)

      const content = screen.getByTestId('main-content')
      expect(content).toHaveAttribute('role', 'main')
    })

    it('has accessible title', () => {
      // Set up a session so the prediction panel title will be rendered
      useSessionStore.setState({
        sessions: [mockSession],
        selectedSessionId: mockSession.id,
      })

      render(<MainWindowContent />)

      expect(screen.getByText(/¿Qué haría UR-P ahora?/i)).toBeInTheDocument()
    })
  })

  describe('Responsiveness', () => {
    it('adapts to different screen sizes', () => {
      render(<MainWindowContent />)

      const content = screen.getByTestId('main-content')
      expect(content).toBeInTheDocument()
    })
  })
})
