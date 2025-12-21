/**
 * Session store for managing CLI sessions in Centro de Control
 *
 * Uses Zustand for state management following the project's architecture pattern.
 */

import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import type { Session, SessionStatus, SessionFilters } from '@/types/session'

interface SessionState {
  // Data
  sessions: Session[]
  selectedSessionId: string | null

  // UI state
  isLoading: boolean
  error: string | null

  // Filters
  filters: SessionFilters

  // Actions - Sessions management
  setSessions: (sessions: Session[]) => void
  addSession: (session: Session) => void
  updateSession: (id: string, updates: Partial<Session>) => void
  updateSessionStatus: (id: string, status: SessionStatus) => void
  removeSession: (id: string) => void
  clearSessions: () => void

  // Actions - Selection
  selectSession: (id: string | null) => void
  getSelectedSession: () => Session | null

  // Actions - Filters
  setSearchFilter: (text: string) => void
  setStatusFilter: (status: SessionStatus | undefined) => void
  setAgent666Filter: (enabled: boolean | undefined) => void
  clearFilters: () => void

  // Computed values
  getFilteredSessions: () => Session[]
  getActiveSession: () => Session | null
  hasActiveSession: () => boolean

  // Actions - Loading & Error
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  clearError: () => void

  // Actions - Persistence (for future use)
  loadSessions: () => Promise<void>
  saveSessions: () => Promise<void>

  // Stats
  getSessionCount: () => number
  getSessionCountByStatus: (status: SessionStatus) => number
}

export const useSessionStore = create<SessionState>()(
  devtools(
    (set, get) => ({
      // Initial state
      sessions: [],
      selectedSessionId: null,
      isLoading: false,
      error: null,
      filters: {},

      // Sessions management
      setSessions: sessions => set({ sessions }, undefined, 'setSessions'),

      addSession: session =>
        set(
          state => ({
            sessions: [session, ...state.sessions],
          }),
          undefined,
          'addSession'
        ),

      updateSession: (id, updates) =>
        set(
          state => ({
            sessions: state.sessions.map(s =>
              s.id === id ? { ...s, ...updates } : s
            ),
          }),
          undefined,
          'updateSession'
        ),

      updateSessionStatus: (id, status) =>
        set(
          state => ({
            sessions: state.sessions.map(s =>
              s.id === id ? { ...s, status } : s
            ),
          }),
          undefined,
          'updateSessionStatus'
        ),

      removeSession: id =>
        set(
          state => ({
            sessions: state.sessions.filter(s => s.id !== id),
            // Auto-deselect if removed session was selected
            selectedSessionId:
              state.selectedSessionId === id ? null : state.selectedSessionId,
          }),
          undefined,
          'removeSession'
        ),

      clearSessions: () =>
        set(
          { sessions: [], selectedSessionId: null },
          undefined,
          'clearSessions'
        ),

      // Selection
      selectSession: id =>
        set({ selectedSessionId: id }, undefined, 'selectSession'),

      getSelectedSession: () => {
        const state = get()
        if (!state.selectedSessionId) return null
        return (
          state.sessions.find(s => s.id === state.selectedSessionId) || null
        )
      },

      // Filters
      setSearchFilter: text =>
        set(
          state => ({
            filters: { ...state.filters, searchText: text || undefined },
          }),
          undefined,
          'setSearchFilter'
        ),

      setStatusFilter: status =>
        set(
          state => ({
            filters: { ...state.filters, status },
          }),
          undefined,
          'setStatusFilter'
        ),

      setAgent666Filter: enabled =>
        set(
          state => ({
            filters: { ...state.filters, hasAgent666Config: enabled },
          }),
          undefined,
          'setAgent666Filter'
        ),

      clearFilters: () => set({ filters: {} }, undefined, 'clearFilters'),

      // Computed values
      getFilteredSessions: () => {
        const state = get()
        let filtered = [...state.sessions]

        // Apply search filter
        if (state.filters.searchText) {
          const search = state.filters.searchText.toLowerCase()
          filtered = filtered.filter(s =>
            s.title.toLowerCase().includes(search)
          )
        }

        // Apply status filter
        if (state.filters.status) {
          filtered = filtered.filter(s => s.status === state.filters.status)
        }

        // Apply Agent666 filter
        if (state.filters.hasAgent666Config !== undefined) {
          filtered = filtered.filter(
            s => s.hasAgent666Config === state.filters.hasAgent666Config
          )
        }

        return filtered
      },

      getActiveSession: () => {
        const state = get()
        return state.sessions.find(s => s.status === 'active') || null
      },

      hasActiveSession: () => {
        const state = get()
        return state.sessions.some(s => s.status === 'active')
      },

      // Loading & Error
      setLoading: loading =>
        set({ isLoading: loading }, undefined, 'setLoading'),

      setError: error => set({ error }, undefined, 'setError'),

      clearError: () => set({ error: null }, undefined, 'clearError'),

      // Persistence (placeholder for future implementation)
      loadSessions: async () => {
        set({ isLoading: true }, undefined, 'loadSessions')
        try {
          // TODO: Load from Tauri backend or local storage
          // For now, do nothing
          set({ isLoading: false }, undefined, 'loadSessions')
        } catch (error) {
          set(
            {
              isLoading: false,
              error:
                error instanceof Error
                  ? error.message
                  : 'Failed to load sessions',
            },
            undefined,
            'loadSessions'
          )
        }
      },

      saveSessions: async () => {
        try {
          // TODO: Save to Tauri backend or local storage
          // For now, do nothing
        } catch (error) {
          set(
            {
              error:
                error instanceof Error
                  ? error.message
                  : 'Failed to save sessions',
            },
            undefined,
            'saveSessions'
          )
        }
      },

      // Stats
      getSessionCount: () => {
        return get().sessions.length
      },

      getSessionCountByStatus: status => {
        return get().sessions.filter(s => s.status === status).length
      },
    }),
    {
      name: 'session-store',
    }
  )
)
