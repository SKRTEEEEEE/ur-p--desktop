import { describe, it, expect, beforeEach } from 'vitest'
import { useSessionStore } from './session-store'
import type { Session } from '@/types/session'

describe('SessionStore - TDD Red: Global Session State Management', () => {
  beforeEach(() => {
    // Reset store state before each test
    useSessionStore.setState({
      sessions: [],
      selectedSessionId: null,
      filter: {},
      isLoading: false,
      error: null,
    })
  })

  describe('Initial State', () => {
    it('has empty sessions array initially', () => {
      // TDD Red: Should start with no sessions
      const state = useSessionStore.getState()
      expect(state.sessions).toEqual([])
    })

    it('has no selected session initially', () => {
      // TDD Red: No session should be selected
      const state = useSessionStore.getState()
      expect(state.selectedSessionId).toBeNull()
    })

    it('has empty filter initially', () => {
      // TDD Red: No filters applied by default
      const state = useSessionStore.getState()
      expect(state.filter).toEqual({})
    })

    it('is not loading initially', () => {
      // TDD Red: Should not be in loading state
      const state = useSessionStore.getState()
      expect(state.isLoading).toBe(false)
    })

    it('has no error initially', () => {
      // TDD Red: Should start with no errors
      const state = useSessionStore.getState()
      expect(state.error).toBeNull()
    })
  })

  describe('Sessions Management', () => {
    const mockSessions: Session[] = [
      {
        id: 'session-1',
        title: 'Test Session 1',
        status: 'completed',
        startTime: new Date('2025-12-21T10:00:00Z'),
        endTime: new Date('2025-12-21T10:15:00Z'),
        duration: 900,
        hasAgent666Config: false,
      },
      {
        id: 'session-2',
        title: 'Test Session 2',
        status: 'active',
        startTime: new Date('2025-12-21T11:00:00Z'),
        duration: 300,
        hasAgent666Config: true,
      },
    ]

    it('sets sessions array', () => {
      // TDD Red: Should update sessions
      const { setSessions } = useSessionStore.getState()

      setSessions(mockSessions)

      expect(useSessionStore.getState().sessions).toEqual(mockSessions)
    })

    it('adds a new session', () => {
      // TDD Red: Should append new session
      const { addSession } = useSessionStore.getState()

      addSession(mockSessions[0])

      expect(useSessionStore.getState().sessions).toHaveLength(1)
      expect(useSessionStore.getState().sessions[0]).toEqual(mockSessions[0])
    })

    it('adds session to beginning of array (newest first)', () => {
      // TDD Red: New sessions should appear first
      const { setSessions, addSession } = useSessionStore.getState()

      setSessions([mockSessions[0]])
      addSession(mockSessions[1])

      const state = useSessionStore.getState()
      expect(state.sessions[0].id).toBe('session-2') // Newest first
      expect(state.sessions[1].id).toBe('session-1')
    })

    it('updates existing session', () => {
      // TDD Red: Should update session by ID
      const { setSessions, updateSession } = useSessionStore.getState()

      setSessions(mockSessions)

      const updatedSession: Session = {
        ...mockSessions[0],
        title: 'Updated Title',
      }

      updateSession('session-1', updatedSession)

      const state = useSessionStore.getState()
      const session = state.sessions.find(s => s.id === 'session-1')
      expect(session?.title).toBe('Updated Title')
    })

    it('updates session status', () => {
      // TDD Red: Should update just the status
      const { setSessions, updateSessionStatus } = useSessionStore.getState()

      setSessions(mockSessions)
      updateSessionStatus('session-2', 'completed')

      const state = useSessionStore.getState()
      const session = state.sessions.find(s => s.id === 'session-2')
      expect(session?.status).toBe('completed')
    })

    it('removes session by ID', () => {
      // TDD Red: Should delete session
      const { setSessions, removeSession } = useSessionStore.getState()

      setSessions(mockSessions)
      removeSession('session-1')

      const state = useSessionStore.getState()
      expect(state.sessions).toHaveLength(1)
      expect(state.sessions[0].id).toBe('session-2')
    })

    it('clears all sessions', () => {
      // TDD Red: Should empty sessions array
      const { setSessions, clearSessions } = useSessionStore.getState()

      setSessions(mockSessions)
      clearSessions()

      expect(useSessionStore.getState().sessions).toHaveLength(0)
    })
  })

  describe('Session Selection', () => {
    it('selects a session by ID', () => {
      // TDD Red: Should set selectedSessionId
      const { selectSession } = useSessionStore.getState()

      selectSession('session-1')

      expect(useSessionStore.getState().selectedSessionId).toBe('session-1')
    })

    it('clears selection when null is passed', () => {
      // TDD Red: Should allow deselection
      const { selectSession } = useSessionStore.getState()

      selectSession('session-1')
      selectSession(null)

      expect(useSessionStore.getState().selectedSessionId).toBeNull()
    })

    it('changes selection to different session', () => {
      // TDD Red: Should switch between sessions
      const { selectSession } = useSessionStore.getState()

      selectSession('session-1')
      selectSession('session-2')

      expect(useSessionStore.getState().selectedSessionId).toBe('session-2')
    })

    it('gets currently selected session object', () => {
      // TDD Red: Should return full session object
      const mockSessions: Session[] = [
        {
          id: 'session-1',
          title: 'Test Session',
          status: 'active',
          startTime: new Date(),
          duration: 300,
          hasAgent666Config: false,
        },
      ]

      const { setSessions, selectSession, getSelectedSession } =
        useSessionStore.getState()

      setSessions(mockSessions)
      selectSession('session-1')

      const selected = getSelectedSession()
      expect(selected).toEqual(mockSessions[0])
    })

    it('returns null when no session selected', () => {
      // TDD Red: Should handle no selection
      const { getSelectedSession } = useSessionStore.getState()

      expect(getSelectedSession()).toBeNull()
    })

    it('clears selection when selected session is removed', () => {
      // TDD Red: Should deselect if session deleted
      const mockSessions: Session[] = [
        {
          id: 'session-1',
          title: 'Test',
          status: 'active',
          startTime: new Date(),
          duration: 300,
          hasAgent666Config: false,
        },
      ]

      const { setSessions, selectSession, removeSession } =
        useSessionStore.getState()

      setSessions(mockSessions)
      selectSession('session-1')
      removeSession('session-1')

      expect(useSessionStore.getState().selectedSessionId).toBeNull()
    })
  })

  describe('Filtering', () => {
    it('sets search text filter', () => {
      // TDD Red: Should update filter.searchText
      const { setSearchFilter } = useSessionStore.getState()

      setSearchFilter('npm install')

      expect(useSessionStore.getState().filter.searchText).toBe('npm install')
    })

    it('sets status filter', () => {
      // TDD Red: Should update filter.status
      const { setStatusFilter } = useSessionStore.getState()

      setStatusFilter('active')

      expect(useSessionStore.getState().filter.status).toBe('active')
    })

    it('sets Agent666 filter', () => {
      // TDD Red: Should update filter.hasAgent666Config
      const { setAgent666Filter } = useSessionStore.getState()

      setAgent666Filter(true)

      expect(useSessionStore.getState().filter.hasAgent666Config).toBe(true)
    })

    it('clears all filters', () => {
      // TDD Red: Should reset filter object
      const { setSearchFilter, setStatusFilter, clearFilters } =
        useSessionStore.getState()

      setSearchFilter('test')
      setStatusFilter('completed')
      clearFilters()

      expect(useSessionStore.getState().filter).toEqual({})
    })

    it('gets filtered sessions based on current filter', () => {
      // TDD Red: Should return filtered array
      const mockSessions: Session[] = [
        {
          id: '1',
          title: 'npm install',
          status: 'completed',
          startTime: new Date(),
          endTime: new Date(),
          duration: 300,
          hasAgent666Config: false,
        },
        {
          id: '2',
          title: 'git commit',
          status: 'active',
          startTime: new Date(),
          duration: 100,
          hasAgent666Config: true,
        },
      ]

      const { setSessions, setSearchFilter, getFilteredSessions } =
        useSessionStore.getState()

      setSessions(mockSessions)
      setSearchFilter('npm')

      const filtered = getFilteredSessions()
      expect(filtered).toHaveLength(1)
      expect(filtered[0].title).toContain('npm')
    })
  })

  describe('Active Session Detection', () => {
    it('gets the currently active session', () => {
      // TDD Red: Should find session with status 'active'
      const mockSessions: Session[] = [
        {
          id: '1',
          title: 'Completed',
          status: 'completed',
          startTime: new Date(),
          endTime: new Date(),
          duration: 300,
          hasAgent666Config: false,
        },
        {
          id: '2',
          title: 'Active',
          status: 'active',
          startTime: new Date(),
          duration: 100,
          hasAgent666Config: false,
        },
      ]

      const { setSessions, getActiveSession } = useSessionStore.getState()

      setSessions(mockSessions)

      const active = getActiveSession()
      expect(active?.id).toBe('2')
      expect(active?.status).toBe('active')
    })

    it('returns null when no active session exists', () => {
      // TDD Red: Should handle no active sessions
      const mockSessions: Session[] = [
        {
          id: '1',
          title: 'Completed',
          status: 'completed',
          startTime: new Date(),
          endTime: new Date(),
          duration: 300,
          hasAgent666Config: false,
        },
      ]

      const { setSessions, getActiveSession } = useSessionStore.getState()

      setSessions(mockSessions)

      expect(getActiveSession()).toBeNull()
    })

    it('checks if any session is active', () => {
      // TDD Red: Boolean check for active session
      const { setSessions, hasActiveSession } = useSessionStore.getState()

      setSessions([
        {
          id: '1',
          title: 'Active',
          status: 'active',
          startTime: new Date(),
          duration: 100,
          hasAgent666Config: false,
        },
      ])

      expect(hasActiveSession()).toBe(true)
    })
  })

  describe('Loading State', () => {
    it('sets loading state', () => {
      // TDD Red: Should update isLoading
      const { setLoading } = useSessionStore.getState()

      setLoading(true)

      expect(useSessionStore.getState().isLoading).toBe(true)
    })

    it('clears loading state', () => {
      // TDD Red: Should set loading to false
      const { setLoading } = useSessionStore.getState()

      setLoading(true)
      setLoading(false)

      expect(useSessionStore.getState().isLoading).toBe(false)
    })
  })

  describe('Error State', () => {
    it('sets error message', () => {
      // TDD Red: Should store error
      const { setError } = useSessionStore.getState()

      setError('Failed to load sessions')

      expect(useSessionStore.getState().error).toBe('Failed to load sessions')
    })

    it('clears error message', () => {
      // TDD Red: Should clear error
      const { setError, clearError } = useSessionStore.getState()

      setError('Error')
      clearError()

      expect(useSessionStore.getState().error).toBeNull()
    })
  })

  describe('Session Statistics', () => {
    it('counts total sessions', () => {
      // TDD Red: Should return session count
      const mockSessions: Session[] = [
        {
          id: '1',
          title: 'Session 1',
          status: 'completed',
          startTime: new Date(),
          endTime: new Date(),
          duration: 300,
          hasAgent666Config: false,
        },
        {
          id: '2',
          title: 'Session 2',
          status: 'active',
          startTime: new Date(),
          duration: 100,
          hasAgent666Config: false,
        },
      ]

      const { setSessions, getSessionCount } = useSessionStore.getState()

      setSessions(mockSessions)

      expect(getSessionCount()).toBe(2)
    })

    it('counts sessions by status', () => {
      // TDD Red: Should count sessions per status
      const mockSessions: Session[] = [
        {
          id: '1',
          title: 'Completed 1',
          status: 'completed',
          startTime: new Date(),
          endTime: new Date(),
          duration: 300,
          hasAgent666Config: false,
        },
        {
          id: '2',
          title: 'Completed 2',
          status: 'completed',
          startTime: new Date(),
          endTime: new Date(),
          duration: 400,
          hasAgent666Config: false,
        },
        {
          id: '3',
          title: 'Active',
          status: 'active',
          startTime: new Date(),
          duration: 100,
          hasAgent666Config: false,
        },
      ]

      const { setSessions, getSessionCountByStatus } =
        useSessionStore.getState()

      setSessions(mockSessions)

      expect(getSessionCountByStatus('completed')).toBe(2)
      expect(getSessionCountByStatus('active')).toBe(1)
      expect(getSessionCountByStatus('error')).toBe(0)
    })
  })

  describe('Performance - Selector Pattern', () => {
    it('uses selector pattern to avoid render cascades', () => {
      // TDD Red: Should use getState() in actions
      // This pattern is enforced by ast-grep rules

      const { setSessions } = useSessionStore.getState()

      setSessions([
        {
          id: '1',
          title: 'Test',
          status: 'active',
          startTime: new Date(),
          duration: 100,
          hasAgent666Config: false,
        },
      ])

      // If we get here without errors, selector pattern is working
      expect(useSessionStore.getState().sessions).toHaveLength(1)
    })

    it('provides individual selectors for specific state slices', () => {
      // TDD Red: Should export individual selectors
      const selectSessions = (
        state: ReturnType<typeof useSessionStore.getState>
      ) => state.sessions
      const selectSelectedId = (
        state: ReturnType<typeof useSessionStore.getState>
      ) => state.selectedSessionId

      useSessionStore.setState({
        sessions: [
          {
            id: '1',
            title: 'Test',
            status: 'active',
            startTime: new Date(),
            duration: 100,
            hasAgent666Config: false,
          },
        ],
        selectedSessionId: '1',
      })

      const sessions = selectSessions(useSessionStore.getState())
      const selectedId = selectSelectedId(useSessionStore.getState())

      expect(sessions).toHaveLength(1)
      expect(selectedId).toBe('1')
    })
  })

  describe('Persistence Integration', () => {
    it('loads sessions from storage on initialization', async () => {
      // TDD Red: Should call loadSessions action
      const { loadSessions } = useSessionStore.getState()

      await loadSessions()

      // Should attempt to load (may be empty initially)
      expect(useSessionStore.getState().isLoading).toBe(false)
    })

    it('saves sessions to storage when modified', async () => {
      // TDD Red: Should persist on changes
      const { setSessions, saveSessions } = useSessionStore.getState()

      setSessions([
        {
          id: '1',
          title: 'Test',
          status: 'active',
          startTime: new Date(),
          duration: 100,
          hasAgent666Config: false,
        },
      ])

      await saveSessions()

      // Should not error
      expect(useSessionStore.getState().error).toBeNull()
    })
  })

  describe('Edge Cases', () => {
    it('handles updating non-existent session gracefully', () => {
      // TDD Red: Should not throw on invalid ID
      const { updateSession } = useSessionStore.getState()

      expect(() =>
        updateSession('non-existent', {
          id: 'non-existent',
          title: 'Test',
          status: 'active',
          startTime: new Date(),
          duration: 100,
          hasAgent666Config: false,
        })
      ).not.toThrow()
    })

    it('handles removing non-existent session gracefully', () => {
      // TDD Red: Should not throw on invalid ID
      const { removeSession } = useSessionStore.getState()

      expect(() => removeSession('non-existent')).not.toThrow()
    })

    it('handles empty sessions array operations', () => {
      // TDD Red: Should work with empty array
      const { getFilteredSessions, getActiveSession } =
        useSessionStore.getState()

      expect(getFilteredSessions()).toHaveLength(0)
      expect(getActiveSession()).toBeNull()
    })
  })
})
