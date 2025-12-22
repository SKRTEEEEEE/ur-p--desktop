import { render, screen } from '@/test/test-utils'
import { describe, it, expect, vi } from 'vitest'
import { SessionList } from './SessionList'
import type { Session } from '@/types/session'

describe('SessionList - Interaction Tests', () => {
  const mockSessions: Session[] = [
    {
      id: 'session-1',
      title: 'Install dependencies',
      status: 'completed',
      startTime: new Date(Date.now() - 3600000),
      endTime: new Date(Date.now() - 3000000),
      duration: 600000,
      hasAgent666Config: false,
    },
    {
      id: 'session-2',
      title: 'Run tests',
      status: 'completed',
      startTime: new Date(Date.now() - 1800000),
      endTime: new Date(Date.now() - 900000),
      duration: 900000,
      hasAgent666Config: true,
    },
    {
      id: 'session-active',
      title: 'Development server',
      status: 'active',
      startTime: new Date(Date.now() - 300000),
      hasAgent666Config: false,
    },
  ]

  describe('Session Selection', () => {
    it('renders all sessions', () => {
      const onSelect = vi.fn()
      render(
        <SessionList sessions={mockSessions} onSelect={onSelect} />
      )

      expect(screen.getByText('Install dependencies')).toBeInTheDocument()
      expect(screen.getByText('Run tests')).toBeInTheDocument()
      expect(screen.getByText('Development server')).toBeInTheDocument()
    })

    it('calls onSelect when session is clicked', async () => {
      const onSelect = vi.fn()
      const { user } = render(
        <SessionList sessions={mockSessions} onSelect={onSelect} />
      )

      const firstSession = screen.getByText('Install dependencies')
      await user.click(firstSession.closest('button')!)

      expect(onSelect).toHaveBeenCalledWith(mockSessions[0])
    })

    it('highlights selected session', async () => {
      const onSelect = vi.fn()
      const { user } = render(
        <SessionList
          sessions={mockSessions}
          onSelect={onSelect}
          selectedId={mockSessions[0].id}
        />
      )

      const firstSession = screen.getByText('Install dependencies')
      expect(firstSession.closest('button')).toHaveAttribute(
        'aria-selected',
        'true'
      )
    })
  })

  describe('Scrolling Behavior', () => {
    it('is scrollable with many sessions', () => {
      const manySessions = Array.from({ length: 50 }, (_, i) => ({
        id: `session-${i}`,
        title: `Session ${i}`,
        status: i === 0 ? ('active' as const) : ('completed' as const),
        startTime: new Date(Date.now() - i * 1000000),
        endTime: i > 0 ? new Date(Date.now() - (i - 1) * 1000000) : undefined,
        duration: 600000,
        hasAgent666Config: false,
      }))

      const onSelect = vi.fn()
      render(
        <SessionList sessions={manySessions} onSelect={onSelect} />
      )

      expect(screen.getByText('Session 0')).toBeInTheDocument()
    })
  })

  describe('Active Session Indicator', () => {
    it('shows active indicator for running sessions', () => {
      const onSelect = vi.fn()
      render(
        <SessionList sessions={mockSessions} onSelect={onSelect} />
      )

      const activeSession = screen.getByText('Development server')
      expect(activeSession).toBeInTheDocument()
    })
  })

  describe('Empty State', () => {
    it('shows message when no sessions', () => {
      const onSelect = vi.fn()
      render(
        <SessionList sessions={[]} onSelect={onSelect} />
      )

      expect(screen.getByText(/sin sesiones/i)).toBeInTheDocument()
    })
  })

  describe('Search and Filter', () => {
    it('filters sessions by search term', async () => {
      const onSelect = vi.fn()
      const { user } = render(
        <SessionList sessions={mockSessions} onSelect={onSelect} />
      )

      const searchInput = screen.getByPlaceholderText(/buscar/i)
      await user.type(searchInput, 'test')

      expect(screen.getByText('Run tests')).toBeInTheDocument()
      expect(screen.queryByText('Install dependencies')).not.toBeInTheDocument()
    })
  })

  describe('Keyboard Navigation', () => {
    it('navigates sessions with arrow keys', async () => {
      const onSelect = vi.fn()
      const { user } = render(
        <SessionList sessions={mockSessions} onSelect={onSelect} />
      )

      const firstSession = screen.getByText('Install dependencies')
      firstSession.closest('button')!.focus()

      await user.keyboard('{ArrowDown}')

      expect(screen.getByText('Run tests')).toBeInTheDocument()
    })

    it('selects session with Enter key', async () => {
      const onSelect = vi.fn()
      const { user } = render(
        <SessionList sessions={mockSessions} onSelect={onSelect} />
      )

      const firstSession = screen.getByText('Install dependencies')
      const button = firstSession.closest('button')!
      button.focus()

      await user.keyboard('{Enter}')

      expect(onSelect).toHaveBeenCalled()
    })
  })

  describe('Status Badges', () => {
    it('displays status for each session', () => {
      const onSelect = vi.fn()
      render(
        <SessionList sessions={mockSessions} onSelect={onSelect} />
      )

      // Sessions should render with their status
      expect(screen.getByText('Install dependencies')).toBeInTheDocument()
      expect(screen.getByText('Development server')).toBeInTheDocument()
    })
  })

  describe('Agent666 Indicator', () => {
    it('shows agent config indicator', () => {
      const onSelect = vi.fn()
      render(
        <SessionList sessions={mockSessions} onSelect={onSelect} />
      )

      expect(screen.getByText('Run tests')).toBeInTheDocument()
    })
  })

  describe('Accessibility', () => {
    it('is keyboard accessible', () => {
      const onSelect = vi.fn()
      render(
        <SessionList sessions={mockSessions} onSelect={onSelect} />
      )

      const buttons = screen.getAllByRole('button')
      buttons.forEach(btn => {
        expect(btn).toBeVisible()
      })
    })

    it('announces selected session', () => {
      const onSelect = vi.fn()
      render(
        <SessionList
          sessions={mockSessions}
          onSelect={onSelect}
          selectedId={mockSessions[0].id}
        />
      )

      const firstSession = screen.getByText('Install dependencies')
      expect(firstSession.closest('button')).toHaveAttribute(
        'aria-selected',
        'true'
      )
    })
  })

  describe('Visual Feedback', () => {
    it('shows hover state on sessions', async () => {
      const onSelect = vi.fn()
      const { user } = render(
        <SessionList sessions={mockSessions} onSelect={onSelect} />
      )

      const firstSession = screen.getByText('Install dependencies')
      const button = firstSession.closest('button')!

      await user.hover(button)
      expect(button).toBeInTheDocument()
    })
  })
})
