import { render, screen } from '@/test/test-utils'
import { describe, it, expect } from 'vitest'
import { RightSideBar } from './RightSideBar'

describe('RightSideBar - TDD Red: Live Feed del AgentCLI Panel', () => {
  describe('Basic Structure', () => {
    it('renders as a sidebar container', () => {
      render(<RightSideBar />)

      // TDD Red: Should render a sidebar container
      const sidebar = screen.getByTestId('right-sidebar')
      expect(sidebar).toBeInTheDocument()
    })

    it('has proper styling for sidebar appearance', () => {
      render(<RightSideBar />)

      // TDD Red: Should have border and background
      const sidebar = screen.getByTestId('right-sidebar')
      expect(sidebar).toHaveClass('border-l')
      expect(sidebar).toHaveClass('bg-background')
      expect(sidebar).toHaveClass('flex-col')
    })

    it('takes full height of its container', () => {
      render(<RightSideBar />)

      // TDD Red: Should use full height
      const sidebar = screen.getByTestId('right-sidebar')
      expect(sidebar).toHaveClass('h-full')
    })
  })

  describe('Live Feed Header', () => {
    it('displays header "Live Feed" or translated equivalent', () => {
      render(<RightSideBar />)

      // TDD Red: Should show live feed header
      expect(
        screen.getByRole('heading', { name: /live feed|transmisión en vivo/i })
      ).toBeInTheDocument()
    })

    it('shows connection status indicator', () => {
      render(<RightSideBar />)

      // TDD Red: Should show if connected to AgentCLI
      const statusIndicator = screen.getByTestId('connection-status')
      expect(statusIndicator).toBeInTheDocument()
    })

    it('displays "Connected" status when active', () => {
      render(<RightSideBar connectionStatus="connected" />)

      // TDD Red: Should show connected status
      expect(screen.getByText(/conectado|connected/i)).toBeInTheDocument()

      // Should have green/success indicator
      const indicator = screen.getByTestId('status-indicator')
      expect(indicator).toHaveClass('bg-green-500')
    })

    it('displays "Disconnected" status when inactive', () => {
      render(<RightSideBar connectionStatus="disconnected" />)

      // TDD Red: Should show disconnected status
      expect(screen.getByText(/desconectado|disconnected/i)).toBeInTheDocument()

      // Should have red/error indicator
      const indicator = screen.getByTestId('status-indicator')
      expect(indicator).toHaveClass('bg-red-500')
    })

    it('shows "Reconnecting" status during connection attempt', () => {
      render(<RightSideBar connectionStatus="reconnecting" />)

      // TDD Red: Should show reconnecting status
      expect(screen.getByText(/reconectando|reconnecting/i)).toBeInTheDocument()

      // Should have yellow/warning indicator with pulse animation
      const indicator = screen.getByTestId('status-indicator')
      expect(indicator).toHaveClass('bg-yellow-500')
      expect(indicator).toHaveClass('animate-pulse')
    })
  })

  describe('Live Feed Events - Mock Data', () => {
    it('displays mock event stream from AgentCLI', () => {
      render(<RightSideBar />)

      // TDD Red: Should show at least 5 mock events
      const eventItems = screen.getAllByTestId('feed-event')
      expect(eventItems.length).toBeGreaterThanOrEqual(5)
    })

    it('shows event with timestamp', () => {
      render(<RightSideBar />)

      // TDD Red: Each event should have a timestamp
      expect(screen.getByText(/\d{2}:\d{2}:\d{2}/)).toBeInTheDocument()
    })

    it('shows event with type indicator (command, output, error)', () => {
      render(<RightSideBar />)

      // TDD Red: Events should be color-coded by type
      const commandEvent = screen.getByTestId('event-type-command')
      expect(commandEvent).toHaveClass('text-blue-400')

      const outputEvent = screen.getByTestId('event-type-output')
      expect(outputEvent).toHaveClass('text-green-400')

      const errorEvent = screen.getByTestId('event-type-error')
      expect(errorEvent).toHaveClass('text-red-400')
    })

    it('displays command execution events', () => {
      render(<RightSideBar />)

      // TDD Red: Should show CLI commands being executed
      expect(screen.getByText(/> npm install/i)).toBeInTheDocument()
      expect(screen.getByText(/> git status/i)).toBeInTheDocument()
    })

    it('displays output/response events', () => {
      render(<RightSideBar />)

      // TDD Red: Should show command outputs
      expect(screen.getByText(/installed \d+ packages/i)).toBeInTheDocument()
    })

    it('displays error events with proper styling', () => {
      render(<RightSideBar />)

      // TDD Red: Errors should be highlighted
      const errorEvent = screen.getByText(/error|failed/i)
      expect(errorEvent).toHaveClass('text-red-400')
      expect(errorEvent.parentElement).toHaveClass('bg-red-500/10')
    })
  })

  describe('Auto-scroll and Updates', () => {
    it('auto-scrolls to latest event', () => {
      render(<RightSideBar />)

      // TDD Red: Should scroll to bottom for new events
      const scrollContainer = screen.getByTestId('feed-scroll-container')
      expect(scrollContainer).toHaveAttribute('data-auto-scroll', 'true')
    })

    it('shows "New events" badge when not scrolled to bottom', () => {
      render(<RightSideBar autoScroll={false} />)

      // TDD Red: Should notify user of new events
      expect(screen.getByText(/nuevos eventos|new events/i)).toBeInTheDocument()
    })

    it('includes button to jump to latest event', () => {
      render(<RightSideBar autoScroll={false} />)

      // TDD Red: Should allow quick jump to bottom
      const jumpButton = screen.getByRole('button', {
        name: /ir al final|jump to latest/i,
      })
      expect(jumpButton).toBeInTheDocument()
    })

    it('shows live update indicator when receiving events', () => {
      render(<RightSideBar isReceivingEvents />)

      // TDD Red: Should show activity indicator
      const liveIndicator = screen.getByTestId('live-indicator')
      expect(liveIndicator).toBeInTheDocument()
      expect(liveIndicator).toHaveClass('animate-pulse')
    })
  })

  describe('Feed Controls', () => {
    it('includes pause/resume feed button', () => {
      render(<RightSideBar />)

      // TDD Red: Should allow pausing live updates
      expect(
        screen.getByRole('button', { name: /pausar|pause/i })
      ).toBeInTheDocument()
    })

    it('includes clear feed button', () => {
      render(<RightSideBar />)

      // TDD Red: Should allow clearing event history
      expect(
        screen.getByRole('button', { name: /limpiar|clear/i })
      ).toBeInTheDocument()
    })

    it('includes filter/search for events', () => {
      render(<RightSideBar />)

      // TDD Red: Should allow filtering events
      expect(
        screen.getByPlaceholderText(/filtrar eventos|filter events/i)
      ).toBeInTheDocument()
    })

    it('shows event count indicator', () => {
      render(<RightSideBar />)

      // TDD Red: Should display total events
      expect(screen.getByText(/\d+ eventos/i)).toBeInTheDocument()
    })
  })

  describe('Event Details', () => {
    it('expands event to show full details on click', () => {
      render(<RightSideBar />)

      // TDD Red: Events should be expandable
      const expandableEvent = screen.getAllByRole('button', {
        name: /event/i,
      })[0]
      expect(expandableEvent).toHaveAttribute('aria-expanded', 'false')
    })

    it('shows copy button for event content', () => {
      render(<RightSideBar />)

      // TDD Red: Should allow copying event content
      const copyButtons = screen.getAllByRole('button', {
        name: /copiar|copy/i,
      })
      expect(copyButtons.length).toBeGreaterThan(0)
    })

    it('displays event metadata (duration, exit code)', () => {
      render(<RightSideBar />)

      // TDD Red: Should show additional event info
      expect(screen.getByText(/duration:|duración:/i)).toBeInTheDocument()
      expect(screen.getByText(/exit code:|código:/i)).toBeInTheDocument()
    })
  })

  describe('Empty State', () => {
    it('shows empty state when no events', () => {
      render(<RightSideBar events={[]} />)

      // TDD Red: Should show empty state
      expect(screen.getByText(/sin eventos|no events/i)).toBeInTheDocument()
    })

    it('shows waiting message when connected but idle', () => {
      render(<RightSideBar events={[]} connectionStatus="connected" />)

      // TDD Red: Should indicate waiting for events
      expect(
        screen.getByText(/esperando actividad|waiting for activity/i)
      ).toBeInTheDocument()
    })

    it('shows disconnected message when not connected', () => {
      render(<RightSideBar events={[]} connectionStatus="disconnected" />)

      // TDD Red: Should show connection instruction
      expect(
        screen.getByText(/conecta al agentcli|connect to agentcli/i)
      ).toBeInTheDocument()
    })

    it('shows illustration in empty state', () => {
      render(<RightSideBar events={[]} />)

      // TDD Red: Empty state should have visual
      const emptyStateIcon = screen.getByTestId('empty-feed-icon')
      expect(emptyStateIcon).toBeInTheDocument()
    })
  })

  describe('Scrolling Behavior', () => {
    it('enables scrolling when events overflow', () => {
      render(<RightSideBar />)

      // TDD Red: Should use scroll area
      const scrollContainer = screen.getByTestId('feed-scroll-container')
      expect(scrollContainer).toHaveClass('overflow-y-auto')
    })

    it('maintains header visible while scrolling', () => {
      render(<RightSideBar />)

      // TDD Red: Header should be sticky
      const header = screen.getByRole('heading', { name: /live feed/i })
      expect(header.parentElement).toHaveClass('sticky')
    })

    it('shows scroll shadow when content overflows', () => {
      render(<RightSideBar />)

      // TDD Red: Should indicate scrollable content
      const scrollIndicator = screen.getByTestId('scroll-shadow')
      expect(scrollIndicator).toBeInTheDocument()
    })
  })

  describe('Custom Content', () => {
    it('renders custom children when provided', () => {
      render(
        <RightSideBar>
          <div data-testid="custom-content">Custom Feed Panel</div>
        </RightSideBar>
      )

      // TDD Red: Should accept and render children
      expect(screen.getByTestId('custom-content')).toBeInTheDocument()
    })

    it('applies custom className when provided', () => {
      render(<RightSideBar className="custom-sidebar-class" />)

      // TDD Red: Should merge custom classes
      const sidebar = screen.getByTestId('right-sidebar')
      expect(sidebar).toHaveClass('custom-sidebar-class')
      expect(sidebar).toHaveClass('border-l') // Still has base classes
    })
  })

  describe('Accessibility', () => {
    it('has proper ARIA labels for feed region', () => {
      render(<RightSideBar />)

      // TDD Red: Should be labeled as live region
      const feedRegion = screen.getByRole('region', { name: /live feed/i })
      expect(feedRegion).toBeInTheDocument()
    })

    it('has aria-live for real-time updates', () => {
      render(<RightSideBar />)

      // TDD Red: Should announce new events to screen readers
      const liveRegion = screen.getByRole('log')
      expect(liveRegion).toHaveAttribute('aria-live', 'polite')
    })

    it('supports keyboard navigation through events', () => {
      render(<RightSideBar />)

      // TDD Red: Events should be keyboard accessible
      const eventItems = screen.getAllByRole('button', { name: /event/i })
      eventItems.forEach(item => {
        expect(item).toHaveAttribute('tabIndex')
      })
    })

    it('provides accessible labels for control buttons', () => {
      render(<RightSideBar />)

      // TDD Red: All controls should have labels
      const pauseButton = screen.getByRole('button', { name: /pausar|pause/i })
      expect(pauseButton).toHaveAttribute('aria-label')

      const clearButton = screen.getByRole('button', { name: /limpiar|clear/i })
      expect(clearButton).toHaveAttribute('aria-label')
    })
  })
})
