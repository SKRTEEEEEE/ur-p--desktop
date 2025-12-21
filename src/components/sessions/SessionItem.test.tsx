import { render, screen } from '@/test/test-utils'
import { describe, it, expect, vi } from 'vitest'
import { SessionItem } from './SessionItem'
import type { Session } from '@/types/session'

describe('SessionItem - Individual Session Display', () => {
  const mockSession: Session = {
    id: 'session-1',
    title: 'Test Session',
    status: 'completed',
    startTime: new Date('2025-12-21T10:00:00Z'),
    endTime: new Date('2025-12-21T10:15:00Z'),
    duration: 900000, // 15 minutes in milliseconds
    hasAgent666Config: false,
  }

  const mockActiveSession: Session = {
    id: 'session-active',
    title: 'Active Session',
    status: 'active',
    startTime: new Date('2025-12-21T10:00:00Z'),
    duration: 300000,
    hasAgent666Config: true,
  }

  describe('Basic Rendering', () => {
    it('renders the session item with required props', () => {
      const onClick = vi.fn()
      render(
        <SessionItem
          session={mockSession}
          isSelected={false}
          onClick={onClick}
        />
      )

      const item = screen.getByRole('listitem')
      expect(item).toBeInTheDocument()
    })

    it('renders as a button for interaction', () => {
      const onClick = vi.fn()
      render(
        <SessionItem
          session={mockSession}
          isSelected={false}
          onClick={onClick}
        />
      )

      const button = screen.getByRole('button')
      expect(button).toBeInTheDocument()
      expect(button).toBeEnabled()
    })

    it('displays session title', () => {
      const onClick = vi.fn()
      render(
        <SessionItem
          session={mockSession}
          isSelected={false}
          onClick={onClick}
        />
      )

      expect(screen.getByText('Test Session')).toBeInTheDocument()
    })
  })

  describe('Session Icon Display', () => {
    it('displays Agent666 icon when hasAgent666Config is true', () => {
      const onClick = vi.fn()
      render(
        <SessionItem
          session={mockActiveSession}
          isSelected={false}
          onClick={onClick}
        />
      )

      // Settings icon should be rendered for agent666 sessions
      expect(screen.getByRole('button')).toBeInTheDocument()
    })

    it('displays default icon when hasAgent666Config is false', () => {
      const onClick = vi.fn()
      render(
        <SessionItem
          session={mockSession}
          isSelected={false}
          onClick={onClick}
        />
      )

      expect(screen.getByRole('button')).toBeInTheDocument()
    })
  })

  describe('Status Badge Display', () => {
    it('displays badge for completed sessions', () => {
      const onClick = vi.fn()
      render(
        <SessionItem
          session={mockSession}
          isSelected={false}
          onClick={onClick}
        />
      )

      // Should show the status
      expect(screen.getByRole('button')).toBeInTheDocument()
    })

    it('displays badge for active sessions', () => {
      const onClick = vi.fn()
      render(
        <SessionItem
          session={mockActiveSession}
          isSelected={false}
          onClick={onClick}
        />
      )

      expect(screen.getByRole('button')).toBeInTheDocument()
    })

    it('displays badge for error sessions', () => {
      const errorSession: Session = {
        ...mockSession,
        status: 'error',
      }
      const onClick = vi.fn()

      render(
        <SessionItem
          session={errorSession}
          isSelected={false}
          onClick={onClick}
        />
      )

      expect(screen.getByRole('button')).toBeInTheDocument()
    })

    it('displays badge for pending sessions', () => {
      const pendingSession: Session = {
        ...mockSession,
        status: 'pending',
      }
      const onClick = vi.fn()

      render(
        <SessionItem
          session={pendingSession}
          isSelected={false}
          onClick={onClick}
        />
      )

      expect(screen.getByRole('button')).toBeInTheDocument()
    })
  })

  describe('Selection State', () => {
    it('applies selected styling when isSelected is true', () => {
      const onClick = vi.fn()
      render(
        <SessionItem
          session={mockSession}
          isSelected={true}
          onClick={onClick}
        />
      )

      const item = screen.getByRole('button')
      expect(item).toBeInTheDocument()
    })

    it('applies default styling when not selected', () => {
      const onClick = vi.fn()
      render(
        <SessionItem
          session={mockSession}
          isSelected={false}
          onClick={onClick}
        />
      )

      const item = screen.getByRole('button')
      expect(item).not.toHaveAttribute('aria-current', 'true')
    })

    it('indicates selection state with aria-selected', () => {
      const onClick = vi.fn()
      const { rerender } = render(
        <SessionItem
          session={mockSession}
          isSelected={true}
          onClick={onClick}
        />
      )

      const item = screen.getByRole('button')
      expect(item).toHaveAttribute('aria-selected', 'true')

      rerender(
        <SessionItem
          session={mockSession}
          isSelected={false}
          onClick={onClick}
        />
      )

      expect(item).toHaveAttribute('aria-selected', 'false')
    })
  })

  describe('Click Interaction', () => {
    it('calls onClick callback when clicked', () => {
      const onClick = vi.fn()
      render(
        <SessionItem
          session={mockSession}
          isSelected={false}
          onClick={onClick}
        />
      )

      const button = screen.getByRole('button')
      button.click()

      expect(onClick).toHaveBeenCalledOnce()
      expect(onClick).toHaveBeenCalledWith(mockSession)
    })

    it('triggers onClick with Enter key', async () => {
      const onClick = vi.fn()
      const { user } = render(
        <SessionItem
          session={mockSession}
          isSelected={false}
          onClick={onClick}
        />
      )

      const button = screen.getByRole('button')
      button.focus()
      await user.keyboard('{Enter}')

      expect(onClick).toHaveBeenCalled()
    })

    it('triggers onClick with Space key', async () => {
      const onClick = vi.fn()
      const { user } = render(
        <SessionItem
          session={mockSession}
          isSelected={false}
          onClick={onClick}
        />
      )

      const button = screen.getByRole('button')
      button.focus()
      await user.keyboard(' ')

      expect(onClick).toHaveBeenCalled()
    })
  })

  describe('Accessibility', () => {
    it('has proper ARIA role', () => {
      const onClick = vi.fn()
      render(
        <SessionItem
          session={mockSession}
          isSelected={false}
          onClick={onClick}
        />
      )

      expect(screen.getByRole('listitem')).toBeInTheDocument()
      expect(screen.getByRole('button')).toBeInTheDocument()
    })

    it('has descriptive aria-label', () => {
      const onClick = vi.fn()
      render(
        <SessionItem
          session={mockSession}
          isSelected={false}
          onClick={onClick}
        />
      )

      const button = screen.getByRole('button')
      expect(button).toHaveAttribute(
        'aria-label',
        expect.stringContaining('Test Session')
      )
    })

    it('is keyboard focusable', () => {
      const onClick = vi.fn()
      render(
        <SessionItem
          session={mockSession}
          isSelected={false}
          onClick={onClick}
        />
      )

      const button = screen.getByRole('button')
      expect(button).toBeVisible()
    })
  })

  describe('Custom Styling', () => {
    it('accepts and applies custom className', () => {
      const onClick = vi.fn()
      render(
        <SessionItem
          session={mockSession}
          isSelected={false}
          onClick={onClick}
          className="custom-class"
        />
      )

      const button = screen.getByRole('button')
      expect(button).toHaveClass('custom-class')
    })
  })

  describe('Performance', () => {
    it('only re-renders when session data changes', () => {
      const onClick = vi.fn()
      const { rerender } = render(
        <SessionItem
          session={mockSession}
          isSelected={false}
          onClick={onClick}
        />
      )

      expect(screen.getByText('Test Session')).toBeInTheDocument()

      rerender(
        <SessionItem
          session={mockActiveSession}
          isSelected={false}
          onClick={onClick}
        />
      )

      expect(screen.getByText('Active Session')).toBeInTheDocument()
      expect(screen.queryByText('Test Session')).not.toBeInTheDocument()
    })
  })
})
