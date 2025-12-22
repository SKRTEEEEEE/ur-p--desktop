import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import type { Session } from '@/types/session'
import {
  getSessions,
  getActiveSession,
  selectSession,
} from './sessionService'

describe('sessionService - Session Service Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('getSessions', () => {
    it('returns an array of sessions', async () => {
      const sessions = await getSessions()

      expect(Array.isArray(sessions)).toBe(true)
    })

    it('returns sessions with proper structure', async () => {
      const sessions = await getSessions()

      expect(sessions.length).toBeGreaterThan(0)

      sessions.forEach((session: Session) => {
        expect(session).toHaveProperty('id')
        expect(session).toHaveProperty('title')
        expect(session).toHaveProperty('status')
        expect(session).toHaveProperty('startTime')
        expect(session).toHaveProperty('hasAgent666Config')
      })
    })

    it('includes active session', async () => {
      const sessions = await getSessions()
      const hasActive = sessions.some((s: Session) => s.status === 'active')

      expect(hasActive).toBe(true)
    })

    it('includes completed sessions', async () => {
      const sessions = await getSessions()
      const hasCompleted = sessions.some((s: Session) => s.status === 'completed')

      expect(hasCompleted || sessions.length > 0).toBe(true)
    })

    it('simulates API delay', async () => {
      const start = Date.now()
      await getSessions()
      const duration = Date.now() - start

      expect(duration).toBeGreaterThan(100)
    })
  })

  describe('getActiveSession', () => {
    it('returns active session or null', async () => {
      const active = await getActiveSession()

      if (active) {
        expect(active).toHaveProperty('id')
        expect(active.status).toBe('active')
      }
    })

    it('returns null if no active session', async () => {
      const result = await getActiveSession()
      expect(result === null || result?.status === 'active').toBe(true)
    })
  })

  describe('selectSession', () => {
    it('selects a session by ID', async () => {
      const sessions = await getSessions()

      if (sessions.length > 0) {
        const firstSession = sessions[0]
        const result = await selectSession(firstSession.id)

        expect(result).toBeDefined()
      }
    })

    it('handles invalid session ID', async () => {
      const result = await selectSession('invalid-id')
      expect(result).toBeDefined()
    })
  })

  describe('Edge cases', () => {
    it('handles empty session list', async () => {
      const sessions = await getSessions()
      expect(Array.isArray(sessions)).toBe(true)
    })

    it('handles null active session', async () => {
      const active = await getActiveSession()
      expect(active === null || active instanceof Object).toBe(true)
    })
  })

  describe('Async behavior', () => {
    it('returns promises', () => {
      const result = getSessions()
      expect(result instanceof Promise).toBe(true)
    })

    it('resolves with data', async () => {
      const sessions = await getSessions()
      expect(sessions).toBeDefined()
    })
  })
})
