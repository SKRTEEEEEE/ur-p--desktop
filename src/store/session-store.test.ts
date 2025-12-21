import { describe, it, expect, beforeEach } from 'vitest'
import { useSessionStore } from './session-store'
import type { Session } from '@/types/session'

describe('SessionStore - Global Session State Management', () => {
  beforeEach(() => {
    // Reset store state before each test
    useSessionStore.setState({
      sessions: [],
      selectedSessionId: null,
      filters: {},
      isLoading: false,
      error: null,
    })
  })

  describe('Initial State', () => {
    it('has empty sessions array initially', () => {
      const state = useSessionStore.getState()
      expect(state.sessions).toEqual([])
    })

    it('has no selected session initially', () => {
      const state = useSessionStore.getState()
      expect(state.selectedSessionId).toBeNull()
    })

    it('has empty filters initially', () => {
      const state = useSessionStore.getState()
      expect(state.filters).toBeDefined()
    })

    it('is not loading initially', () => {
      const state = useSessionStore.getState()
      expect(state.isLoading).toBe(false)
    })

    it('has no error initially', () => {
      const state = useSessionStore.getState()
      expect(state.error).toBeNull()
    })
  })

  describe('Sessions Management', () => {
    const mockSession: Session = {
      id: 'session-1',
      title: 'Test Session 1',
      status: 'completed',
      startTime: new Date('2025-12-21T10:00:00Z'),
      endTime: new Date('2025-12-21T10:15:00Z'),
      duration: 900000,
      hasAgent666Config: false,
    }

    const mockActiveSession: Session = {
      id: 'session-2',
      title: 'Test Session 2',
      status: 'active',
      startTime: new Date('2025-12-21T11:00:00Z'),
      duration: 300000,
      hasAgent666Config: true,
    }

    it('sets sessions array', () => {
      const { setSessions } = useSessionStore.getState()
      const sessions = [mockSession]

      setSessions(sessions)

      expect(useSessionStore.getState().sessions).toEqual(sessions)
    })

    it('adds a new session', () => {
      const { addSession } = useSessionStore.getState()

      addSession(mockSession)

      expect(useSessionStore.getState().sessions).toHaveLength(1)
    })

    it('retrieves sessions', () => {
      const { setSessions } = useSessionStore.getState()
      const sessions = [mockSession, mockActiveSession]

      setSessions(sessions)

      const state = useSessionStore.getState()
      expect(state.sessions).toHaveLength(2)
    })
  })

  describe('Session Selection', () => {
    const mockSession: Session = {
      id: 'session-1',
      title: 'Test Session',
      status: 'active',
      startTime: new Date(),
      hasAgent666Config: false,
    }

    it('selects a session by ID', () => {
      const { setSessions, selectSession } = useSessionStore.getState()

      setSessions([mockSession])
      selectSession(mockSession.id)

      expect(useSessionStore.getState().selectedSessionId).toBe('session-1')
    })

    it('clears selection when setting to null', () => {
      const { setSessions, selectSession } = useSessionStore.getState()

      setSessions([mockSession])
      selectSession(mockSession.id)
      selectSession(null)

      expect(useSessionStore.getState().selectedSessionId).toBeNull()
    })

    it('gets selected session', () => {
      const { setSessions, selectSession } = useSessionStore.getState()

      setSessions([mockSession])
      selectSession(mockSession.id)

      const state = useSessionStore.getState()
      expect(state.selectedSessionId).toBe(mockSession.id)
    })
  })

  describe('Loading State', () => {
    it('sets loading to true', () => {
      const { setLoading } = useSessionStore.getState()

      setLoading(true)

      expect(useSessionStore.getState().isLoading).toBe(true)
    })

    it('sets loading to false', () => {
      const { setLoading } = useSessionStore.getState()

      setLoading(true)
      setLoading(false)

      expect(useSessionStore.getState().isLoading).toBe(false)
    })
  })

  describe('Error Handling', () => {
    it('sets error message', () => {
      const { setError } = useSessionStore.getState()

      setError('Test error')

      expect(useSessionStore.getState().error).toBe('Test error')
    })

    it('clears error', () => {
      const { setError } = useSessionStore.getState()

      setError('Test error')
      setError(null)

      expect(useSessionStore.getState().error).toBeNull()
    })
  })

  describe('Filtering', () => {
    it('supports filters in state', () => {
      const state = useSessionStore.getState()
      expect(state.filters).toBeDefined()
    })
  })

  describe('Store Actions', () => {
    const mockSession: Session = {
      id: 'session-1',
      title: 'Test',
      status: 'pending',
      startTime: new Date(),
      hasAgent666Config: false,
    }

    it('provides getState method', () => {
      const state = useSessionStore.getState()

      expect(state).toBeDefined()
      expect(state.sessions).toBeDefined()
      expect(state.selectedSessionId).toBeDefined()
    })

    it('provides setState method', () => {
      useSessionStore.setState({ sessions: [mockSession] })

      expect(useSessionStore.getState().sessions).toEqual([mockSession])
    })
  })

  describe('Complex Workflows', () => {
    const mockSessions: Session[] = [
      {
        id: 'session-1',
        title: 'Session 1',
        status: 'completed',
        startTime: new Date(),
        hasAgent666Config: false,
      },
      {
        id: 'session-2',
        title: 'Session 2',
        status: 'active',
        startTime: new Date(),
        hasAgent666Config: true,
      },
    ]

    it('manages full session workflow', () => {
      const { setSessions, selectSession } = useSessionStore.getState()

      setSessions(mockSessions)
      selectSession(mockSessions[0].id)

      const state = useSessionStore.getState()
      expect(state.sessions).toHaveLength(2)
      expect(state.selectedSessionId).toBe('session-1')
    })
  })
})
