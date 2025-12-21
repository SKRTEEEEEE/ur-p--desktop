import { describe, it, expect } from 'vitest'
import type { Session, SessionStatus, SessionsFilter } from './session'
import {
  formatSessionDuration,
  getSessionTimeAgo,
  filterSessions,
  sortSessionsByDate,
  isSessionActive,
} from './session'

describe('Session Types and Utilities - TDD Red', () => {
  const mockCompletedSession: Session = {
    id: 'session-1',
    title: 'npm install dependencies',
    status: 'completed',
    startTime: new Date('2025-12-21T10:00:00Z'),
    endTime: new Date('2025-12-21T10:15:00Z'),
    duration: 900, // 15 minutes
    hasAgent666Config: false,
  }

  const mockActiveSession: Session = {
    id: 'session-2',
    title: 'Running tests',
    status: 'active',
    startTime: new Date('2025-12-21T10:30:00Z'),
    duration: 180, // 3 minutes so far
    hasAgent666Config: true,
  }

  describe('Session Type Structure', () => {
    it('validates Session interface structure', () => {
      // TDD Red: Session should have required fields
      const session: Session = {
        id: 'test-id',
        title: 'Test Session',
        status: 'pending',
        startTime: new Date(),
        duration: 0,
        hasAgent666Config: false,
      }

      expect(session.id).toBe('test-id')
      expect(session.title).toBe('Test Session')
      expect(session.status).toBe('pending')
      expect(session.startTime).toBeInstanceOf(Date)
      expect(session.duration).toBe(0)
      expect(session.hasAgent666Config).toBe(false)
    })

    it('allows optional endTime for active sessions', () => {
      // TDD Red: endTime should be optional
      const activeSession: Session = {
        id: 'active-1',
        title: 'Active',
        status: 'active',
        startTime: new Date(),
        duration: 60,
        hasAgent666Config: false,
        // endTime is optional
      }

      expect(activeSession.endTime).toBeUndefined()
    })

    it('requires endTime for completed sessions (type check)', () => {
      // TDD Red: Completed sessions should have endTime
      const completedSession: Session = {
        id: 'completed-1',
        title: 'Completed',
        status: 'completed',
        startTime: new Date(),
        endTime: new Date(),
        duration: 100,
        hasAgent666Config: false,
      }

      expect(completedSession.endTime).toBeInstanceOf(Date)
    })
  })

  describe('SessionStatus Type', () => {
    it('accepts "active" as valid status', () => {
      // TDD Red: Should allow active status
      const status: SessionStatus = 'active'
      expect(status).toBe('active')
    })

    it('accepts "completed" as valid status', () => {
      // TDD Red: Should allow completed status
      const status: SessionStatus = 'completed'
      expect(status).toBe('completed')
    })

    it('accepts "error" as valid status', () => {
      // TDD Red: Should allow error status
      const status: SessionStatus = 'error'
      expect(status).toBe('error')
    })

    it('accepts "pending" as valid status', () => {
      // TDD Red: Should allow pending status
      const status: SessionStatus = 'pending'
      expect(status).toBe('pending')
    })
  })

  describe('formatSessionDuration', () => {
    it('formats seconds into MM:SS for durations under 1 hour', () => {
      // TDD Red: 15 minutes = "15:00"
      expect(formatSessionDuration(900)).toBe('15:00')
    })

    it('formats seconds into HH:MM:SS for durations over 1 hour', () => {
      // TDD Red: 2 hours 1 minute = "2:01:00"
      expect(formatSessionDuration(7260)).toBe('2:01:00')
    })

    it('pads single digit minutes and seconds', () => {
      // TDD Red: 5 seconds = "00:05"
      expect(formatSessionDuration(5)).toBe('00:05')

      // TDD Red: 65 seconds = "01:05"
      expect(formatSessionDuration(65)).toBe('01:05')
    })

    it('handles zero duration', () => {
      // TDD Red: 0 seconds = "00:00"
      expect(formatSessionDuration(0)).toBe('00:00')
    })

    it('handles very long durations', () => {
      // TDD Red: 10 hours = "10:00:00"
      expect(formatSessionDuration(36000)).toBe('10:00:00')
    })
  })

  describe('getSessionTimeAgo', () => {
    it('returns "X min ago" for sessions within last hour', () => {
      // TDD Red: Session from 30 minutes ago
      const thirtyMinAgo = new Date(Date.now() - 30 * 60 * 1000)

      expect(getSessionTimeAgo(thirtyMinAgo)).toMatch(/\d+ min ago/)
    })

    it('returns "X hours ago" for sessions within last day', () => {
      // TDD Red: Session from 3 hours ago
      const threeHoursAgo = new Date(Date.now() - 3 * 60 * 60 * 1000)

      expect(getSessionTimeAgo(threeHoursAgo)).toMatch(/\d+ hours? ago/)
    })

    it('returns "X days ago" for older sessions', () => {
      // TDD Red: Session from 2 days ago
      const twoDaysAgo = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)

      expect(getSessionTimeAgo(twoDaysAgo)).toMatch(/\d+ days? ago/)
    })

    it('returns "just now" for very recent sessions', () => {
      // TDD Red: Session from 10 seconds ago
      const justNow = new Date(Date.now() - 10 * 1000)

      expect(getSessionTimeAgo(justNow)).toBe('just now')
    })

    it('handles singular vs plural correctly', () => {
      // TDD Red: "1 min ago" not "1 mins ago"
      const oneMinAgo = new Date(Date.now() - 60 * 1000)
      expect(getSessionTimeAgo(oneMinAgo)).toBe('1 min ago')

      // TDD Red: "1 hour ago" not "1 hours ago"
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000)
      expect(getSessionTimeAgo(oneHourAgo)).toBe('1 hour ago')
    })
  })

  describe('isSessionActive', () => {
    it('returns true for sessions with "active" status', () => {
      // TDD Red: Active sessions should return true
      expect(isSessionActive(mockActiveSession)).toBe(true)
    })

    it('returns false for completed sessions', () => {
      // TDD Red: Completed sessions should return false
      expect(isSessionActive(mockCompletedSession)).toBe(false)
    })

    it('returns false for error sessions', () => {
      // TDD Red: Error sessions should return false
      const errorSession: Session = {
        ...mockCompletedSession,
        status: 'error',
      }

      expect(isSessionActive(errorSession)).toBe(false)
    })

    it('returns false for pending sessions', () => {
      // TDD Red: Pending sessions should return false
      const pendingSession: Session = {
        ...mockCompletedSession,
        status: 'pending',
      }

      expect(isSessionActive(pendingSession)).toBe(false)
    })
  })

  describe('filterSessions', () => {
    const sessions: Session[] = [
      mockCompletedSession,
      mockActiveSession,
      {
        id: 'session-3',
        title: 'git commit changes',
        status: 'completed',
        startTime: new Date('2025-12-21T09:00:00Z'),
        endTime: new Date('2025-12-21T09:05:00Z'),
        duration: 300,
        hasAgent666Config: false,
      },
    ]

    it('filters by search text in title', () => {
      // TDD Red: Should find sessions matching search
      const filter: SessionsFilter = { searchText: 'npm' }

      const result = filterSessions(sessions, filter)

      expect(result).toHaveLength(1)
      expect(result[0].title).toContain('npm')
    })

    it('filters case-insensitively', () => {
      // TDD Red: Search should be case-insensitive
      const filter: SessionsFilter = { searchText: 'NPM' }

      const result = filterSessions(sessions, filter)

      expect(result).toHaveLength(1)
      expect(result[0].title).toContain('npm')
    })

    it('filters by status', () => {
      // TDD Red: Should filter by status
      const filter: SessionsFilter = { status: 'active' }

      const result = filterSessions(sessions, filter)

      expect(result).toHaveLength(1)
      expect(result[0].status).toBe('active')
    })

    it('filters by Agent666 config', () => {
      // TDD Red: Should filter Agent666 sessions
      const filter: SessionsFilter = { hasAgent666Config: true }

      const result = filterSessions(sessions, filter)

      expect(result).toHaveLength(1)
      expect(result[0].hasAgent666Config).toBe(true)
    })

    it('combines multiple filters with AND logic', () => {
      // TDD Red: All filters should apply together
      const filter: SessionsFilter = {
        searchText: 'test',
        status: 'active',
      }

      const result = filterSessions(sessions, filter)

      expect(result.every(s => s.status === 'active')).toBe(true)
      expect(result.every(s => s.title.toLowerCase().includes('test'))).toBe(
        true
      )
    })

    it('returns all sessions when no filters applied', () => {
      // TDD Red: Empty filter should return all
      const filter: SessionsFilter = {}

      const result = filterSessions(sessions, filter)

      expect(result).toHaveLength(sessions.length)
    })

    it('returns empty array when no matches', () => {
      // TDD Red: No matches should return empty
      const filter: SessionsFilter = { searchText: 'nonexistent' }

      const result = filterSessions(sessions, filter)

      expect(result).toHaveLength(0)
    })
  })

  describe('sortSessionsByDate', () => {
    const sessions: Session[] = [
      {
        id: '1',
        title: 'First',
        status: 'completed',
        startTime: new Date('2025-12-21T08:00:00Z'),
        endTime: new Date('2025-12-21T08:10:00Z'),
        duration: 600,
        hasAgent666Config: false,
      },
      {
        id: '2',
        title: 'Second',
        status: 'active',
        startTime: new Date('2025-12-21T10:00:00Z'),
        duration: 120,
        hasAgent666Config: false,
      },
      {
        id: '3',
        title: 'Third',
        status: 'completed',
        startTime: new Date('2025-12-21T09:00:00Z'),
        endTime: new Date('2025-12-21T09:15:00Z'),
        duration: 900,
        hasAgent666Config: false,
      },
    ]

    it('sorts sessions by start time descending (newest first)', () => {
      // TDD Red: Should sort newest to oldest
      const sorted = sortSessionsByDate(sessions, 'desc')

      expect(sorted[0].title).toBe('Second') // 10:00
      expect(sorted[1].title).toBe('Third') // 09:00
      expect(sorted[2].title).toBe('First') // 08:00
    })

    it('sorts sessions by start time ascending (oldest first)', () => {
      // TDD Red: Should sort oldest to newest
      const sorted = sortSessionsByDate(sessions, 'asc')

      expect(sorted[0].title).toBe('First') // 08:00
      expect(sorted[1].title).toBe('Third') // 09:00
      expect(sorted[2].title).toBe('Second') // 10:00
    })

    it('defaults to descending order', () => {
      // TDD Red: No order specified should default to desc
      const sorted = sortSessionsByDate(sessions)

      expect(sorted[0].title).toBe('Second') // Newest
    })

    it('does not mutate original array', () => {
      // TDD Red: Should return new array
      const original = [...sessions]
      const sorted = sortSessionsByDate(sessions, 'desc')

      expect(sessions).toEqual(original) // Original unchanged
      expect(sorted).not.toBe(sessions) // Different array reference
    })

    it('handles empty array', () => {
      // TDD Red: Empty input should return empty output
      const sorted = sortSessionsByDate([], 'desc')

      expect(sorted).toHaveLength(0)
    })

    it('handles single session', () => {
      // TDD Red: Single item should return as-is
      const sorted = sortSessionsByDate([sessions[0]], 'desc')

      expect(sorted).toHaveLength(1)
      expect(sorted[0]).toEqual(sessions[0])
    })
  })

  describe('Session Mock Data Structure', () => {
    it('generates realistic mock sessions', () => {
      // TDD Red: Mock generator should exist
      const mockSessions = generateMockSessions(5)

      expect(mockSessions).toHaveLength(5)
      expect(mockSessions[0]).toHaveProperty('id')
      expect(mockSessions[0]).toHaveProperty('title')
      expect(mockSessions[0]).toHaveProperty('status')
    })

    it('includes one active session in mocks', () => {
      // TDD Red: Should have at least one active
      const mockSessions = generateMockSessions(10)

      const activeSessions = mockSessions.filter(s => s.status === 'active')
      expect(activeSessions.length).toBeGreaterThanOrEqual(1)
    })

    it('includes mix of Agent666 and regular sessions', () => {
      // TDD Red: Should have variety
      const mockSessions = generateMockSessions(10)

      const agent666Sessions = mockSessions.filter(s => s.hasAgent666Config)
      const regularSessions = mockSessions.filter(s => !s.hasAgent666Config)

      expect(agent666Sessions.length).toBeGreaterThan(0)
      expect(regularSessions.length).toBeGreaterThan(0)
    })

    it('generates realistic session titles', () => {
      // TDD Red: Titles should look like real CLI commands
      const mockSessions = generateMockSessions(5)

      mockSessions.forEach(session => {
        expect(session.title).toMatch(
          /npm|git|tauri|cargo|test|build|install|commit/i
        )
      })
    })

    it('generates varied durations', () => {
      // TDD Red: Sessions should have different durations
      const mockSessions = generateMockSessions(10)

      const durations = mockSessions.map(s => s.duration)
      const uniqueDurations = new Set(durations)

      expect(uniqueDurations.size).toBeGreaterThan(1)
    })

    it('generates chronological start times', () => {
      // TDD Red: More recent sessions should have later times
      const mockSessions = generateMockSessions(5)

      const sorted = sortSessionsByDate(mockSessions, 'desc')
      expect(sorted[0].startTime.getTime()).toBeGreaterThan(
        sorted[sorted.length - 1].startTime.getTime()
      )
    })
  })
})

// TDD Red: These functions will need to be implemented
declare function generateMockSessions(count: number): Session[]
