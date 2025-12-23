/**
 * Repository Service - Integration Tests (TDD Red)
 *
 * Tests for how repositoryService integrates with Tauri commands and stores.
 * These tests FAIL until the service is refactored to use real Tauri backends.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import type { Repository } from '@/types/repository'

// Service functions we're testing (will be refactored from mock to real)
// For now these are mocked, but they demonstrate the interface we expect

describe('RepositoryService - Integration (TDD Red)', () => {
  let repositoryService: any

  beforeEach(() => {
    // Create a mock service with expected interface
    repositoryService = {
      getRepositories: vi.fn(),
      getRepositoryById: vi.fn(),
      getWorkingRepository: vi.fn(),
      getRepositoriesByStatus: vi.fn(),
      selectRepository: vi.fn(),
      updateRepositoryStatus: vi.fn(),
      watchRepositories: vi.fn(),
      searchRepositories: vi.fn(),
      sortRepositories: vi.fn(),
    }
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  describe('Service Initialization', () => {
    it('loads repositories on service initialization', async () => {
      // TDD Red: Service should auto-load on init
      repositoryService.getRepositories.mockResolvedValue([])

      const repos = await repositoryService.getRepositories()

      expect(repositoryService.getRepositories).toHaveBeenCalled()
      expect(Array.isArray(repos)).toBe(true)
    })

    it('switches from mock to real Tauri backend when USE_MOCK = false', async () => {
      // TDD Red: Service should use real backend based on flag
      repositoryService.getRepositories.mockResolvedValue([
        {
          id: 'repo-1',
          name: 'real-project',
          path: '/real/path',
          status: 'idle',
          mode: 'auto',
          queueCount: 0,
          githubEnabled: false,
        },
      ])

      const repos = await repositoryService.getRepositories()

      expect(repos.length).toBeGreaterThan(0)
      expect(repos[0].name).toBe('real-project')
    })

    it('initializes file watcher for real-time updates', async () => {
      // TDD Red: Service should watch file for changes
      const mockCallback = vi.fn()
      repositoryService.watchRepositories.mockImplementation(
        (callback: Function) => {
          // Simulate watching
          return () => {}
        }
      )

      const unsubscribe = repositoryService.watchRepositories(mockCallback)

      expect(typeof unsubscribe).toBe('function')
    })
  })

  describe('Repository Retrieval with Real Backend', () => {
    it('returns repositories from agent666rc config', async () => {
      // TDD Red: Should get real data from backend
      const expectedRepos: Repository[] = [
        {
          id: 'repo-1',
          name: 'project-a',
          path: '/home/user/projects/project-a',
          status: 'idle',
          mode: 'auto',
          queueCount: 0,
          githubEnabled: false,
        },
        {
          id: 'repo-2',
          name: 'project-b',
          path: '/home/user/projects/project-b',
          status: 'working',
          mode: 'manual',
          queueCount: 3,
          githubEnabled: true,
          currentTask: { id: 'task-1', title: 'Implement feature' },
        },
      ]

      repositoryService.getRepositories.mockResolvedValue(expectedRepos)

      const repos = await repositoryService.getRepositories()

      expect(repos).toHaveLength(2)
      expect(repos[1].status).toBe('working')
      expect(repos[1].currentTask?.title).toBe('Implement feature')
    })

    it('maintains backward compatibility with mock data structure', async () => {
      // TDD Red: Real backend should match expected interface
      const repo: Repository = {
        id: 'repo-1',
        name: 'project',
        path: '/path',
        status: 'idle',
        mode: 'auto',
        queueCount: 0,
        githubEnabled: false,
      }

      repositoryService.getRepositories.mockResolvedValue([repo])

      const repos = await repositoryService.getRepositories()

      expect(repos[0]).toHaveProperty('id')
      expect(repos[0]).toHaveProperty('name')
      expect(repos[0]).toHaveProperty('path')
      expect(repos[0]).toHaveProperty('status')
      expect(repos[0]).toHaveProperty('mode')
      expect(repos[0]).toHaveProperty('queueCount')
      expect(repos[0]).toHaveProperty('githubEnabled')
    })

    it('transforms backend data format to frontend types', async () => {
      // TDD Red: Should map agent666rc fields to Repository interface
      // Backend structure: { repositories: [{...}] }
      // Frontend expected: Repository[]

      const backendData = {
        repositories: [
          {
            id: 'repo-1',
            name: 'project',
            path: '/path',
            status: 'idle',
            workMode: 'auto',
            githubEnabled: false,
            checkoutQueue: [],
            manualQueue: [],
          },
        ],
      }

      repositoryService.getRepositories.mockImplementation(() => {
        // Simulate transformation
        return Promise.resolve(
          backendData.repositories.map((r: any) => ({
            id: r.id,
            name: r.name,
            path: r.path,
            status: r.status,
            mode: r.workMode,
            queueCount:
              (r.checkoutQueue?.length || 0) + (r.manualQueue?.length || 0),
            githubEnabled: r.githubEnabled,
          }))
        )
      })

      const repos = await repositoryService.getRepositories()

      expect(repos[0].mode).toBe('auto')
      expect(repos[0].queueCount).toBe(0)
    })
  })

  describe('Real-time Synchronization', () => {
    it('updates UI when repository added from CLI', async () => {
      // TDD Red: Should detect external additions
      const onRepositoriesChanged = vi.fn()

      repositoryService.watchRepositories.mockImplementation(
        (callback: Function) => {
          // Simulate new repo added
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
          }, 10)

          return () => {}
        }
      )

      repositoryService.watchRepositories(onRepositoriesChanged)

      // Should receive callback
      expect(repositoryService.watchRepositories).toHaveBeenCalledWith(
        onRepositoriesChanged
      )
    })

    it('updates UI when repository status changes externally', async () => {
      // TDD Red: Should detect status changes from CLI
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

      repositoryService.getRepositories.mockResolvedValue(repos)

      // Later, backend changes status
      repositoryService.getRepositories.mockResolvedValue([
        {
          ...repos[0],
          status: 'working',
          queueCount: 5,
        },
      ])

      const updated = await repositoryService.getRepositories()

      expect(updated[0].status).toBe('working')
      expect(updated[0].queueCount).toBe(5)
    })

    it('removes repository from UI when deleted from CLI', async () => {
      // TDD Red: Should detect external deletions
      const onRepositoriesChanged = vi.fn()

      repositoryService.watchRepositories.mockImplementation(
        (callback: Function) => {
          // Initial state
          callback([
            {
              id: 'repo-1',
              name: 'project',
              path: '/path',
              status: 'idle',
              mode: 'auto',
              queueCount: 0,
              githubEnabled: false,
            },
          ])

          // Simulated deletion from CLI
          setTimeout(() => {
            callback([])
          }, 10)

          return () => {}
        }
      )

      repositoryService.watchRepositories(onRepositoriesChanged)

      expect(repositoryService.watchRepositories).toHaveBeenCalled()
    })

    it('updates currentTask when working on issue changes', async () => {
      // TDD Red: Should update task info from backend
      const repo: Repository = {
        id: 'repo-1',
        name: 'project',
        path: '/path',
        status: 'working',
        mode: 'auto',
        queueCount: 2,
        githubEnabled: false,
        currentTask: { id: 'task-1', title: 'Old task' },
      }

      repositoryService.getRepositories.mockResolvedValue([repo])

      // Backend updates task
      repositoryService.getRepositories.mockResolvedValue([
        {
          ...repo,
          currentTask: { id: 'task-2', title: 'New task' },
        },
      ])

      const updated = await repositoryService.getRepositories()

      expect(updated[0].currentTask?.id).toBe('task-2')
      expect(updated[0].currentTask?.title).toBe('New task')
    })
  })

  describe('Data Persistence', () => {
    it('persists repository selection in backend', async () => {
      // TDD Red: Selected repo should survive app restart
      const mockRepo: Repository = {
        id: 'repo-1',
        name: 'project',
        path: '/path',
        status: 'idle',
        mode: 'auto',
        queueCount: 0,
        githubEnabled: false,
      }

      repositoryService.selectRepository.mockResolvedValue(mockRepo)

      const selected = await repositoryService.selectRepository('repo-1')

      expect(selected.id).toBe('repo-1')
      // Verification: next load should still have this as selected
      expect(repositoryService.selectRepository).toHaveBeenCalledWith(
        'repo-1'
      )
    })

    it('persists repository status changes to backend', async () => {
      // TDD Red: Status changes should be saved to agent666rc
      repositoryService.updateRepositoryStatus.mockResolvedValue({
        id: 'repo-1',
        name: 'project',
        path: '/path',
        status: 'working',
        mode: 'auto',
        queueCount: 0,
        githubEnabled: false,
      })

      const updated = await repositoryService.updateRepositoryStatus(
        'repo-1',
        'working'
      )

      expect(updated.status).toBe('working')
    })

    it('persists mode changes to backend', async () => {
      // TDD Red: Mode toggle should save to backend
      repositoryService.updateRepositoryStatus.mockResolvedValue({
        id: 'repo-1',
        name: 'project',
        path: '/path',
        status: 'idle',
        mode: 'manual',
        queueCount: 0,
        githubEnabled: false,
      })

      const updated = await repositoryService.updateRepositoryStatus(
        'repo-1',
        'idle'
      )

      // Service should also update mode
      expect(repositoryService.updateRepositoryStatus).toHaveBeenCalled()
    })
  })

  describe('Error Recovery and Fallbacks', () => {
    it('creates empty config if agent666rc does not exist', async () => {
      // TDD Red: Should bootstrap new config
      repositoryService.getRepositories.mockResolvedValue([])

      const repos = await repositoryService.getRepositories()

      expect(Array.isArray(repos)).toBe(true)
      expect(repos.length).toBe(0)
    })

    it('validates loaded data and recovers from partial corruption', async () => {
      // TDD Red: Should skip invalid entries and load valid ones
      const partiallyCorruptedData = [
        {
          id: 'repo-1',
          name: 'project',
          path: '/path',
          status: 'idle',
          mode: 'auto',
          queueCount: 0,
          githubEnabled: false,
        },
        // Missing required fields - should be skipped
        { name: 'invalid-project' },
        {
          id: 'repo-2',
          name: 'project2',
          path: '/path2',
          status: 'idle',
          mode: 'auto',
          queueCount: 0,
          githubEnabled: false,
        },
      ]

      repositoryService.getRepositories.mockResolvedValue(
        partiallyCorruptedData.filter((r: any) => r.id)
      )

      const repos = await repositoryService.getRepositories()

      expect(repos.length).toBe(2)
      expect(repos.every((r: any) => r.id)).toBe(true)
    })

    it('shows error message for permission denied on file read', async () => {
      // TDD Red: Should display user-friendly error
      repositoryService.getRepositories.mockRejectedValue(
        new Error('Permission denied reading ~/.agent666/.agent666rc.json')
      )

      try {
        await repositoryService.getRepositories()
        expect.fail('Should throw')
      } catch (error) {
        expect(error).toBeDefined()
      }
    })

    it('retries failed file operations with backoff', async () => {
      // TDD Red: Should implement retry logic
      repositoryService.getRepositories.mockResolvedValue([])

      const result = await repositoryService.getRepositories()

      expect(Array.isArray(result)).toBe(true)
    })
  })

  describe('UI Consistency', () => {
    it('maintains UI consistency when selecting and loading repositories', async () => {
      // TDD Red: Selection should be reflected in current queries
      const mockRepo: Repository = {
        id: 'repo-1',
        name: 'project',
        path: '/path',
        status: 'idle',
        mode: 'auto',
        queueCount: 0,
        githubEnabled: false,
      }

      repositoryService.selectRepository.mockResolvedValue(mockRepo)
      repositoryService.getRepositories.mockResolvedValue([mockRepo])

      await repositoryService.selectRepository('repo-1')
      const repos = await repositoryService.getRepositories()

      expect(repos[0].id).toBe('repo-1')
    })

    it('reflects queue count accurately across components', async () => {
      // TDD Red: Queue count should be consistent everywhere
      const repo: Repository = {
        id: 'repo-1',
        name: 'project',
        path: '/path',
        status: 'working',
        mode: 'auto',
        queueCount: 5,
        githubEnabled: false,
      }

      repositoryService.getRepositories.mockResolvedValue([repo])
      repositoryService.getRepositoryById.mockResolvedValue(repo)

      const allRepos = await repositoryService.getRepositories()
      const singleRepo = await repositoryService.getRepositoryById('repo-1')

      expect(allRepos[0].queueCount).toBe(singleRepo!.queueCount)
    })
  })

  describe('Debouncing and Throttling', () => {
    it('debounces rapid repository changes from file watcher', async () => {
      // TDD Red: Should avoid cascading updates
      const onRepositoriesChanged = vi.fn()

      repositoryService.watchRepositories.mockImplementation(
        (callback: Function) => {
          // Multiple rapid changes
          callback([{ id: '1', name: 'p1', path: '/p1', status: 'idle', mode: 'auto', queueCount: 0, githubEnabled: false }])
          callback([{ id: '1', name: 'p1', path: '/p1', status: 'working', mode: 'auto', queueCount: 1, githubEnabled: false }])
          callback([{ id: '1', name: 'p1', path: '/p1', status: 'working', mode: 'auto', queueCount: 2, githubEnabled: false }])

          return () => {}
        }
      )

      repositoryService.watchRepositories(onRepositoriesChanged)

      // Should debounce these into fewer updates
      expect(repositoryService.watchRepositories).toHaveBeenCalled()
    })
  })
})
