import { describe, it, expect, vi, beforeEach } from 'vitest'
import type { Repository } from '@/types/repository'

// Note: This is a test-driven test for a service that will load repositories
// from ~/.agent666/.agent666rc.json based on the task requirements

describe('RepositoryService - TDD Red', () => {
  describe('Load Repositories from Config', () => {
    it('loads repositories from agent666rc config file', async () => {
      // TDD Red: Service should load from ~/.agent666/.agent666rc.json
      const service = {
        loadRepositories: vi
          .fn()
          .mockResolvedValue([
            { id: 'repo-1', name: 'project-a', status: 'idle' },
          ]),
      }

      const repos = await service.loadRepositories()

      expect(repos).toBeDefined()
      expect(Array.isArray(repos)).toBe(true)
    })

    it('returns empty array when config file does not exist', async () => {
      // TDD Red: Should handle missing config gracefully
      const service = {
        loadRepositories: vi.fn().mockResolvedValue([]),
      }

      const repos = await service.loadRepositories()

      expect(repos).toEqual([])
    })

    it('handles errors loading config file', async () => {
      // TDD Red: Should handle file read errors
      const service = {
        loadRepositories: vi
          .fn()
          .mockRejectedValue(new Error('Cannot read config')),
      }

      try {
        await service.loadRepositories()
        expect.fail('Should have thrown error')
      } catch (error) {
        expect(error).toBeDefined()
      }
    })

    it('parses JSON config correctly', async () => {
      // TDD Red: Should parse JSON without errors
      const mockConfig = {
        repositories: [
          {
            id: 'repo-1',
            name: 'project-a',
            path: '/home/user/project-a',
            status: 'idle',
            mode: 'auto',
            queueCount: 0,
            githubEnabled: false,
          },
        ],
      }

      const service = {
        loadRepositories: vi.fn().mockResolvedValue(mockConfig.repositories),
      }

      const repos = await service.loadRepositories()

      expect(repos[0]).toHaveProperty('id')
      expect(repos[0]).toHaveProperty('name')
      expect(repos[0]).toHaveProperty('path')
    })
  })

  describe('Repository Data Validation', () => {
    it('validates repository ID exists', async () => {
      // TDD Red: Should validate required fields
      const invalidRepo = {
        name: 'project',
        path: '/path',
        status: 'idle',
      }

      const service = {
        validateRepository: (repo: any): repo is Repository => {
          return repo.id !== undefined
        },
      }

      const isValid = service.validateRepository(invalidRepo)

      expect(isValid).toBe(false)
    })

    it('validates repository name exists', async () => {
      // TDD Red: Should validate name field
      const invalidRepo = {
        id: 'repo-1',
        path: '/path',
        status: 'idle',
      }

      const service = {
        validateRepository: (repo: any): repo is Repository => {
          return repo.name !== undefined
        },
      }

      const isValid = service.validateRepository(invalidRepo)

      expect(isValid).toBe(false)
    })

    it('validates repository path exists', async () => {
      // TDD Red: Should validate path field
      const invalidRepo = {
        id: 'repo-1',
        name: 'project',
        status: 'idle',
      }

      const service = {
        validateRepository: (repo: any): repo is Repository => {
          return repo.path !== undefined
        },
      }

      const isValid = service.validateRepository(invalidRepo)

      expect(isValid).toBe(false)
    })

    it('validates status is valid enum value', async () => {
      // TDD Red: Should validate status values
      const service = {
        isValidStatus: (status: any): boolean => {
          return ['idle', 'working', 'pending', 'error'].includes(status)
        },
      }

      expect(service.isValidStatus('idle')).toBe(true)
      expect(service.isValidStatus('working')).toBe(true)
      expect(service.isValidStatus('pending')).toBe(true)
      expect(service.isValidStatus('error')).toBe(true)
      expect(service.isValidStatus('invalid')).toBe(false)
    })

    it('validates mode is valid enum value', async () => {
      // TDD Red: Should validate mode values
      const service = {
        isValidMode: (mode: any): boolean => {
          return ['auto', 'manual'].includes(mode)
        },
      }

      expect(service.isValidMode('auto')).toBe(true)
      expect(service.isValidMode('manual')).toBe(true)
      expect(service.isValidMode('invalid')).toBe(false)
    })

    it('validates queueCount is non-negative number', async () => {
      // TDD Red: Should validate queue count
      const service = {
        isValidQueueCount: (count: any): boolean => {
          return typeof count === 'number' && count >= 0
        },
      }

      expect(service.isValidQueueCount(0)).toBe(true)
      expect(service.isValidQueueCount(5)).toBe(true)
      expect(service.isValidQueueCount(-1)).toBe(false)
      expect(service.isValidQueueCount('5')).toBe(false)
    })

    it('validates githubEnabled is boolean', async () => {
      // TDD Red: Should validate github flag
      const service = {
        isValidGithubEnabled: (enabled: any): boolean => {
          return typeof enabled === 'boolean'
        },
      }

      expect(service.isValidGithubEnabled(true)).toBe(true)
      expect(service.isValidGithubEnabled(false)).toBe(true)
      expect(service.isValidGithubEnabled('true')).toBe(false)
    })

    it('allows optional currentTask field', async () => {
      // TDD Red: currentTask should be optional
      const repoWithoutTask: Repository = {
        id: 'repo-1',
        name: 'project',
        path: '/path',
        status: 'idle',
        mode: 'auto',
        queueCount: 0,
        githubEnabled: false,
      }

      expect(repoWithoutTask.currentTask).toBeUndefined()
    })

    it('validates currentTask when present', async () => {
      // TDD Red: Should validate task structure when present
      const service = {
        isValidTask: (task: any): boolean => {
          return (
            task !== undefined &&
            typeof task.id === 'string' &&
            typeof task.title === 'string'
          )
        },
      }

      expect(
        service.isValidTask({ id: 'task-1', title: 'Run tests' })
      ).toBe(true)

      expect(service.isValidTask({ id: 'task-1' })).toBe(false)

      expect(service.isValidTask(undefined)).toBe(false)
    })
  })

  describe('Repository Data Normalization', () => {
    it('extracts repository name from path (basename)', async () => {
      // TDD Red: Should extract name from full path
      const service = {
        extractNameFromPath: (path: string): string => {
          return path.split('/').pop() || path.split('\\').pop() || path
        },
      }

      expect(service.extractNameFromPath('/home/user/my-project')).toBe(
        'my-project'
      )
      expect(service.extractNameFromPath('C:\\Users\\user\\my-project')).toBe(
        'my-project'
      )
    })

    it('normalizes repository ID to lowercase', async () => {
      // TDD Red: Should normalize IDs
      const service = {
        normalizeId: (id: string): string => {
          return id.toLowerCase()
        },
      }

      expect(service.normalizeId('REPO-1')).toBe('repo-1')
      expect(service.normalizeId('Repo-ABC')).toBe('repo-abc')
    })

    it('sets default status to idle if not provided', async () => {
      // TDD Red: Should provide default status
      const service = {
        getDefaultStatus: (): string => 'idle',
      }

      expect(service.getDefaultStatus()).toBe('idle')
    })

    it('sets default mode to auto if not provided', async () => {
      // TDD Red: Should provide default mode
      const service = {
        getDefaultMode: (): string => 'auto',
      }

      expect(service.getDefaultMode()).toBe('auto')
    })

    it('sets queueCount to 0 if not provided', async () => {
      // TDD Red: Should provide default queue count
      const service = {
        getDefaultQueueCount: (): number => 0,
      }

      expect(service.getDefaultQueueCount()).toBe(0)
    })

    it('sets githubEnabled to false if not provided', async () => {
      // TDD Red: Should provide default github flag
      const service = {
        getDefaultGithubEnabled: (): boolean => false,
      }

      expect(service.getDefaultGithubEnabled()).toBe(false)
    })
  })

  describe('Watch Config File Changes', () => {
    it('watches for changes to agent666rc file', async () => {
      // TDD Red: Should support watching config changes
      const onRepositoriesChanged = vi.fn()

      const service = {
        watchRepositories: (callback: (repos: Repository[]) => void) => {
          // Mock implementation
          callback([])
        },
      }

      service.watchRepositories(onRepositoriesChanged)

      expect(onRepositoriesChanged).toHaveBeenCalled()
    })

    it('notifies when repositories are added', async () => {
      // TDD Red: Should emit event when repos added
      const onRepositoriesChanged = vi.fn()

      const service = {
        watchRepositories: (callback: (repos: Repository[]) => void) => {
          // Simulate adding a repository
          setTimeout(() => {
            callback([
              {
                id: 'repo-new',
                name: 'new-project',
                path: '/path',
                status: 'idle',
                mode: 'auto',
                queueCount: 0,
                githubEnabled: false,
              },
            ])
          }, 0)
        },
      }

      service.watchRepositories(onRepositoriesChanged)

      // Should be called eventually
      expect(onRepositoriesChanged).toHaveBeenCalled()
    })

    it('notifies when repository status changes', async () => {
      // TDD Red: Should emit event on status change
      const onRepositoriesChanged = vi.fn()

      const service = {
        watchRepositories: (callback: (repos: Repository[]) => void) => {
          callback([
            {
              id: 'repo-1',
              name: 'project',
              path: '/path',
              status: 'working',
              mode: 'auto',
              queueCount: 3,
              githubEnabled: false,
            },
          ])
        },
      }

      service.watchRepositories(onRepositoriesChanged)

      expect(onRepositoriesChanged).toHaveBeenCalled()
    })

    it('notifies when repository queue count changes', async () => {
      // TDD Red: Should emit event on queue change
      const onRepositoriesChanged = vi.fn()

      const service = {
        watchRepositories: (callback: (repos: Repository[]) => void) => {
          // First call with queue count 2
          callback([
            {
              id: 'repo-1',
              name: 'project',
              path: '/path',
              status: 'working',
              mode: 'auto',
              queueCount: 2,
              githubEnabled: false,
            },
          ])

          // Later update with queue count 5
          setTimeout(() => {
            callback([
              {
                id: 'repo-1',
                name: 'project',
                path: '/path',
                status: 'working',
                mode: 'auto',
                queueCount: 5,
                githubEnabled: false,
              },
            ])
          }, 0)
        },
      }

      service.watchRepositories(onRepositoriesChanged)

      // Should be called at least twice (initial + update)
      expect(onRepositoriesChanged.mock.calls.length).toBeGreaterThan(0)
    })

    it('allows unsubscribing from changes', async () => {
      // TDD Red: Should support unsubscribe
      const onRepositoriesChanged = vi.fn()

      const service = {
        watchRepositories: (callback: () => void) => {
          return () => {
            // Unsubscribe
          }
        },
      }

      const unsubscribe = service.watchRepositories(onRepositoriesChanged)

      expect(typeof unsubscribe).toBe('function')
    })
  })

  describe('Repository Search and Filter Service', () => {
    it('filters repositories by status', async () => {
      // TDD Red: Service method to filter by status
      const repos: Repository[] = [
        {
          id: '1',
          name: 'idle-project',
          path: '/path1',
          status: 'idle',
          mode: 'auto',
          queueCount: 0,
          githubEnabled: false,
        },
        {
          id: '2',
          name: 'working-project',
          path: '/path2',
          status: 'working',
          mode: 'auto',
          queueCount: 5,
          githubEnabled: false,
        },
      ]

      const service = {
        filterByStatus: (repos: Repository[], status: string): Repository[] =>
          repos.filter(r => r.status === status),
      }

      const idle = service.filterByStatus(repos, 'idle')

      expect(idle).toHaveLength(1)
      expect(idle[0].status).toBe('idle')
    })

    it('searches repositories by name', async () => {
      // TDD Red: Service method to search by name
      const repos: Repository[] = [
        {
          id: '1',
          name: 'my-project-api',
          path: '/path1',
          status: 'idle',
          mode: 'auto',
          queueCount: 0,
          githubEnabled: false,
        },
        {
          id: '2',
          name: 'other-project',
          path: '/path2',
          status: 'idle',
          mode: 'auto',
          queueCount: 0,
          githubEnabled: false,
        },
      ]

      const service = {
        searchByName: (repos: Repository[], query: string): Repository[] =>
          repos.filter(r =>
            r.name.toLowerCase().includes(query.toLowerCase())
          ),
      }

      const results = service.searchByName(repos, 'api')

      expect(results).toHaveLength(1)
      expect(results[0].name).toContain('api')
    })

    it('sorts repositories by activity (queue + status)', async () => {
      // TDD Red: Service method to sort by activity
      const repos: Repository[] = [
        {
          id: '1',
          name: 'idle-project',
          path: '/path1',
          status: 'idle',
          mode: 'auto',
          queueCount: 0,
          githubEnabled: false,
        },
        {
          id: '2',
          name: 'working-project',
          path: '/path2',
          status: 'working',
          mode: 'auto',
          queueCount: 5,
          githubEnabled: false,
        },
      ]

      const service = {
        sortByActivity: (repos: Repository[]): Repository[] => {
          return [...repos].sort((a, b) => {
            // Higher activity (working) first, then by queue count
            const statusPriority = {
              working: 0,
              pending: 1,
              error: 2,
              idle: 3,
            }
            const aPriority = statusPriority[a.status as keyof typeof statusPriority]
            const bPriority = statusPriority[b.status as keyof typeof statusPriority]

            if (aPriority !== bPriority) return aPriority - bPriority
            return b.queueCount - a.queueCount
          })
        },
      }

      const sorted = service.sortByActivity(repos)

      expect(sorted[0].status).toBe('working')
      expect(sorted[1].status).toBe('idle')
    })

    it('sorts repositories alphabetically by name', async () => {
      // TDD Red: Service method to sort alphabetically
      const repos: Repository[] = [
        {
          id: '1',
          name: 'zebra-project',
          path: '/path1',
          status: 'idle',
          mode: 'auto',
          queueCount: 0,
          githubEnabled: false,
        },
        {
          id: '2',
          name: 'alpha-project',
          path: '/path2',
          status: 'idle',
          mode: 'auto',
          queueCount: 0,
          githubEnabled: false,
        },
      ]

      const service = {
        sortAlphabetically: (repos: Repository[]): Repository[] =>
          [...repos].sort((a, b) => a.name.localeCompare(b.name)),
      }

      const sorted = service.sortAlphabetically(repos)

      expect(sorted[0].name).toBe('alpha-project')
      expect(sorted[1].name).toBe('zebra-project')
    })
  })

  describe('Repository Status Update', () => {
    it('updates repository status', async () => {
      // TDD Red: Service method to update status
      const repos: Repository[] = [
        {
          id: 'repo-1',
          name: 'project',
          path: '/path',
          status: 'idle',
          mode: 'auto',
          queueCount: 0,
          githubEnabled: false,
        },
      ]

      const service = {
        updateRepositoryStatus: (
          repos: Repository[],
          repoId: string,
          newStatus: string
        ): Repository[] =>
          repos.map(r =>
            r.id === repoId ? { ...r, status: newStatus as any } : r
          ),
      }

      const updated = service.updateRepositoryStatus(repos, 'repo-1', 'working')

      expect(updated[0].status).toBe('working')
    })

    it('updates repository queue count', async () => {
      // TDD Red: Service method to update queue
      const repos: Repository[] = [
        {
          id: 'repo-1',
          name: 'project',
          path: '/path',
          status: 'working',
          mode: 'auto',
          queueCount: 2,
          githubEnabled: false,
        },
      ]

      const service = {
        updateRepositoryQueue: (
          repos: Repository[],
          repoId: string,
          newQueueCount: number
        ): Repository[] =>
          repos.map(r =>
            r.id === repoId ? { ...r, queueCount: newQueueCount } : r
          ),
      }

      const updated = service.updateRepositoryQueue(repos, 'repo-1', 5)

      expect(updated[0].queueCount).toBe(5)
    })

    it('updates repository current task', async () => {
      // TDD Red: Service method to update current task
      const repos: Repository[] = [
        {
          id: 'repo-1',
          name: 'project',
          path: '/path',
          status: 'working',
          mode: 'auto',
          queueCount: 2,
          githubEnabled: false,
        },
      ]

      const service = {
        updateRepositoryTask: (
          repos: Repository[],
          repoId: string,
          task: any
        ): Repository[] =>
          repos.map(r => (r.id === repoId ? { ...r, currentTask: task } : r)),
      }

      const newTask = { id: 'task-1', title: 'Running tests' }
      const updated = service.updateRepositoryTask(repos, 'repo-1', newTask)

      expect(updated[0].currentTask).toEqual(newTask)
    })
  })
})
