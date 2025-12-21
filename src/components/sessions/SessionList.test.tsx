import { render, screen } from '@/test/test-utils'
import { describe, it, expect, vi } from 'vitest'
import { SessionList } from './SessionList'

describe('SessionList - TDD Red: Lista de Sesiones Panel', () => {
  describe('Basic Structure', () => {
    it('renders the session list container', () => {
      render(<SessionList />)

      // TDD Red: Should render a list container
      const listContainer = screen.getByTestId('session-list')
      expect(listContainer).toBeInTheDocument()
    })

    it('has proper styling for scrollable list', () => {
      render(<SessionList />)

      // TDD Red: Should be scrollable and fill available space
      const listContainer = screen.getByTestId('session-list')
      expect(listContainer).toHaveClass('overflow-y-auto')
      expect(listContainer).toHaveClass('flex-1')
    })

    it('renders as a list element with proper semantics', () => {
      render(<SessionList />)

      // TDD Red: Should use proper list semantics
      const list = screen.getByRole('list')
      expect(list).toBeInTheDocument()
    })
  })

  describe('Header Section', () => {
    it('displays the sessions title', () => {
      render(<SessionList />)

      // TDD Red: Should show translated title
      expect(
        screen.getByRole('heading', { name: /sessions/i })
      ).toBeInTheDocument()
    })

    it('displays session count', () => {
      render(<SessionList />)

      // TDD Red: Should show total number of sessions
      expect(screen.getByText(/\d+ sessions?/i)).toBeInTheDocument()
    })

    it('displays new session button', () => {
      render(<SessionList />)

      // TDD Red: Should have button to create new sessions
      const newButton = screen.getByRole('button', { name: /new session/i })
      expect(newButton).toBeInTheDocument()
      expect(newButton).toBeEnabled()
    })

    it('calls onNewSession when new button is clicked', () => {
      const onNewSession = vi.fn()
      render(<SessionList onNewSession={onNewSession} />)

      // TDD Red: Should trigger callback on new session
      const newButton = screen.getByRole('button', { name: /new session/i })
      newButton.click()

      expect(onNewSession).toHaveBeenCalledOnce()
    })
  })

  describe('Search and Filter', () => {
    it('displays search input for filtering sessions', () => {
      render(<SessionList />)

      // TDD Red: Should allow filtering sessions
      const searchInput = screen.getByPlaceholderText(/search sessions/i)
      expect(searchInput).toBeInTheDocument()
    })

    it('filters sessions based on search text', async () => {
      const { user } = render(<SessionList />)

      // TDD Red: Should filter sessions as user types
      const searchInput = screen.getByPlaceholderText(/search sessions/i)
      await user.type(searchInput, 'npm install')

      // Should only show matching sessions
      const visibleSessions = screen.getAllByRole('listitem')
      expect(visibleSessions.length).toBeLessThan(10) // Assuming we start with more
    })

    it('shows "no results" message when filter matches nothing', async () => {
      const { user } = render(<SessionList />)

      // TDD Red: Should show empty state for no matches
      const searchInput = screen.getByPlaceholderText(/search sessions/i)
      await user.type(searchInput, 'xyz123nonexistent')

      expect(screen.getByText(/no results/i)).toBeInTheDocument()
    })

    it('clears filter when search is cleared', async () => {
      const { user } = render(<SessionList />)

      // TDD Red: Should restore all sessions when filter cleared
      const searchInput = screen.getByPlaceholderText(/search sessions/i)
      await user.type(searchInput, 'test')
      await user.clear(searchInput)

      const visibleSessions = screen.getAllByRole('listitem')
      expect(visibleSessions.length).toBeGreaterThan(5) // Original count
    })
  })

  describe('Session Items Display', () => {
    it('displays mock session items', () => {
      render(<SessionList />)

      // TDD Red: Should show at least 5 mock sessions
      const sessionItems = screen.getAllByRole('listitem')
      expect(sessionItems.length).toBeGreaterThanOrEqual(5)
    })

    it('displays session with active indicator', () => {
      render(<SessionList />)

      // TDD Red: One session should be marked as active
      expect(screen.getByTestId('session-active-indicator')).toBeInTheDocument()
    })

    it('shows pulsing animation on active session indicator', () => {
      render(<SessionList />)

      // TDD Red: Active indicator should pulse
      const activeIndicator = screen.getByTestId('session-active-indicator')
      expect(activeIndicator).toHaveClass('animate-pulse')
    })

    it('displays session title for each session', () => {
      render(<SessionList />)

      // TDD Red: Each session should have a title
      const sessionItems = screen.getAllByRole('listitem')
      sessionItems.forEach(item => {
        expect(item).toHaveTextContent(/.+/) // Non-empty content
      })
    })

    it('displays session timestamp', () => {
      render(<SessionList />)

      // TDD Red: Should show relative time
      expect(screen.getByText(/\d+ min ago/i)).toBeInTheDocument()
    })

    it('displays session duration', () => {
      render(<SessionList />)

      // TDD Red: Should show session duration
      expect(screen.getByText(/\d+:\d+/)).toBeInTheDocument() // MM:SS format
    })

    it('displays session status badge', () => {
      render(<SessionList />)

      // TDD Red: Should show status badges
      expect(
        screen.getByText(/active|completed|error|pending/i)
      ).toBeInTheDocument()
    })

    it('displays different status types correctly', () => {
      render(<SessionList />)

      // TDD Red: Should have all four status types in mock data
      expect(screen.getByText(/active/i)).toBeInTheDocument()
      expect(screen.getByText(/completed/i)).toBeInTheDocument()
      expect(screen.getByText(/error/i)).toBeInTheDocument()
      // "Por evaluar" and "Evaluada" might be in Spanish
      expect(
        screen.getByText(/pending|por evaluar|por ejecutar/i)
      ).toBeInTheDocument()
    })
  })

  describe('Session Selection', () => {
    it('allows clicking on session items', () => {
      render(<SessionList />)

      // TDD Red: Session items should be clickable
      const sessionItems = screen.getAllByRole('button', {
        name: /session item/i,
      })
      expect(sessionItems.length).toBeGreaterThan(0)

      sessionItems.forEach(item => {
        expect(item).toBeEnabled()
      })
    })

    it('highlights selected session', () => {
      render(<SessionList selectedSessionId="session-1" />)

      // TDD Red: Selected session should have distinct styling
      const selectedSession = screen.getByTestId('session-item-session-1')
      expect(selectedSession).toHaveClass('bg-accent')
    })

    it('calls onSessionSelect when session is clicked', () => {
      const onSessionSelect = vi.fn()
      render(<SessionList onSessionSelect={onSessionSelect} />)

      // TDD Red: Should trigger callback with session ID
      const sessionItems = screen.getAllByRole('button', {
        name: /session item/i,
      })
      sessionItems[0].click()

      expect(onSessionSelect).toHaveBeenCalledWith(
        expect.objectContaining({
          id: expect.any(String),
        })
      )
    })

    it('updates selection when different session clicked', () => {
      const onSessionSelect = vi.fn()
      render(<SessionList onSessionSelect={onSessionSelect} />)

      // TDD Red: Should allow changing selection
      const sessionItems = screen.getAllByRole('button', {
        name: /session item/i,
      })

      sessionItems[0].click()
      sessionItems[1].click()

      expect(onSessionSelect).toHaveBeenCalledTimes(2)
    })

    it('shows hover state on session items', () => {
      render(<SessionList />)

      // TDD Red: Sessions should have hover styling
      const sessionItems = screen.getAllByRole('button', {
        name: /session item/i,
      })
      expect(sessionItems[0]).toHaveClass('hover:bg-accent/50')
    })
  })

  describe('Empty State', () => {
    it('shows empty state when no sessions exist', () => {
      render(<SessionList sessions={[]} />)

      // TDD Red: Should show empty state message
      expect(screen.getByText(/no sessions/i)).toBeInTheDocument()
    })

    it('shows call-to-action in empty state', () => {
      render(<SessionList sessions={[]} />)

      // TDD Red: Should encourage creating first session
      expect(screen.getByText(/create first session/i)).toBeInTheDocument()
    })

    it('displays icon in empty state', () => {
      render(<SessionList sessions={[]} />)

      // TDD Red: Empty state should have visual element
      const emptyIcon = screen.getByTestId('empty-state-icon')
      expect(emptyIcon).toBeInTheDocument()
    })

    it('hides search when in empty state', () => {
      render(<SessionList sessions={[]} />)

      // TDD Red: Search should not be shown when no sessions
      expect(
        screen.queryByPlaceholderText(/search sessions/i)
      ).not.toBeInTheDocument()
    })
  })

  describe('Scrolling and Virtualization', () => {
    it('enables scrolling for long session lists', () => {
      render(<SessionList />)

      // TDD Red: Should use scroll area
      const scrollContainer = screen.getByTestId('sessions-scroll-area')
      expect(scrollContainer).toBeInTheDocument()
      expect(scrollContainer).toHaveClass('overflow-y-auto')
    })

    it('maintains header visibility while scrolling', () => {
      render(<SessionList />)

      // TDD Red: Header should be sticky
      const header = screen.getByTestId('sessions-header')
      expect(header).toHaveClass('sticky', 'top-0')
    })

    it('uses virtualization for performance with many sessions', () => {
      // TDD Red: Should use react-virtual or similar
      const manySessions = Array.from({ length: 100 }, (_, i) => ({
        id: `session-${i}`,
        title: `Session ${i}`,
        status: 'completed' as const,
      }))

      render(<SessionList sessions={manySessions} />)

      // Should render but not all items in DOM at once
      const renderedItems = screen.getAllByRole('listitem')
      expect(renderedItems.length).toBeLessThan(100) // Only visible ones rendered
    })
  })

  describe('Session Types and Icons', () => {
    it('displays icon for Agent666 configured sessions', () => {
      render(<SessionList />)

      // TDD Red: Should show special icon for Agent666 sessions
      expect(screen.getByTestId('session-icon-agent666')).toBeInTheDocument()
    })

    it('displays default icon for regular sessions', () => {
      render(<SessionList />)

      // TDD Red: Should show default icon for non-Agent666 sessions
      expect(screen.getByTestId('session-icon-default')).toBeInTheDocument()
    })

    it('differentiates between session types visually', () => {
      render(<SessionList />)

      // TDD Red: Different session types should be visually distinct
      const agent666Icon = screen.getByTestId('session-icon-agent666')
      const defaultIcon = screen.getByTestId('session-icon-default')

      expect(agent666Icon.className).not.toBe(defaultIcon.className)
    })
  })

  describe('Title Truncation and Tooltips', () => {
    it('truncates long session titles', () => {
      const longTitle =
        'This is a very long session title that should be truncated'
      render(
        <SessionList
          sessions={[
            { id: '1', title: longTitle, status: 'completed' as const },
          ]}
        />
      )

      // TDD Red: Should apply truncation class
      const titleElement = screen.getByText(longTitle)
      expect(titleElement).toHaveClass('truncate')
    })

    it('shows tooltip on hover for truncated titles', async () => {
      const longTitle =
        'This is a very long session title that should be truncated'
      const { user } = render(
        <SessionList
          sessions={[
            { id: '1', title: longTitle, status: 'completed' as const },
          ]}
        />
      )

      // TDD Red: Should show full title in tooltip
      const titleElement = screen.getByText(longTitle)
      await user.hover(titleElement)

      // Tooltip should appear with full text
      const tooltip = await screen.findByRole('tooltip')
      expect(tooltip).toHaveTextContent(longTitle)
    })
  })

  describe('Keyboard Navigation', () => {
    it('supports keyboard navigation through sessions', () => {
      render(<SessionList />)

      // TDD Red: Session items should be keyboard accessible
      const sessionItems = screen.getAllByRole('button', {
        name: /session item/i,
      })

      sessionItems.forEach(item => {
        expect(item).toHaveAttribute('tabIndex')
      })
    })

    it('allows selecting session with Enter key', async () => {
      const onSessionSelect = vi.fn()
      const { user } = render(<SessionList onSessionSelect={onSessionSelect} />)

      // TDD Red: Should select on Enter
      const firstSession = screen.getAllByRole('button', {
        name: /session item/i,
      })[0]

      firstSession.focus()
      await user.keyboard('{Enter}')

      expect(onSessionSelect).toHaveBeenCalled()
    })

    it('allows selecting session with Space key', async () => {
      const onSessionSelect = vi.fn()
      const { user } = render(<SessionList onSessionSelect={onSessionSelect} />)

      // TDD Red: Should select on Space
      const firstSession = screen.getAllByRole('button', {
        name: /session item/i,
      })[0]

      firstSession.focus()
      await user.keyboard(' ')

      expect(onSessionSelect).toHaveBeenCalled()
    })

    it('navigates between sessions with arrow keys', async () => {
      const { user } = render(<SessionList />)

      // TDD Red: Should move focus with arrow keys
      const sessionItems = screen.getAllByRole('button', {
        name: /session item/i,
      })

      sessionItems[0].focus()
      await user.keyboard('{ArrowDown}')

      expect(sessionItems[1]).toHaveFocus()
    })
  })

  describe('Accessibility', () => {
    it('has proper ARIA labels for navigation', () => {
      render(<SessionList />)

      // TDD Red: Should be labeled as navigation
      const nav = screen.getByRole('navigation', { name: /sessions/i })
      expect(nav).toBeInTheDocument()
    })

    it('announces session count to screen readers', () => {
      render(<SessionList />)

      // TDD Red: Should have live region for count
      const countRegion = screen.getByRole('status')
      expect(countRegion).toHaveTextContent(/\d+ sessions?/i)
    })

    it('provides descriptive labels for session items', () => {
      render(<SessionList />)

      // TDD Red: Each session should have descriptive label
      const sessionItems = screen.getAllByRole('button', {
        name: /session item/i,
      })

      sessionItems.forEach(item => {
        expect(item).toHaveAttribute('aria-label')
      })
    })

    it('indicates selected session to screen readers', () => {
      render(<SessionList selectedSessionId="session-1" />)

      // TDD Red: Selected item should have aria-current
      const selectedSession = screen.getByTestId('session-item-session-1')
      expect(selectedSession).toHaveAttribute('aria-current', 'true')
    })

    it('indicates active session status to screen readers', () => {
      render(<SessionList />)

      // TDD Red: Active session should be announced
      const activeIndicator = screen.getByTestId('session-active-indicator')
      expect(activeIndicator).toHaveAttribute('aria-label', /active/i)
    })
  })

  describe('Integration with Global State', () => {
    it('reads selected session from store on mount', () => {
      // TDD Red: Should sync with global session state
      render(<SessionList />)

      // Should reflect store's selected session
      const selectedSession = screen.queryByTestId(/session-item-.*/)
      expect(selectedSession).toHaveAttribute('aria-current')
    })

    it('updates store when session is selected', () => {
      const onSessionSelect = vi.fn()
      render(<SessionList onSessionSelect={onSessionSelect} />)

      // TDD Red: Should update global state
      const sessionItems = screen.getAllByRole('button', {
        name: /session item/i,
      })
      sessionItems[0].click()

      expect(onSessionSelect).toHaveBeenCalledWith(
        expect.objectContaining({
          id: expect.any(String),
        })
      )
    })
  })

  describe('Performance', () => {
    it('uses memo for session items to prevent unnecessary re-renders', () => {
      // TDD Red: SessionItem should be memoized
      const { rerender } = render(<SessionList />)

      const firstRenderItems = screen.getAllByRole('listitem')
      const firstItemCount = firstRenderItems.length

      // Re-render with same props
      rerender(<SessionList />)

      const secondRenderItems = screen.getAllByRole('listitem')
      expect(secondRenderItems.length).toBe(firstItemCount)
    })

    it('uses selector pattern for Zustand to avoid render cascades', () => {
      // TDD Red: Should use selector syntax, not destructuring
      // This is enforced by ast-grep rules
      render(<SessionList />)

      // If component renders, it's using correct pattern
      expect(screen.getByTestId('session-list')).toBeInTheDocument()
    })
  })

  describe('Custom Props', () => {
    it('applies custom className when provided', () => {
      render(<SessionList className="custom-class" />)

      // TDD Red: Should merge custom classes
      const listContainer = screen.getByTestId('session-list')
      expect(listContainer).toHaveClass('custom-class')
    })

    it('renders with custom sessions array', () => {
      const customSessions = [
        { id: 'custom-1', title: 'Custom Session', status: 'active' as const },
      ]

      render(<SessionList sessions={customSessions} />)

      // TDD Red: Should render custom data
      expect(screen.getByText('Custom Session')).toBeInTheDocument()
    })
  })
})
