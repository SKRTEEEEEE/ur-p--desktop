import { describe, it, expect } from 'vitest'
import type { Session, SessionStatus, SessionFilters } from './session'
import {
  formatSessionDuration,
  getSessionTimeAgo,
  getSessionDuration,
} from './session'

describe('Session Types and Utilities', () => {
  const mockCompletedSession: Session = {
    id: 'session-1',
    title: 'npm install dependencies',
    status: 'completed',
    startTime: new Date('2025-12-21T10:00:00Z'),
    endTime: new Date('2025-12-21T10:15:00Z'),
    duration: 900000, // 15 minutes in milliseconds
    hasAgent666Config: false,
  }

  const mockActiveSession: Session = {
    id: 'session-2',
    title: 'Running tests',
    status: 'active',
    startTime: new Date('2025-12-21T10:30:00Z'),
    duration: 180000, // 3 minutes
    hasAgent666Config: true,
  }

  describe('Session Type Structure', () => {
    it('validates Session interface structure', () => {
      const session: Session = {
        id: 'test-id',
        title: 'Test Session',
        status: 'pending',
        startTime: new Date(),
        hasAgent666Config: false,
      }

      expect(session.id).toBe('test-id')
      expect(session.title).toBe('Test Session')
      expect(session.status).toBe('pending')
      expect(session.startTime).toBeInstanceOf(Date)
      expect(session.hasAgent666Config).toBe(false)
    })

    it('supports all session statuses', () => {
      const statuses: SessionStatus[] = [
        'active',
        'pending',
        'evaluated',
        'completed',
        'error',
      ]

      statuses.forEach(status => {
        const session: Session = {
          id: `session-${status}`,
          title: `Session ${status}`,
          status,
          startTime: new Date(),
          hasAgent666Config: false,
        }
        expect(session.status).toBe(status)
      })
    })

    it('optional fields can be undefined', () => {
      const session: Session = {
        id: 'test-1',
        title: 'Test',
        status: 'active',
        startTime: new Date(),
        hasAgent666Config: false,
      }

      expect(session.endTime).toBeUndefined()
      expect(session.duration).toBeUndefined()
    })
  })

  describe('SessionFilters interface', () => {
    it('creates filter object', () => {
      const filters: SessionFilters = {
        searchText: 'test',
        status: 'active',
      }

      expect(filters.searchText).toBe('test')
      expect(filters.status).toBe('active')
    })
  })

  describe('formatSessionDuration', () => {
    it('formats duration in MM:SS for short sessions', () => {
      const fifteenMinutes = 900000 // 15 minutes
      expect(formatSessionDuration(fifteenMinutes)).toBe('15:00')
    })

    it('formats duration in HH:MM:SS for long sessions', () => {
      const twoHours = 7200000 // 2 hours
      expect(formatSessionDuration(twoHours)).toBe('2:00:00')
    })

    it('handles zero duration', () => {
      expect(formatSessionDuration(0)).toBe('0:00')
    })

    it('handles one minute', () => {
      expect(formatSessionDuration(60000)).toBe('1:00')
    })

    it('handles 59 seconds', () => {
      const result = formatSessionDuration(59000)
      expect(result).toMatch(/\d+:\d+/)
    })
  })

  describe('getSessionTimeAgo', () => {
    it('returns "just now" for very recent sessions', () => {
      const now = new Date()
      expect(getSessionTimeAgo(now)).toBe('just now')
    })

    it('returns minutes for sessions less than 1 hour old', () => {
      const fiveMinutesAgo = new Date(Date.now() - 5 * 60000)
      const result = getSessionTimeAgo(fiveMinutesAgo)
      expect(result).toMatch(/\d+ min ago/)
    })

    it('returns hours for sessions between 1-24 hours old', () => {
      const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60000)
      const result = getSessionTimeAgo(twoHoursAgo)
      expect(result).toMatch(/\d+ hour/)
    })

    it('returns days for old sessions', () => {
      const twoDaysAgo = new Date(Date.now() - 2 * 24 * 60 * 60000)
      const result = getSessionTimeAgo(twoDaysAgo)
      expect(result).toMatch(/\d+ day/)
    })
  })

  describe('getSessionDuration', () => {
    it('returns provided duration if available', () => {
      const duration = getSessionDuration(mockCompletedSession)
      expect(duration).toBe(900000)
    })

    it('calculates duration from startTime for active sessions', () => {
      const duration = getSessionDuration(mockActiveSession)
      expect(duration).toBeGreaterThanOrEqual(0)
    })

    it('uses endTime if available', () => {
      const session: Session = {
        id: 'test',
        title: 'Test',
        status: 'completed',
        startTime: new Date('2025-12-21T10:00:00Z'),
        endTime: new Date('2025-12-21T10:10:00Z'),
        hasAgent666Config: false,
      }

      const duration = getSessionDuration(session)
      expect(duration).toBeGreaterThan(0)
    })
  })

  describe('Session status meanings', () => {
    it('active means currently running', () => {
      expect(mockActiveSession.status).toBe('active')
    })

    it('completed means finished successfully', () => {
      expect(mockCompletedSession.status).toBe('completed')
    })

    it('error indicates a failed session', () => {
      const errorSession: Session = {
        ...mockCompletedSession,
        status: 'error',
      }
      expect(errorSession.status).toBe('error')
    })

    it('pending means queued/waiting', () => {
      const pendingSession: Session = {
        ...mockCompletedSession,
        status: 'pending',
      }
      expect(pendingSession.status).toBe('pending')
    })

    it('evaluated means completed and evaluated', () => {
      const evaluatedSession: Session = {
        ...mockCompletedSession,
        status: 'evaluated',
      }
      expect(evaluatedSession.status).toBe('evaluated')
    })
  })

  describe('Agent666 Config', () => {
    it('marks sessions using Agent666', () => {
      expect(mockActiveSession.hasAgent666Config).toBe(true)
    })

    it('marks sessions without Agent666', () => {
      expect(mockCompletedSession.hasAgent666Config).toBe(false)
    })
  })
})
