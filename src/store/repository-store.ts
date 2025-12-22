/**
 * Repository store for managing Agent666 repositories in Centro de Control
 *
 * Uses Zustand for state management following the project's architecture pattern.
 */

import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import type {
  Repository,
  RepositoryStatus,
  RepositoryMode,
  RepositoryFilters,
  RepositorySortBy,
} from '@/types/repository'

interface RepositoryState {
  // Data
  repositories: Repository[]
  selectedRepoId: string | null

  // UI state
  isLoading: boolean
  error: string | null

  // Filters & sorting
  filter: 'all' | RepositoryStatus
  sortBy: RepositorySortBy
  searchText: string

  // Actions - Repository management
  setRepositories: (repositories: Repository[]) => void
  addRepository: (repository: Repository) => void
  updateRepository: (id: string, updates: Partial<Repository>) => void
  updateRepositoryStatus: (id: string, status: RepositoryStatus) => void
  removeRepository: (id: string) => void
  clearRepositories: () => void

  // Actions - Selection
  selectRepository: (id: string | null) => void
  getSelectedRepository: () => Repository | null

  // Actions - Filters & Sorting
  setFilter: (filter: 'all' | RepositoryStatus) => void
  setSortBy: (sortBy: RepositorySortBy) => void
  setSearchText: (text: string) => void
  clearFilters: () => void

  // Computed values
  getFilteredRepositories: () => Repository[]
  getWorkingRepository: () => Repository | null
  hasWorkingRepository: () => boolean

  // Actions - Loading & Error
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  clearError: () => void

  // Actions - Persistence (for future use)
  loadRepositories: () => Promise<void>
  saveRepositories: () => Promise<void>

  // Stats
  getRepositoryCount: () => number
  getRepositoryCountByStatus: (status: RepositoryStatus) => number
}

export const useRepositoryStore = create<RepositoryState>()(
  devtools(
    (set, get) => ({
      // Initial state
      repositories: [],
      selectedRepoId: null,
      isLoading: false,
      error: null,
      filter: 'all',
      sortBy: 'activity',
      searchText: '',

      // Repository management
      setRepositories: repositories =>
        set({ repositories }, undefined, 'setRepositories'),

      addRepository: repository =>
        set(
          state => ({
            repositories: [repository, ...state.repositories],
          }),
          undefined,
          'addRepository'
        ),

      updateRepository: (id, updates) =>
        set(
          state => ({
            repositories: state.repositories.map(r =>
              r.id === id ? { ...r, ...updates } : r
            ),
          }),
          undefined,
          'updateRepository'
        ),

      updateRepositoryStatus: (id, status) =>
        set(
          state => ({
            repositories: state.repositories.map(r =>
              r.id === id ? { ...r, status } : r
            ),
          }),
          undefined,
          'updateRepositoryStatus'
        ),

      removeRepository: id =>
        set(
          state => ({
            repositories: state.repositories.filter(r => r.id !== id),
            // Auto-deselect if removed repository was selected
            selectedRepoId:
              state.selectedRepoId === id ? null : state.selectedRepoId,
          }),
          undefined,
          'removeRepository'
        ),

      clearRepositories: () =>
        set(
          { repositories: [], selectedRepoId: null },
          undefined,
          'clearRepositories'
        ),

      // Selection
      selectRepository: id =>
        set({ selectedRepoId: id }, undefined, 'selectRepository'),

      getSelectedRepository: () => {
        const state = get()
        if (!state.selectedRepoId) return null
        return (
          state.repositories.find(r => r.id === state.selectedRepoId) || null
        )
      },

      // Filters & Sorting
      setFilter: filter => set({ filter }, undefined, 'setFilter'),

      setSortBy: sortBy => set({ sortBy }, undefined, 'setSortBy'),

      setSearchText: text => set({ searchText: text }, undefined, 'setSearchText'),

      clearFilters: () =>
        set(
          { filter: 'all', sortBy: 'activity', searchText: '' },
          undefined,
          'clearFilters'
        ),

      // Computed values
      getFilteredRepositories: () => {
        const state = get()
        let filtered = [...state.repositories]

        // Apply search filter
        if (state.searchText.trim()) {
          const search = state.searchText.toLowerCase()
          filtered = filtered.filter(r =>
            r.name.toLowerCase().includes(search)
          )
        }

        // Apply status filter
        if (state.filter !== 'all') {
          filtered = filtered.filter(r => r.status === state.filter)
        }

        // Apply sorting
        if (state.sortBy === 'alphabetical') {
          filtered.sort((a, b) => a.name.localeCompare(b.name))
        } else {
          // Sort by activity: working > pending > error > idle
          const statusPriority: Record<RepositoryStatus, number> = {
            working: 0,
            pending: 1,
            error: 2,
            idle: 3,
          }
          filtered.sort(
            (a, b) => statusPriority[a.status] - statusPriority[b.status]
          )
        }

        return filtered
      },

      getWorkingRepository: () => {
        const state = get()
        return state.repositories.find(r => r.status === 'working') || null
      },

      hasWorkingRepository: () => {
        const state = get()
        return state.repositories.some(r => r.status === 'working')
      },

      // Loading & Error
      setLoading: loading =>
        set({ isLoading: loading }, undefined, 'setLoading'),

      setError: error => set({ error }, undefined, 'setError'),

      clearError: () => set({ error: null }, undefined, 'clearError'),

      // Persistence (placeholder for future implementation)
      loadRepositories: async () => {
        set({ isLoading: true }, undefined, 'loadRepositories')
        try {
          // TODO: Load from Tauri backend via commands.loadRepositories()
          // For now, do nothing
          set({ isLoading: false }, undefined, 'loadRepositories')
        } catch (error) {
          set(
            {
              isLoading: false,
              error:
                error instanceof Error
                  ? error.message
                  : 'Failed to load repositories',
            },
            undefined,
            'loadRepositories'
          )
        }
      },

      saveRepositories: async () => {
        try {
          // TODO: Save to Tauri backend via commands.saveRepositories()
          // For now, do nothing
        } catch (error) {
          set(
            {
              error:
                error instanceof Error
                  ? error.message
                  : 'Failed to save repositories',
            },
            undefined,
            'saveRepositories'
          )
        }
      },

      // Stats
      getRepositoryCount: () => {
        return get().repositories.length
      },

      getRepositoryCountByStatus: status => {
        return get().repositories.filter(r => r.status === status).length
      },
    }),
    {
      name: 'repository-store',
    }
  )
)
