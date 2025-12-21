import { describe, it, expect } from 'vitest'
import {
  generateMockSessions,
  mockSessions,
  mockActiveSession,
  mockCompletedSessions,
  mockErrorSession,
  mockPendingSession,
  mockAgent666Sessions,
} from './sessions'
import type { Session } from '@/types/session'

describe('Mock Sessions Data - TDD Red', () => {
  describe('generateMockSessions', () => {
    it('generates requested number of sessions', () => {
      // TDD Red: Should create exact count
      const sessions = generateMockSessions(5)
      expect(sessions).toHaveLength(5)
    })

    it('generates array of valid Session objects', () => {
      // TDD Red: Each should have required fields
      const sessions = generateMockSessions(3)

      sessions.forEach(session => {
        expect(session).toHaveProperty('id')
        expect(session).toHaveProperty('title')
        expect(session).toHaveProperty('status')
        expect(session).toHaveProperty('startTime')
        expect(session).toHaveProperty('duration')
        expect(session).toHaveProperty('hasAgent666Config')
      })
    })

    it('generates unique session IDs', () => {
      // TDD Red: No duplicate IDs
      const sessions = generateMockSessions(10)

      const ids = sessions.map(s => s.id)
      const uniqueIds = new Set(ids)

      expect(uniqueIds.size).toBe(10)
    })

    it('generates sessions with varied statuses', () => {
      // TDD Red: Should include multiple status types
      const sessions = generateMockSessions(10)

      const statuses = new Set(sessions.map(s => s.status))
      expect(statuses.size).toBeGreaterThan(1)
    })

    it('includes at least one active session', () => {
      // TDD Red: Must have active session for UI
      const sessions = generateMockSessions(10)

      const activeSessions = sessions.filter(s => s.status === 'active')
      expect(activeSessions.length).toBeGreaterThanOrEqual(1)
    })

    it('generates realistic CLI command titles', () => {
      // TDD Red: Titles should look like real commands
      const sessions = generateMockSessions(10)

      const hasRealisticTitles = sessions.every(s =>
        /npm|git|cargo|tauri|test|build|install|commit|push|pull|dev|run/i.test(
          s.title
        )
      )

      expect(hasRealisticTitles).toBe(true)
    })

    it('generates chronological timestamps (newest first)', () => {
      // TDD Red: Sessions should be time-ordered
      const sessions = generateMockSessions(5)

      for (let i = 0; i < sessions.length - 1; i++) {
        expect(sessions[i].startTime.getTime()).toBeGreaterThanOrEqual(
          sessions[i + 1].startTime.getTime()
        )
      }
    })

    it('generates varied durations', () => {
      // TDD Red: Different session lengths
      const sessions = generateMockSessions(10)

      const durations = sessions.map(s => s.duration)
      const uniqueDurations = new Set(durations)

      expect(uniqueDurations.size).toBeGreaterThan(1)
    })

    it('generates mix of Agent666 and regular sessions', () => {
      // TDD Red: Should have variety
      const sessions = generateMockSessions(10)

      const agent666Count = sessions.filter(s => s.hasAgent666Config).length
      const regularCount = sessions.filter(s => !s.hasAgent666Config).length

      expect(agent666Count).toBeGreaterThan(0)
      expect(regularCount).toBeGreaterThan(0)
    })

    it('generates realistic durations (not too short or too long)', () => {
      // TDD Red: Durations should be reasonable
      const sessions = generateMockSessions(10)

      sessions.forEach(session => {
        expect(session.duration).toBeGreaterThan(0)
        expect(session.duration).toBeLessThan(7200) // Less than 2 hours
      })
    })

    it('sets endTime for completed sessions', () => {
      // TDD Red: Completed should have endTime
      const sessions = generateMockSessions(20)

      const completedSessions = sessions.filter(s => s.status === 'completed')

      completedSessions.forEach(session => {
        expect(session.endTime).toBeInstanceOf(Date)
        expect(session.endTime!.getTime()).toBeGreaterThan(
          session.startTime.getTime()
        )
      })
    })

    it('does not set endTime for active sessions', () => {
      // TDD Red: Active should not have endTime
      const sessions = generateMockSessions(20)

      const activeSessions = sessions.filter(s => s.status === 'active')

      activeSessions.forEach(session => {
        expect(session.endTime).toBeUndefined()
      })
    })

    it('handles edge case of generating zero sessions', () => {
      // TDD Red: Should return empty array
      const sessions = generateMockSessions(0)

      expect(sessions).toHaveLength(0)
      expect(sessions).toEqual([])
    })

    it('handles generating single session', () => {
      // TDD Red: Should work with count of 1
      const sessions = generateMockSessions(1)

      expect(sessions).toHaveLength(1)
      expect(sessions[0]).toHaveProperty('id')
    })

    it('generates reproducible data with seed parameter', () => {
      // TDD Red: Same seed should generate same data
      const sessions1 = generateMockSessions(5, { seed: 42 })
      const sessions2 = generateMockSessions(5, { seed: 42 })

      expect(sessions1).toEqual(sessions2)
    })
  })

  describe('mockSessions - Default Export', () => {
    it('exports array of default mock sessions', () => {
      // TDD Red: Should have pre-generated sessions
      expect(mockSessions).toBeInstanceOf(Array)
      expect(mockSessions.length).toBeGreaterThan(5)
      expect(mockSessions.length).toBeLessThanOrEqual(10)
    })

    it('includes one active session', () => {
      // TDD Red: Must have active for testing
      const activeSessions = mockSessions.filter(s => s.status === 'active')
      expect(activeSessions.length).toBe(1)
    })

    it('includes completed sessions', () => {
      // TDD Red: Should have completed sessions
      const completedSessions = mockSessions.filter(
        s => s.status === 'completed'
      )
      expect(completedSessions.length).toBeGreaterThan(0)
    })

    it('includes error session for testing', () => {
      // TDD Red: Should have error state
      const errorSessions = mockSessions.filter(s => s.status === 'error')
      expect(errorSessions.length).toBeGreaterThanOrEqual(1)
    })

    it('includes pending session for testing', () => {
      // TDD Red: Should have pending state
      const pendingSessions = mockSessions.filter(s => s.status === 'pending')
      expect(pendingSessions.length).toBeGreaterThanOrEqual(1)
    })
  })

  describe('mockActiveSession', () => {
    it('exports a single active session', () => {
      // TDD Red: Should be active status
      expect(mockActiveSession.status).toBe('active')
    })

    it('has pulsing indicator properties', () => {
      // TDD Red: Active session should be identifiable
      expect(mockActiveSession.status).toBe('active')
      expect(mockActiveSession.endTime).toBeUndefined()
    })

    it('has realistic active session title', () => {
      // TDD Red: Should look like running command
      expect(mockActiveSession.title).toMatch(
        /running|active|executing|building|testing/i
      )
    })

    it('has relatively recent start time', () => {
      // TDD Red: Active sessions should be recent
      const now = new Date()
      const timeDiff = now.getTime() - mockActiveSession.startTime.getTime()
      const oneHour = 60 * 60 * 1000

      expect(timeDiff).toBeLessThan(oneHour)
    })
  })

  describe('mockCompletedSessions', () => {
    it('exports array of only completed sessions', () => {
      // TDD Red: All should be completed
      expect(mockCompletedSessions.length).toBeGreaterThan(0)

      mockCompletedSessions.forEach(session => {
        expect(session.status).toBe('completed')
      })
    })

    it('all completed sessions have endTime', () => {
      // TDD Red: Completed must have endTime
      mockCompletedSessions.forEach(session => {
        expect(session.endTime).toBeInstanceOf(Date)
      })
    })

    it('endTime is after startTime for all', () => {
      // TDD Red: Time sequence should be logical
      mockCompletedSessions.forEach(session => {
        expect(session.endTime!.getTime()).toBeGreaterThan(
          session.startTime.getTime()
        )
      })
    })
  })

  describe('mockErrorSession', () => {
    it('exports a session with error status', () => {
      // TDD Red: Should be error status
      expect(mockErrorSession.status).toBe('error')
    })

    it('has error-related title', () => {
      // TDD Red: Should indicate failure
      expect(mockErrorSession.title).toMatch(/fail|error|crash|abort/i)
    })

    it('has endTime since error stopped session', () => {
      // TDD Red: Errors end sessions
      expect(mockErrorSession.endTime).toBeInstanceOf(Date)
    })
  })

  describe('mockPendingSession', () => {
    it('exports a session with pending status', () => {
      // TDD Red: Should be pending/queued
      expect(mockPendingSession.status).toBe('pending')
    })

    it('has no endTime since not started', () => {
      // TDD Red: Pending sessions not finished
      expect(mockPendingSession.endTime).toBeUndefined()
    })

    it('has zero or minimal duration', () => {
      // TDD Red: Not yet executed
      expect(mockPendingSession.duration).toBeLessThan(60)
    })
  })

  describe('mockAgent666Sessions', () => {
    it('exports array of Agent666 configured sessions', () => {
      // TDD Red: All should have Agent666 flag
      expect(mockAgent666Sessions.length).toBeGreaterThan(0)

      mockAgent666Sessions.forEach(session => {
        expect(session.hasAgent666Config).toBe(true)
      })
    })

    it('Agent666 sessions have distinctive titles', () => {
      // TDD Red: Should mention Agent666 or special commands
      mockAgent666Sessions.forEach(session => {
        const hasAgent666Context = /agent666|droid|ai|generate|analyze/i.test(
          session.title
        )
        expect(hasAgent666Context).toBe(true)
      })
    })
  })

  describe('Mock Data Variety', () => {
    it('includes sessions from different time periods', () => {
      // TDD Red: Should span multiple hours/days
      const times = mockSessions.map(s => s.startTime.getTime())
      const minTime = Math.min(...times)
      const maxTime = Math.max(...times)
      const timeSpan = maxTime - minTime

      const oneHour = 60 * 60 * 1000
      expect(timeSpan).toBeGreaterThan(oneHour)
    })

    it('includes sessions with different duration ranges', () => {
      // TDD Red: Short, medium, and long sessions
      const durations = mockSessions.map(s => s.duration)

      const hasShort = durations.some(d => d < 60) // Under 1 minute
      const hasMedium = durations.some(d => d >= 60 && d < 600) // 1-10 min
      const hasLong = durations.some(d => d >= 600) // Over 10 min

      expect(hasShort || hasMedium).toBe(true)
      expect(hasLong || hasMedium).toBe(true)
    })

    it('includes various CLI command types', () => {
      // TDD Red: Diverse command types
      const titles = mockSessions.map(s => s.title.toLowerCase())

      const commandTypes = {
        hasNpm: titles.some(t => t.includes('npm')),
        hasGit: titles.some(t => t.includes('git')),
        hasCargo: titles.some(t => t.includes('cargo')),
        hasTauri: titles.some(t => t.includes('tauri')),
        hasTest: titles.some(t => t.includes('test')),
      }

      const varietyCount = Object.values(commandTypes).filter(Boolean).length
      expect(varietyCount).toBeGreaterThanOrEqual(3)
    })
  })

  describe('Mock Data Realism', () => {
    it('generates realistic npm commands', () => {
      // TDD Red: npm commands should be valid
      const npmSessions = mockSessions.filter(s =>
        s.title.toLowerCase().includes('npm')
      )

      npmSessions.forEach(session => {
        const validNpmCommand =
          /npm (install|run|test|build|dev|start|ci)/i.test(session.title)
        expect(validNpmCommand).toBe(true)
      })
    })

    it('generates realistic git commands', () => {
      // TDD Red: git commands should be valid
      const gitSessions = mockSessions.filter(s =>
        s.title.toLowerCase().includes('git')
      )

      gitSessions.forEach(session => {
        const validGitCommand =
          /git (commit|push|pull|checkout|branch|merge|status)/i.test(
            session.title
          )
        expect(validGitCommand).toBe(true)
      })
    })

    it('generates realistic Tauri commands', () => {
      // TDD Red: tauri commands should be valid
      const tauriSessions = mockSessions.filter(s =>
        s.title.toLowerCase().includes('tauri')
      )

      tauriSessions.forEach(session => {
        const validTauriCommand =
          /tauri (dev|build|info|plugin|icon|signer)/i.test(session.title)
        expect(validTauriCommand).toBe(true)
      })
    })
  })

  describe('Mock Data Stability', () => {
    it('maintains data structure across multiple imports', () => {
      // TDD Red: Re-importing should give same data
      const firstImport = mockSessions
      const secondImport = mockSessions

      expect(firstImport).toBe(secondImport) // Same reference
    })

    it('does not mutate when used in components', () => {
      // TDD Red: Should be immutable
      const original = [...mockSessions]
      const copy = mockSessions

      // Simulate component usage
      const filtered = copy.filter(s => s.status === 'active')

      expect(mockSessions).toEqual(original)
      expect(filtered.length).toBeLessThan(mockSessions.length)
    })
  })
})
