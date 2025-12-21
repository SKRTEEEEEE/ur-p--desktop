import { render, screen } from '@/test/test-utils'
import { describe, it, expect } from 'vitest'
import { LeftSideBar } from './LeftSideBar'

describe('LeftSideBar - TDD Red: Lista de Sesiones Panel', () => {
  describe('Basic Structure', () => {
    it('renders as a sidebar container', () => {
      render(<LeftSideBar />)

      // TDD Red: Should render a sidebar container
      const sidebar = screen.getByTestId('left-sidebar')
      expect(sidebar).toBeInTheDocument()
    })

    it('has proper styling for sidebar appearance', () => {
      render(<LeftSideBar />)

      // TDD Red: Should have border and background
      const sidebar = screen.getByTestId('left-sidebar')
      expect(sidebar).toHaveClass('border-r')
      expect(sidebar).toHaveClass('bg-background')
      expect(sidebar).toHaveClass('flex-col')
    })

    it('takes full height of its container', () => {
      render(<LeftSideBar />)

      // TDD Red: Should use full height
      const sidebar = screen.getByTestId('left-sidebar')
      expect(sidebar).toHaveClass('h-full')
    })
  })

  describe('Sessions List - Mock Data', () => {
    it('displays header "Sesiones" or translated equivalent', () => {
      render(<LeftSideBar />)

      // TDD Red: Should show sessions header
      expect(
        screen.getByRole('heading', { name: /sesiones/i })
      ).toBeInTheDocument()
    })

    it('displays mock session list items', () => {
      render(<LeftSideBar />)

      // TDD Red: Should show at least 3 mock sessions
      const sessionItems = screen.getAllByRole('listitem')
      expect(sessionItems.length).toBeGreaterThanOrEqual(3)
    })

    it('shows mock session with timestamp', () => {
      render(<LeftSideBar />)

      // TDD Red: Each session should display a timestamp
      expect(screen.getByText(/hace \d+ min/i)).toBeInTheDocument()
    })

    it('shows mock session with status indicator', () => {
      render(<LeftSideBar />)

      // TDD Red: Sessions should have status (active, completed, error)
      expect(screen.getByText(/activo|completado|error/i)).toBeInTheDocument()
    })

    it('shows mock session with command preview', () => {
      render(<LeftSideBar />)

      // TDD Red: Should preview the command or action
      expect(
        screen.getByText(/npm install|git commit|tauri dev/i)
      ).toBeInTheDocument()
    })
  })

  describe('Session Interaction', () => {
    it('allows clicking on session items', () => {
      render(<LeftSideBar />)

      // TDD Red: Session items should be clickable
      const sessionItems = screen.getAllByRole('button', { name: /session/i })
      expect(sessionItems.length).toBeGreaterThan(0)

      sessionItems.forEach(item => {
        expect(item).toBeEnabled()
      })
    })

    it('highlights selected session', () => {
      render(<LeftSideBar />)

      // TDD Red: One session should be marked as selected
      const selectedSession = screen.getByTestId('session-selected')
      expect(selectedSession).toHaveClass('bg-accent')
    })

    it('shows hover state on session items', () => {
      render(<LeftSideBar />)

      // TDD Red: Sessions should have hover styling
      const firstSession = screen.getAllByRole('button', {
        name: /session/i,
      })[0]
      expect(firstSession).toHaveClass('hover:bg-accent/50')
    })
  })

  describe('Actions and Controls', () => {
    it('displays "New Session" button', () => {
      render(<LeftSideBar />)

      // TDD Red: Should have a button to create new sessions
      expect(
        screen.getByRole('button', { name: /nueva sesión|new session/i })
      ).toBeInTheDocument()
    })

    it('displays search/filter input for sessions', () => {
      render(<LeftSideBar />)

      // TDD Red: Should allow filtering sessions
      expect(
        screen.getByPlaceholderText(/buscar sesiones|search sessions/i)
      ).toBeInTheDocument()
    })

    it('shows session count indicator', () => {
      render(<LeftSideBar />)

      // TDD Red: Should display total number of sessions
      expect(screen.getByText(/\d+ sesiones/i)).toBeInTheDocument()
    })
  })

  describe('Empty State', () => {
    it('shows empty state when no sessions exist', () => {
      // TDD Red: Render with no sessions prop
      render(<LeftSideBar sessions={[]} />)

      // Should show empty state message
      expect(
        screen.getByText(/no hay sesiones|no sessions/i)
      ).toBeInTheDocument()

      // Should show call-to-action
      expect(
        screen.getByText(/crear primera sesión|create first session/i)
      ).toBeInTheDocument()
    })

    it('shows illustration or icon in empty state', () => {
      render(<LeftSideBar sessions={[]} />)

      // TDD Red: Empty state should have visual element
      const emptyStateIcon = screen.getByTestId('empty-state-icon')
      expect(emptyStateIcon).toBeInTheDocument()
    })
  })

  describe('Scrolling Behavior', () => {
    it('enables scrolling when sessions overflow', () => {
      render(<LeftSideBar />)

      // TDD Red: Should use scroll area for long lists
      const scrollContainer = screen.getByTestId('sessions-scroll-area')
      expect(scrollContainer).toBeInTheDocument()
      expect(scrollContainer).toHaveClass('overflow-y-auto')
    })

    it('maintains header visible while scrolling content', () => {
      render(<LeftSideBar />)

      // TDD Red: Header should be sticky
      const header = screen.getByRole('heading', { name: /sesiones/i })
      expect(header.parentElement).toHaveClass('sticky')
    })
  })

  describe('Custom Content', () => {
    it('renders custom children when provided', () => {
      render(
        <LeftSideBar>
          <div data-testid="custom-content">Custom Session Panel</div>
        </LeftSideBar>
      )

      // TDD Red: Should accept and render children
      expect(screen.getByTestId('custom-content')).toBeInTheDocument()
    })

    it('applies custom className when provided', () => {
      render(<LeftSideBar className="custom-sidebar-class" />)

      // TDD Red: Should merge custom classes
      const sidebar = screen.getByTestId('left-sidebar')
      expect(sidebar).toHaveClass('custom-sidebar-class')
      expect(sidebar).toHaveClass('border-r') // Still has base classes
    })
  })

  describe('Accessibility', () => {
    it('has proper ARIA labels for navigation', () => {
      render(<LeftSideBar />)

      // TDD Red: Should be labeled as navigation
      const nav = screen.getByRole('navigation', { name: /sesiones|sessions/i })
      expect(nav).toBeInTheDocument()
    })

    it('supports keyboard navigation through sessions', () => {
      render(<LeftSideBar />)

      // TDD Red: Session items should be keyboard accessible
      const sessionItems = screen.getAllByRole('button', { name: /session/i })
      sessionItems.forEach(item => {
        expect(item).toHaveAttribute('tabIndex', '0')
      })
    })

    it('announces session count to screen readers', () => {
      render(<LeftSideBar />)

      // TDD Red: Should have live region for count
      const countRegion = screen.getByRole('status')
      expect(countRegion).toHaveTextContent(/\d+ sesiones/i)
    })
  })
})
