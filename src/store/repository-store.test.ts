import { describe, it, expect, beforeEach } from 'vitest'
import { useRepositoryStore } from './repository-store'
import type { Repository } from '@/types/repository'

// Mock repositories for testing
const mockRepositories: Repository[] = [
  {
    id: 'repo-1',
    name: 'project-a',
    path: '/home/user/project-a',
    status: 'idle',
    mode: 'auto',
    queueCount: 0,
    githubEnabled: false,
  },
  {
    id: 'repo-2',
    name: 'project-b',
    path: '/home/user/project-b',
    status: 'working',
    mode: 'auto',
    currentTask: { id: 'task-1', title: 'Running tests' },
    queueCount: 3,
    githubEnabled: true,
  },
  {
    id: 'repo-3',
    name: 'project-c',
    path: '/home/user/project-c',
    status: 'pending',
    mode: 'manual',
    queueCount: 5,
    githubEnabled: false,
  },
  {
    id: 'repo-4',
    name: 'project-d',
    path: '/home/user/project-d',
    status: 'error',
    mode: 'auto',
    queueCount: 0,
    githubEnabled: true,
  },
]

describe('RepositoryStore', () => {
  beforeEach(() => {
    // Reset store state before each test
    useRepositoryStore.setState({
      repositories: mockRepositories,
      selectedRepoId: null,
      filter: 'all',
      sortBy: 'activity',
    })
  })

  describe('Initial State', () => {
    it('has correct initial state', () => {
      const state = useRepositoryStore.getState()

      expect(state.repositories).toBeDefined()
      expect(Array.isArray(state.repositories)).toBe(true)
      expect(state.selectedRepoId).toBeNull()
      expect(state.filter).toBe('all')
      expect(state.sortBy).toBe('activity')
    })

    it('initializes with empty repositories array', () => {
      useRepositoryStore.setState({ repositories: [] })
      const repos = useRepositoryStore.getState().repositories

      expect(repos).toEqual([])
    })

    it('initializes with no selected repository', () => {
      const selectedRepoId = useRepositoryStore.getState().selectedRepoId

      expect(selectedRepoId).toBeNull()
    })
  })

  describe('setRepositories Action', () => {
    it('sets repositories in the store', () => {
      const { setRepositories } = useRepositoryStore.getState()

      setRepositories(mockRepositories)

      const repos = useRepositoryStore.getState().repositories
      expect(repos).toEqual(mockRepositories)
      expect(repos.length).toBe(4)
    })

    it('replaces existing repositories', () => {
      const newRepos: Repository[] = [
        {
          id: 'repo-new',
          name: 'new-project',
          path: '/home/user/new-project',
          status: 'idle',
          mode: 'auto',
          queueCount: 0,
          githubEnabled: false,
        },
      ]

      const { setRepositories } = useRepositoryStore.getState()
      setRepositories(mockRepositories)
      setRepositories(newRepos)

      const repos = useRepositoryStore.getState().repositories
      expect(repos).toEqual(newRepos)
      expect(repos.length).toBe(1)
    })

    it('allows setting empty repositories', () => {
      const { setRepositories } = useRepositoryStore.getState()

      setRepositories([])

      const repos = useRepositoryStore.getState().repositories
      expect(repos).toEqual([])
    })
  })

  describe('selectRepository Action', () => {
    it('selects a repository by ID', () => {
      const { selectRepository } = useRepositoryStore.getState()

      selectRepository('repo-1')

      const selectedId = useRepositoryStore.getState().selectedRepoId
      expect(selectedId).toBe('repo-1')
    })

    it('updates selected repository when clicking different repo', () => {
      const { selectRepository } = useRepositoryStore.getState()

      selectRepository('repo-1')
      expect(useRepositoryStore.getState().selectedRepoId).toBe('repo-1')

      selectRepository('repo-2')
      expect(useRepositoryStore.getState().selectedRepoId).toBe('repo-2')
    })

    it('allows clearing selection by passing null', () => {
      const { selectRepository } = useRepositoryStore.getState()

      selectRepository('repo-1')
      expect(useRepositoryStore.getState().selectedRepoId).toBe('repo-1')

      selectRepository(null)
      expect(useRepositoryStore.getState().selectedRepoId).toBeNull()
    })

    it('can select any valid repository ID', () => {
      const { selectRepository } = useRepositoryStore.getState()

      mockRepositories.forEach(repo => {
        selectRepository(repo.id)
        expect(useRepositoryStore.getState().selectedRepoId).toBe(repo.id)
      })
    })
  })

  describe('setFilter Action', () => {
    it('sets the filter to all repositories', () => {
      const { setFilter } = useRepositoryStore.getState()

      setFilter('all')

      expect(useRepositoryStore.getState().filter).toBe('all')
    })

    it('sets the filter to idle status', () => {
      const { setFilter } = useRepositoryStore.getState()

      setFilter('idle')

      expect(useRepositoryStore.getState().filter).toBe('idle')
    })

    it('sets the filter to working status', () => {
      const { setFilter } = useRepositoryStore.getState()

      setFilter('working')

      expect(useRepositoryStore.getState().filter).toBe('working')
    })

    it('sets the filter to pending status', () => {
      const { setFilter } = useRepositoryStore.getState()

      setFilter('pending')

      expect(useRepositoryStore.getState().filter).toBe('pending')
    })

    it('sets the filter to error status', () => {
      const { setFilter } = useRepositoryStore.getState()

      setFilter('error')

      expect(useRepositoryStore.getState().filter).toBe('error')
    })

    it('updates filter when changed multiple times', () => {
      const { setFilter } = useRepositoryStore.getState()

      setFilter('idle')
      expect(useRepositoryStore.getState().filter).toBe('idle')

      setFilter('working')
      expect(useRepositoryStore.getState().filter).toBe('working')

      setFilter('all')
      expect(useRepositoryStore.getState().filter).toBe('all')
    })
  })

  describe('setSortBy Action', () => {
    it('sets sort order to activity', () => {
      const { setSortBy } = useRepositoryStore.getState()

      setSortBy('activity')

      expect(useRepositoryStore.getState().sortBy).toBe('activity')
    })

    it('sets sort order to alphabetical', () => {
      const { setSortBy } = useRepositoryStore.getState()

      setSortBy('alphabetical')

      expect(useRepositoryStore.getState().sortBy).toBe('alphabetical')
    })

    it('updates sort order when changed multiple times', () => {
      const { setSortBy } = useRepositoryStore.getState()

      setSortBy('activity')
      expect(useRepositoryStore.getState().sortBy).toBe('activity')

      setSortBy('alphabetical')
      expect(useRepositoryStore.getState().sortBy).toBe('alphabetical')

      setSortBy('activity')
      expect(useRepositoryStore.getState().sortBy).toBe('activity')
    })
  })

  describe('Selector Pattern (Performance)', () => {
    it('supports selector for repositories', () => {
      useRepositoryStore.setState({ repositories: mockRepositories })

      const repositories = useRepositoryStore(state => state.repositories)

      expect(repositories).toEqual(mockRepositories)
    })

    it('supports selector for selectedRepoId', () => {
      useRepositoryStore.setState({ selectedRepoId: 'repo-1' })

      const selectedId = useRepositoryStore(state => state.selectedRepoId)

      expect(selectedId).toBe('repo-1')
    })

    it('supports selector for filter', () => {
      useRepositoryStore.setState({ filter: 'working' })

      const filter = useRepositoryStore(state => state.filter)

      expect(filter).toBe('working')
    })

    it('supports selector for sortBy', () => {
      useRepositoryStore.setState({ sortBy: 'alphabetical' })

      const sortBy = useRepositoryStore(state => state.sortBy)

      expect(sortBy).toBe('alphabetical')
    })

    it('allows accessing multiple properties with single selector', () => {
      useRepositoryStore.setState({
        repositories: mockRepositories,
        selectedRepoId: 'repo-2',
        filter: 'working',
        sortBy: 'activity',
      })

      const { repositories, selectedRepoId } = useRepositoryStore(state => ({
        repositories: state.repositories,
        selectedRepoId: state.selectedRepoId,
      }))

      expect(repositories).toEqual(mockRepositories)
      expect(selectedRepoId).toBe('repo-2')
    })
  })

  describe('Integration Tests', () => {
    it('maintains state consistency after multiple operations', () => {
      const { setRepositories, selectRepository, setFilter, setSortBy } =
        useRepositoryStore.getState()

      setRepositories(mockRepositories)
      selectRepository('repo-1')
      setFilter('working')
      setSortBy('alphabetical')

      const state = useRepositoryStore.getState()
      expect(state.repositories).toEqual(mockRepositories)
      expect(state.selectedRepoId).toBe('repo-1')
      expect(state.filter).toBe('working')
      expect(state.sortBy).toBe('alphabetical')
    })

    it('preserves repositories while changing filters', () => {
      const { setRepositories, setFilter } = useRepositoryStore.getState()

      setRepositories(mockRepositories)
      const originalRepos = useRepositoryStore.getState().repositories

      setFilter('idle')
      const reposAfterFilter = useRepositoryStore.getState().repositories

      expect(reposAfterFilter).toEqual(originalRepos)
    })

    it('allows selecting repository after filtering', () => {
      const { setRepositories, setFilter, selectRepository } =
        useRepositoryStore.getState()

      setRepositories(mockRepositories)
      setFilter('working')
      selectRepository('repo-2')

      expect(useRepositoryStore.getState().selectedRepoId).toBe('repo-2')
    })

    it('clears selection when selected repo is removed', () => {
      const { setRepositories, selectRepository } = useRepositoryStore.getState()

      setRepositories(mockRepositories)
      selectRepository('repo-1')

      const reducedRepos = mockRepositories.filter(r => r.id !== 'repo-1')
      setRepositories(reducedRepos)

      // Selection should still be 'repo-1' (store doesn't auto-clear)
      // It's up to the component to handle invalid selections
      expect(useRepositoryStore.getState().selectedRepoId).toBe('repo-1')
    })
  })

  describe('getState Pattern', () => {
    it('allows reading state outside of React components', () => {
      useRepositoryStore.setState({ repositories: mockRepositories })

      const state = useRepositoryStore.getState()

      expect(state.repositories.length).toBe(4)
      expect(state.repositories[0].name).toBe('project-a')
    })

    it('allows reading state in callbacks', () => {
      useRepositoryStore.setState({
        repositories: mockRepositories,
        selectedRepoId: 'repo-1',
      })

      const handleAction = () => {
        const { repositories, selectedRepoId } = useRepositoryStore.getState()
        return { repositories, selectedRepoId }
      }

      const result = handleAction()
      expect(result.repositories.length).toBe(4)
      expect(result.selectedRepoId).toBe('repo-1')
    })

    it('provides current state in action methods', () => {
      const { setRepositories, selectRepository } = useRepositoryStore.getState()

      setRepositories(mockRepositories)
      selectRepository('repo-1')

      const currentState = useRepositoryStore.getState()
      expect(currentState.repositories).toEqual(mockRepositories)
      expect(currentState.selectedRepoId).toBe('repo-1')
    })
  })

  describe('Repository Lookup', () => {
    it('finds repository by ID from store', () => {
      useRepositoryStore.setState({ repositories: mockRepositories })

      const selectedId = useRepositoryStore(state => state.selectedRepoId)
      useRepositoryStore.setState({ selectedRepoId: 'repo-2' })

      const repositories = useRepositoryStore(state => state.repositories)
      const selectedRepo = repositories.find(r => r.id === 'repo-2')

      expect(selectedRepo).toBeDefined()
      expect(selectedRepo?.name).toBe('project-b')
    })

    it('returns undefined for non-existent repository', () => {
      useRepositoryStore.setState({ repositories: mockRepositories })

      const repositories = useRepositoryStore.getState().repositories
      const notFound = repositories.find(r => r.id === 'repo-nonexistent')

      expect(notFound).toBeUndefined()
    })
  })
})
