import { render, screen } from '@/test/test-utils'
import { describe, it, expect, vi } from 'vitest'
import { SessionItem } from './SessionItem'
import type { Session } from '@/types/session'

describe('SessionItem - TDD Red: Individual Session Display', () => {
  const mockSession: Session = {
    id: 'session-1',
    title: 'Test Session',
    status: 'completed',
    startTime: new Date('2025-12-21T10:00:00Z'),
    endTime: new Date('2025-12-21T10:15:00Z'),
    duration: 900, // 15 minutes in seconds
    hasAgent666Config: false,
  }

  const mockActiveSession: Session = {
    id: 'session-active',
    title: 'Active Session',
    status: 'active',
    startTime: new Date('2025-12-21T10:00:00Z'),
    duration: 300,
    hasAgent666Config: true,
  }

  describe('Basic Rendering', () => {
    it('renders the session item', () => {
      render(<SessionItem session={mockSession} />)

      // TDD Red: Should render a list item
      const item = screen.getByRole('listitem')
      expect(item).toBeInTheDocument()
    })

    it('renders as a button for interaction', () => {
      render(<SessionItem session={mockSession} />)

      // TDD Red: Should be a clickable button
      const button = screen.getByRole('button')
      expect(button).toBeInTheDocument()
      expect(button).toBeEnabled()
    })

    it('displays session title', () => {
      render(<SessionItem session={mockSession} />)

      // TDD Red: Should show the session title
      expect(screen.getByText('Test Session')).toBeInTheDocument()
    })

    it('has proper test id for targeting', () => {
      render(<SessionItem session={mockSession} />)

      // TDD Red: Should have data-testid with session ID
      expect(screen.getByTestId('session-item-session-1')).toBeInTheDocument()
    })
  })

  describe('Session Icon Display', () => {
    it('displays Agent666 icon when hasAgent666Config is true', () => {
      render(<SessionItem session={mockActiveSession} />)

      // TDD Red: Should show special Agent666 icon
      expect(screen.getByTestId('session-icon-agent666')).toBeInTheDocument()
    })

    it('displays default icon when hasAgent666Config is false', () => {
      render(<SessionItem session={mockSession} />)

      // TDD Red: Should show default terminal/CLI icon
      expect(screen.getByTestId('session-icon-default')).toBeInTheDocument()
    })

    it('icon has proper accessibility label', () => {
      render(<SessionItem session={mockActiveSession} />)

      // TDD Red: Icon should describe session type
      const icon = screen.getByTestId('session-icon-agent666')
      expect(icon).toHaveAttribute('aria-label', /agent666/i)
    })
  })

  describe('Title Display and Truncation', () => {
    it('truncates long titles with ellipsis', () => {
      const longSession: Session = {
        ...mockSession,
        title:
          'This is a very long session title that should be truncated to fit in the available space',
      }

      render(<SessionItem session={longSession} />)

      // TDD Red: Should apply truncate class
      const titleElement = screen.getByText(longSession.title)
      expect(titleElement).toHaveClass('truncate')
    })

    it('shows full title in tooltip on hover', async () => {
      const longSession: Session = {
        ...mockSession,
        title: 'Very long session title that needs a tooltip',
      }

      const { user } = render(<SessionItem session={longSession} />)

      // TDD Red: Should show tooltip with full title
      const titleElement = screen.getByText(longSession.title)
      await user.hover(titleElement)

      const tooltip = await screen.findByRole('tooltip')
      expect(tooltip).toHaveTextContent(longSession.title)
    })

    it('applies proper text styling for readability', () => {
      render(<SessionItem session={mockSession} />)

      // TDD Red: Title should have appropriate text size and weight
      const titleElement = screen.getByText('Test Session')
      expect(titleElement).toHaveClass('text-sm', 'font-medium')
    })
  })

  describe('Status Badge Display', () => {
    it('displays "Active" badge for active sessions', () => {
      render(<SessionItem session={mockActiveSession} />)

      // TDD Red: Should show active status
      expect(screen.getByText(/active/i)).toBeInTheDocument()
    })

    it('displays "Completed" badge for completed sessions', () => {
      render(<SessionItem session={mockSession} />)

      // TDD Red: Should show completed status
      expect(screen.getByText(/completed/i)).toBeInTheDocument()
    })

    it('displays "Error" badge for error sessions', () => {
      const errorSession: Session = {
        ...mockSession,
        status: 'error',
      }

      render(<SessionItem session={errorSession} />)

      // TDD Red: Should show error status
      expect(screen.getByText(/error/i)).toBeInTheDocument()
    })

    it('displays "Pending" badge for pending sessions', () => {
      const pendingSession: Session = {
        ...mockSession,
        status: 'pending',
      }

      render(<SessionItem session={pendingSession} />)

      // TDD Red: Should show pending status
      expect(screen.getByText(/pending/i)).toBeInTheDocument()
    })

    it('applies different colors for different statuses', () => {
      const { rerender } = render(<SessionItem session={mockActiveSession} />)

      // TDD Red: Active should be green/success color
      const activeBadge = screen.getByText(/active/i)
      expect(activeBadge).toHaveClass('bg-green-500/10', 'text-green-500')

      // Completed should be blue/info color
      rerender(<SessionItem session={mockSession} />)
      const completedBadge = screen.getByText(/completed/i)
      expect(completedBadge).toHaveClass('bg-blue-500/10', 'text-blue-500')

      // Error should be red/destructive color
      const errorSession: Session = { ...mockSession, status: 'error' }
      rerender(<SessionItem session={errorSession} />)
      const errorBadge = screen.getByText(/error/i)
      expect(errorBadge).toHaveClass('bg-red-500/10', 'text-red-500')
    })
  })

  describe('Active Session Indicator', () => {
    it('displays pulsing green dot for active sessions', () => {
      render(<SessionItem session={mockActiveSession} />)

      // TDD Red: Should show animated indicator
      const indicator = screen.getByTestId('session-active-indicator')
      expect(indicator).toBeInTheDocument()
      expect(indicator).toHaveClass('animate-pulse', 'bg-green-500')
    })

    it('does not show indicator for non-active sessions', () => {
      render(<SessionItem session={mockSession} />)

      // TDD Red: Completed sessions should not have pulsing indicator
      const indicator = screen.queryByTestId('session-active-indicator')
      expect(indicator).not.toBeInTheDocument()
    })

    it('positions indicator prominently', () => {
      render(<SessionItem session={mockActiveSession} />)

      // TDD Red: Indicator should be positioned at left or as icon overlay
      const indicator = screen.getByTestId('session-active-indicator')
      expect(indicator).toHaveClass('absolute', 'rounded-full')
    })

    it('has accessibility label for screen readers', () => {
      render(<SessionItem session={mockActiveSession} />)

      // TDD Red: Should announce active state
      const indicator = screen.getByTestId('session-active-indicator')
      expect(indicator).toHaveAttribute('aria-label', /active/i)
    })
  })

  describe('Timestamp Display', () => {
    it('displays relative time for recent sessions', () => {
      render(<SessionItem session={mockSession} />)

      // TDD Red: Should show "X min ago" format
      expect(screen.getByText(/\d+ min ago/i)).toBeInTheDocument()
    })

    it('displays hours for older sessions', () => {
      const oldSession: Session = {
        ...mockSession,
        startTime: new Date(Date.now() - 3 * 60 * 60 * 1000), // 3 hours ago
      }

      render(<SessionItem session={oldSession} />)

      // TDD Red: Should show "X hours ago"
      expect(screen.getByText(/\d+ hours? ago/i)).toBeInTheDocument()
    })

    it('displays days for very old sessions', () => {
      const oldSession: Session = {
        ...mockSession,
        startTime: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
      }

      render(<SessionItem session={oldSession} />)

      // TDD Red: Should show "X days ago"
      expect(screen.getByText(/\d+ days? ago/i)).toBeInTheDocument()
    })

    it('uses proper text styling for timestamp', () => {
      render(<SessionItem session={mockSession} />)

      // TDD Red: Should be muted/secondary text
      const timestamp = screen.getByText(/min ago/i)
      expect(timestamp).toHaveClass('text-xs', 'text-muted-foreground')
    })
  })

  describe('Duration Display', () => {
    it('displays duration in MM:SS format for short sessions', () => {
      render(<SessionItem session={mockSession} />)

      // TDD Red: 15 minutes should show as 15:00
      expect(screen.getByText('15:00')).toBeInTheDocument()
    })

    it('displays duration in HH:MM:SS for long sessions', () => {
      const longSession: Session = {
        ...mockSession,
        duration: 7260, // 2 hours 1 minute
      }

      render(<SessionItem session={longSession} />)

      // TDD Red: Should show hours format
      expect(screen.getByText('2:01:00')).toBeInTheDocument()
    })

    it('handles active sessions with running duration', () => {
      render(<SessionItem session={mockActiveSession} />)

      // TDD Red: Should show current duration
      expect(screen.getByText(/\d+:\d+/)).toBeInTheDocument()
    })

    it('updates duration in real-time for active sessions', async () => {
      vi.useFakeTimers()

      render(<SessionItem session={mockActiveSession} />)

      // TDD Red: Duration should increment every second
      const initialDuration = screen.getByText(/\d+:\d+/).textContent

      // Advance time by 1 second
      vi.advanceTimersByTime(1000)

      const updatedDuration = screen.getByText(/\d+:\d+/).textContent
      expect(updatedDuration).not.toBe(initialDuration)

      vi.useRealTimers()
    })

    it('includes duration icon or label', () => {
      render(<SessionItem session={mockSession} />)

      // TDD Red: Should have clock icon or "Duration:" label
      expect(screen.getByTestId('duration-icon')).toBeInTheDocument()
    })
  })

  describe('Selection State', () => {
    it('applies selected styling when isSelected is true', () => {
      render(<SessionItem session={mockSession} isSelected={true} />)

      // TDD Red: Should have accent background
      const item = screen.getByRole('button')
      expect(item).toHaveClass('bg-accent')
    })

    it('applies default styling when not selected', () => {
      render(<SessionItem session={mockSession} isSelected={false} />)

      // TDD Red: Should not have selected styling
      const item = screen.getByRole('button')
      expect(item).not.toHaveClass('bg-accent')
    })

    it('indicates selection state to screen readers', () => {
      render(<SessionItem session={mockSession} isSelected={true} />)

      // TDD Red: Should have aria-current attribute
      const item = screen.getByRole('button')
      expect(item).toHaveAttribute('aria-current', 'true')
    })

    it('adds visual indicator for selected session', () => {
      render(<SessionItem session={mockSession} isSelected={true} />)

      // TDD Red: Could have border or checkmark
      const item = screen.getByRole('button')
      expect(item).toHaveClass('border-l-2', 'border-primary')
    })
  })

  describe('Click Interaction', () => {
    it('calls onClick callback when clicked', () => {
      const onClick = vi.fn()
      render(<SessionItem session={mockSession} onClick={onClick} />)

      // TDD Red: Should trigger callback
      const button = screen.getByRole('button')
      button.click()

      expect(onClick).toHaveBeenCalledOnce()
      expect(onClick).toHaveBeenCalledWith(mockSession)
    })

    it('does not call onClick when disabled', () => {
      const onClick = vi.fn()
      render(
        <SessionItem session={mockSession} onClick={onClick} disabled={true} />
      )

      // TDD Red: Disabled items should not be clickable
      const button = screen.getByRole('button')
      expect(button).toBeDisabled()

      button.click()
      expect(onClick).not.toHaveBeenCalled()
    })

    it('applies cursor-pointer for clickable items', () => {
      render(<SessionItem session={mockSession} onClick={vi.fn()} />)

      // TDD Red: Should show pointer cursor
      const button = screen.getByRole('button')
      expect(button).toHaveClass('cursor-pointer')
    })
  })

  describe('Hover State', () => {
    it('applies hover styling on mouse over', async () => {
      const { user } = render(<SessionItem session={mockSession} />)

      // TDD Red: Should have hover background
      const button = screen.getByRole('button')
      expect(button).toHaveClass('hover:bg-accent/50')

      await user.hover(button)
      // Hover effects are CSS-based, checking class is sufficient
    })

    it('shows additional actions on hover', async () => {
      const { user } = render(<SessionItem session={mockSession} />)

      // TDD Red: Could show more options button on hover
      const button = screen.getByRole('button')
      await user.hover(button)

      const moreButton = screen.getByTestId('session-more-actions')
      expect(moreButton).toBeInTheDocument()
    })
  })

  describe('Keyboard Navigation', () => {
    it('is keyboard focusable', () => {
      render(<SessionItem session={mockSession} />)

      // TDD Red: Should be in tab order
      const button = screen.getByRole('button')
      expect(button).toHaveAttribute('tabIndex')
    })

    it('triggers onClick with Enter key', async () => {
      const onClick = vi.fn()
      const { user } = render(
        <SessionItem session={mockSession} onClick={onClick} />
      )

      // TDD Red: Enter should activate
      const button = screen.getByRole('button')
      button.focus()
      await user.keyboard('{Enter}')

      expect(onClick).toHaveBeenCalled()
    })

    it('triggers onClick with Space key', async () => {
      const onClick = vi.fn()
      const { user } = render(
        <SessionItem session={mockSession} onClick={onClick} />
      )

      // TDD Red: Space should activate
      const button = screen.getByRole('button')
      button.focus()
      await user.keyboard(' ')

      expect(onClick).toHaveBeenCalled()
    })

    it('shows focus ring when focused', () => {
      render(<SessionItem session={mockSession} />)

      // TDD Red: Should have visible focus indicator
      const button = screen.getByRole('button')
      expect(button).toHaveClass('focus:ring-2', 'focus:ring-ring')
    })
  })

  describe('Accessibility', () => {
    it('has proper ARIA role', () => {
      render(<SessionItem session={mockSession} />)

      // TDD Red: Should be a listitem within button
      expect(screen.getByRole('listitem')).toBeInTheDocument()
      expect(screen.getByRole('button')).toBeInTheDocument()
    })

    it('has descriptive aria-label', () => {
      render(<SessionItem session={mockSession} />)

      // TDD Red: Should describe session fully
      const button = screen.getByRole('button')
      expect(button).toHaveAttribute(
        'aria-label',
        expect.stringContaining('Test Session')
      )
      expect(button.getAttribute('aria-label')).toMatch(/completed/i)
    })

    it('announces status changes to screen readers', () => {
      const { rerender } = render(<SessionItem session={mockSession} />)

      // TDD Red: Should have live region for status
      const statusBadge = screen.getByText(/completed/i)
      expect(statusBadge).toHaveAttribute('role', 'status')

      // Change status
      rerender(<SessionItem session={{ ...mockSession, status: 'active' }} />)

      const newStatusBadge = screen.getByText(/active/i)
      expect(newStatusBadge).toHaveAttribute('role', 'status')
    })

    it('provides context for duration', () => {
      render(<SessionItem session={mockSession} />)

      // TDD Red: Duration should be labeled
      const duration = screen.getByText('15:00')
      expect(duration).toHaveAttribute('aria-label', /duration/i)
    })
  })

  describe('Custom Styling', () => {
    it('accepts and applies custom className', () => {
      render(<SessionItem session={mockSession} className="custom-class" />)

      // TDD Red: Should merge classes
      const button = screen.getByRole('button')
      expect(button).toHaveClass('custom-class')
    })

    it('maintains base styles with custom className', () => {
      render(<SessionItem session={mockSession} className="custom-class" />)

      // TDD Red: Should keep default styling
      const button = screen.getByRole('button')
      expect(button).toHaveClass('rounded-md', 'custom-class')
    })
  })

  describe('Performance', () => {
    it('uses memo to prevent unnecessary re-renders', () => {
      const { rerender } = render(<SessionItem session={mockSession} />)

      // TDD Red: Should not re-render if props unchanged
      const firstRender = screen.getByRole('button')

      rerender(<SessionItem session={mockSession} />)

      const secondRender = screen.getByRole('button')
      expect(firstRender).toBe(secondRender) // Same DOM node
    })

    it('only re-renders when session data changes', () => {
      const { rerender } = render(<SessionItem session={mockSession} />)

      // TDD Red: Different session should re-render
      expect(screen.getByText('Test Session')).toBeInTheDocument()

      rerender(<SessionItem session={mockActiveSession} />)

      expect(screen.getByText('Active Session')).toBeInTheDocument()
      expect(screen.queryByText('Test Session')).not.toBeInTheDocument()
    })
  })

  describe('Layout and Spacing', () => {
    it('uses flexbox for proper layout', () => {
      render(<SessionItem session={mockSession} />)

      // TDD Red: Should use flex layout
      const button = screen.getByRole('button')
      expect(button).toHaveClass('flex', 'items-center', 'gap-3')
    })

    it('has appropriate padding', () => {
      render(<SessionItem session={mockSession} />)

      // TDD Red: Should have comfortable spacing
      const button = screen.getByRole('button')
      expect(button).toHaveClass('p-3')
    })

    it('has proper border radius', () => {
      render(<SessionItem session={mockSession} />)

      // TDD Red: Should have rounded corners
      const button = screen.getByRole('button')
      expect(button).toHaveClass('rounded-md')
    })
  })
})
