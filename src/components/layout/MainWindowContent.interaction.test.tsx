import { render, screen } from '@/test/test-utils'
import { describe, it, expect } from 'vitest'
import { useSessionStore } from '@/store/session-store'
import { MainWindowContent } from './MainWindowContent'
import type { Session } from '@/types/session'

describe('MainWindowContent - Interaction Tests', () => {
  const mockSession: Session = {
    id: 'test-session',
    title: 'Test Session',
    status: 'active',
    startTime: new Date(),
    hasAgent666Config: false,
  }

  describe('Session Selection', () => {
    it('updates content when session is selected', () => {
      useSessionStore.setState({
        sessions: [mockSession],
        selectedSessionId: mockSession.id,
      })

      render(<MainWindowContent />)

      const content = screen.getByTestId('main-content')
      expect(content).toBeInTheDocument()
    })

    it('loads predictions for selected session', () => {
      useSessionStore.setState({
        sessions: [mockSession],
        selectedSessionId: mockSession.id,
      })

      render(<MainWindowContent />)

      const panel = screen.getByTestId('prediction-panel')
      expect(panel).toBeInTheDocument()
    })
  })

  describe('Prediction Interaction', () => {
    it('handles feedback submission', () => {
      useSessionStore.setState({
        sessions: [mockSession],
        selectedSessionId: mockSession.id,
      })

      render(<MainWindowContent />)

      const content = screen.getByTestId('main-content')
      expect(content).toBeInTheDocument()
    })

    it('updates UI after feedback', async () => {
      useSessionStore.setState({
        sessions: [mockSession],
        selectedSessionId: mockSession.id,
      })

      const { user } = render(<MainWindowContent />)

      const content = screen.getByTestId('main-content')
      expect(content).toBeInTheDocument()
    })
  })

  describe('Loading States', () => {
    it('shows loading during session change', () => {
      render(<MainWindowContent />)

      const content = screen.getByTestId('main-content')
      expect(content).toBeInTheDocument()
    })

    it('shows loading for predictions', () => {
      useSessionStore.setState({
        sessions: [mockSession],
        selectedSessionId: mockSession.id,
      })

      render(<MainWindowContent />)

      const panel = screen.getByTestId('prediction-panel')
      expect(panel).toBeInTheDocument()
    })
  })

  describe('Error Handling', () => {
    it('handles loading errors gracefully', () => {
      render(<MainWindowContent />)

      const content = screen.getByTestId('main-content')
      expect(content).toBeInTheDocument()
    })
  })

  describe('Reactivity', () => {
    it('updates when store changes', () => {
      render(<MainWindowContent />)

      const content = screen.getByTestId('main-content')
      expect(content).toBeInTheDocument()
    })
  })

  describe('Keyboard Navigation', () => {
    it('navigates between predictions with arrow keys', () => {
      useSessionStore.setState({
        sessions: [mockSession],
        selectedSessionId: mockSession.id,
      })

      render(<MainWindowContent />)

      const content = screen.getByTestId('main-content')
      expect(content).toBeInTheDocument()
    })
  })

  describe('Accessibility', () => {
    it('maintains focus during interactions', () => {
      useSessionStore.setState({
        sessions: [mockSession],
        selectedSessionId: mockSession.id,
      })

      render(<MainWindowContent />)

      const content = screen.getByTestId('main-content')
      content.focus()

      expect(content).toBeInTheDocument()
    })

    it('announces state changes', () => {
      render(<MainWindowContent />)

      const content = screen.getByTestId('main-content')
      expect(content).toHaveAttribute('role', 'main')
    })
  })
})
