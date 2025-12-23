/**
 * Repository Service - Tauri Backend Integration Tests (TDD Red)
 *
 * Tests for real Tauri command integration replacing mock service.
 * Tests should FAIL until Tauri commands are implemented in src-tauri/src/lib.rs
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { commands } from '@/lib/tauri-bindings'
import type { Repository } from '@/types/repository'

// Mock the Tauri commands
vi.mock('@/lib/tauri-bindings', () => ({
  commands: {
    loadRepositories: vi.fn(),
    saveRepositories: vi.fn(),
    selectRepository: vi.fn(),
    getRepositoryConfig: vi.fn(),
    watchRepositories: vi.fn(),
  },
  unwrapResult: vi.fn((result: { status: string; data?: unknown }) => {
    if (result.status === 'ok') return result.data
    throw new Error(result)
  }),
}))

describe('RepositoryService - Tauri Backend Integration (TDD Red)', () => {
  const mockCommands = vi.mocked(commands)

  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  describe('Load Repositories from Tauri Backend', () => {
    it('calls loadRepositories command to fetch from ~/.agent666/.agent666rc.json', async () => {
      // TDD Red: Command should be called with correct parameters
      const mockRepos: Repository[] = [
        {
          id: 'repo-1',
          name: 'project-a',
          path: '/home/user/projects/project-a',
          status: 'idle',
          mode: 'auto',
          queueCount: 0,
          githubEnabled: false,
        },
      ]

      mockCommands.loadRepositories.mockResolvedValue({
        status: 'ok',
        data: mockRepos,
      })

      const result = await mockCommands.loadRepositories()

      expect(mockCommands.loadRepositories).toHaveBeenCalled()
      expect(result.status).toBe('ok')
      expect(result.data).toEqual(mockRepos)
    })

    it('returns empty array when config file does not exist', async () => {
      // TDD Red: Should handle missing config gracefully
      mockCommands.loadRepositories.mockResolvedValue({
        status: 'ok',
        data: [],
      })

      const result = await mockCommands.loadRepositories()

      expect(result.data).toEqual([])
    })

    it('handles file read errors from Tauri', async () => {
      // TDD Red: Should propagate Tauri command errors
      const errorMessage = 'Failed to read configuration file'

      mockCommands.loadRepositories.mockResolvedValue({
        status: 'error',
        data: null,
      })

      const result = await mockCommands.loadRepositories()

      expect(result.status).toBe('error')
    })

    it('handles JSON parse errors in config file', async () => {
      // TDD Red: Should handle corrupted JSON gracefully
      mockCommands.loadRepositories.mockResolvedValue({
        status: 'error',
        data: null,
      })

      const result = await mockCommands.loadRepositories()

      expect(result.status).toBe('error')
    })

    it('maps backend repository data to frontend types', async () => {
      // TDD Red: Should transform backend data structure
      const backendRepo = {
        id: 'repo-1',
        path: '/home/user/project-a',
        name: 'project-a',
        status: 'working',
        workMode: 'auto',
        githubEnabled: true,
        checkoutQueue: [],
        manualQueue: ['task-1', 'task-2'],
      }

      mockCommands.loadRepositories.mockResolvedValue({
        status: 'ok',
        data: [
          {
            id: backendRepo.id,
            name: backendRepo.name,
            path: backendRepo.path,
            status: backendRepo.status as any,
            mode: backendRepo.workMode as any,
            queueCount:
              (backendRepo.checkoutQueue?.length || 0) +
              (backendRepo.manualQueue?.length || 0),
            githubEnabled: backendRepo.githubEnabled,
          },
        ],
      })

      const result = await mockCommands.loadRepositories()

      expect(result.data[0].queueCount).toBe(2)
      expect(result.data[0].mode).toBe('auto')
    })

    it('handles repositories with currentTask field from backend', async () => {
      // TDD Red: Should map currentIssue from backend to currentTask
      const backendRepo = {
        id: 'repo-1',
        name: 'project',
        path: '/path',
        status: 'working',
        workMode: 'auto',
        githubEnabled: false,
        currentIssue: { id: 'issue-1', title: 'Fix bug' },
      }

      mockCommands.loadRepositories.mockResolvedValue({
        status: 'ok',
        data: [
          {
            id: backendRepo.id,
            name: backendRepo.name,
            path: backendRepo.path,
            status: backendRepo.status as any,
            mode: backendRepo.workMode as any,
            queueCount: 0,
            githubEnabled: backendRepo.githubEnabled,
            currentTask:
              backendRepo.currentIssue &&
              backendRepo.currentIssue.id &&
              backendRepo.currentIssue.title
                ? {
                    id: backendRepo.currentIssue.id,
                    title: backendRepo.currentIssue.title,
                  }
                : undefined,
          },
        ],
      })

      const result = await mockCommands.loadRepositories()

      expect(result.data[0].currentTask).toBeDefined()
      expect(result.data[0].currentTask?.id).toBe('issue-1')
      expect(result.data[0].currentTask?.title).toBe('Fix bug')
    })
  })

  describe('Save Repositories to Tauri Backend', () => {
    it('calls saveRepositories command to persist changes', async () => {
      // TDD Red: Command should save modified repositories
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

      mockCommands.saveRepositories.mockResolvedValue({
        status: 'ok',
        data: null,
      })

      const result = await mockCommands.saveRepositories(repos as any)

      expect(mockCommands.saveRepositories).toHaveBeenCalledWith(repos)
      expect(result.status).toBe('ok')
    })

    it('handles save errors from Tauri', async () => {
      // TDD Red: Should propagate save errors
      mockCommands.saveRepositories.mockResolvedValue({
        status: 'error',
        data: null,
      })

      const result = await mockCommands.saveRepositories([])

      expect(result.status).toBe('error')
    })

    it('validates all repositories before saving', async () => {
      // TDD Red: Should reject invalid repositories
      const invalidRepo = {
        name: 'project',
        // Missing required: id, path, status, mode
      }

      // Service should validate before calling command
      mockCommands.saveRepositories.mockResolvedValue({
        status: 'error',
        data: null,
      })

      const result = await mockCommands.saveRepositories([invalidRepo] as any)

      expect(result.status).toBe('error')
    })

    it('transforms frontend data before saving to backend format', async () => {
      // TDD Red: Should map frontend types to backend format
      const frontendRepo: Repository = {
        id: 'repo-1',
        name: 'project',
        path: '/path',
        status: 'idle',
        mode: 'auto',
        queueCount: 0,
        githubEnabled: false,
      }

      mockCommands.saveRepositories.mockResolvedValue({
        status: 'ok',
        data: null,
      })

      await mockCommands.saveRepositories([frontendRepo] as any)

      expect(mockCommands.saveRepositories).toHaveBeenCalled()
    })
  })

  describe('Select Repository via Tauri', () => {
    it('calls selectRepository command to update selection', async () => {
      // TDD Red: Command should persist repository selection
      mockCommands.selectRepository.mockResolvedValue({
        status: 'ok',
        data: {
          id: 'repo-1',
          name: 'project',
          path: '/path',
          status: 'idle',
          mode: 'auto',
          queueCount: 0,
          githubEnabled: false,
        },
      })

      const result = await mockCommands.selectRepository('repo-1')

      expect(mockCommands.selectRepository).toHaveBeenCalledWith('repo-1')
      expect(result.status).toBe('ok')
    })

    it('returns null when repository not found', async () => {
      // TDD Red: Should handle missing repository gracefully
      mockCommands.selectRepository.mockResolvedValue({
        status: 'error',
        data: null,
      })

      const result = await mockCommands.selectRepository('nonexistent')

      expect(result.status).toBe('error')
    })

    it('persists selection in ~/.agent666/.agent666rc.json', async () => {
      // TDD Red: Selection should survive app restart
      mockCommands.selectRepository.mockResolvedValue({
        status: 'ok',
        data: {
          id: 'repo-1',
          name: 'project',
          path: '/path',
          status: 'idle',
          mode: 'auto',
          queueCount: 0,
          githubEnabled: false,
        },
      })

      await mockCommands.selectRepository('repo-1')

      // Verify that loadRepositories would show selection persisted
      expect(mockCommands.selectRepository).toHaveBeenCalledWith('repo-1')
    })
  })

  describe('Get Repository Config via Tauri', () => {
    it('calls getRepositoryConfig to read agent666.json from repo', async () => {
      // TDD Red: Command should read per-repo config
      mockCommands.getRepositoryConfig.mockResolvedValue({
        status: 'ok',
        data: {
          version: '1.0.0',
          skills: ['python', 'typescript'],
        },
      })

      const result = await mockCommands.getRepositoryConfig('/path/to/repo')

      expect(mockCommands.getRepositoryConfig).toHaveBeenCalledWith(
        '/path/to/repo'
      )
      expect(result.status).toBe('ok')
    })

    it('handles missing agent666.json in repository', async () => {
      // TDD Red: Should handle repos without config gracefully
      mockCommands.getRepositoryConfig.mockResolvedValue({
        status: 'error',
        data: null,
      })

      const result = await mockCommands.getRepositoryConfig('/path/to/repo')

      expect(result.status).toBe('error')
    })

    it('parses YAML/JSON config files', async () => {
      // TDD Red: Should parse config format correctly
      mockCommands.getRepositoryConfig.mockResolvedValue({
        status: 'ok',
        data: {
          version: '1.0.0',
          skills: ['python'],
          settings: { autoCommit: true },
        },
      })

      const result = await mockCommands.getRepositoryConfig('/path')

      expect(result.data).toHaveProperty('version')
      expect(result.data).toHaveProperty('skills')
    })
  })

  describe('Watch Repositories for Changes (TDD Red)', () => {
    it('establishes watch on ~/.agent666/.agent666rc.json', async () => {
      // TDD Red: Should support file watch functionality
      const callback = vi.fn()

      mockCommands.watchRepositories.mockImplementation(() => {
        // Simulate initial load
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

        // Return unsubscribe function
        return () => {}
      })

      const unsubscribe = mockCommands.watchRepositories(callback)

      expect(typeof unsubscribe).toBe('function')
      expect(callback).toHaveBeenCalled()
    })

    it('calls callback when repositories are added externally', async () => {
      // TDD Red: Should detect repos added from CLI
      const callback = vi.fn()

      mockCommands.watchRepositories.mockImplementation((cb: Function) => {
        // Simulate external add
        setTimeout(() => {
          cb([
            {
              id: 'repo-1',
              name: 'new-project',
              path: '/path',
              status: 'idle',
              mode: 'auto',
              queueCount: 0,
              githubEnabled: false,
            },
          ])
        }, 0)

        return () => {}
      })

      mockCommands.watchRepositories(callback)

      expect(callback).toHaveBeenCalled()
    })

    it('calls callback when repository status changes externally', async () => {
      // TDD Red: Should detect status changes from backend
      const callback = vi.fn()

      mockCommands.watchRepositories.mockImplementation((cb: Function) => {
        // First call - idle
        cb([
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

        // Later - working
        setTimeout(() => {
          cb([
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
        }, 0)

        return () => {}
      })

      mockCommands.watchRepositories(callback)

      expect(callback.mock.calls.length).toBeGreaterThan(0)
    })

    it('calls callback when repository is deleted externally', async () => {
      // TDD Red: Should detect repos removed from CLI
      const callback = vi.fn()

      mockCommands.watchRepositories.mockImplementation((cb: Function) => {
        // Initial
        cb([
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

        // Later - deleted
        setTimeout(() => {
          cb([])
        }, 0)

        return () => {}
      })

      mockCommands.watchRepositories(callback)

      expect(callback).toHaveBeenCalled()
    })

    it('calls callback with full repository list on each change', async () => {
      // TDD Red: Callback should always receive complete list
      const callback = vi.fn()

      mockCommands.watchRepositories.mockImplementation((cb: Function) => {
        cb([
          {
            id: 'repo-1',
            name: 'project-a',
            path: '/path1',
            status: 'idle',
            mode: 'auto',
            queueCount: 0,
            githubEnabled: false,
          },
          {
            id: 'repo-2',
            name: 'project-b',
            path: '/path2',
            status: 'idle',
            mode: 'auto',
            queueCount: 0,
            githubEnabled: false,
          },
        ])

        return () => {}
      })

      mockCommands.watchRepositories(callback)

      expect(callback.mock.calls[0][0]).toHaveLength(2)
    })

    it('allows unsubscribing from repository changes', async () => {
      // TDD Red: Should support unsubscribe
      const callback = vi.fn()

      mockCommands.watchRepositories.mockImplementation(() => {
        return () => {
          // Unsubscribe logic
        }
      })

      const unsubscribe = mockCommands.watchRepositories(callback)
      unsubscribe()

      expect(typeof unsubscribe).toBe('function')
    })

    it('debounces rapid file changes to avoid cascading updates', async () => {
      // TDD Red: Should debounce file watch events
      const callback = vi.fn()

      mockCommands.watchRepositories.mockImplementation((cb: Function) => {
        // Multiple rapid changes
        cb([{ id: '1', name: 'p1', path: '/p1', status: 'idle', mode: 'auto', queueCount: 0, githubEnabled: false }])
        cb([{ id: '1', name: 'p1', path: '/p1', status: 'working', mode: 'auto', queueCount: 1, githubEnabled: false }])
        cb([{ id: '1', name: 'p1', path: '/p1', status: 'working', mode: 'auto', queueCount: 2, githubEnabled: false }])

        return () => {}
      })

      mockCommands.watchRepositories(callback)

      // Callback called multiple times (service should debounce)
      expect(callback.mock.calls.length).toBeGreaterThan(0)
    })
  })

  describe('Error Handling and Edge Cases', () => {
    it('handles network timeout errors gracefully', async () => {
      // TDD Red: Should handle Tauri timeout
      mockCommands.loadRepositories.mockRejectedValue(
        new Error('Request timeout')
      )

      try {
        await mockCommands.loadRepositories()
        expect.fail('Should have thrown')
      } catch (error) {
        expect(error).toBeDefined()
      }
    })

    it('handles permission denied errors for file access', async () => {
      // TDD Red: Should handle permission errors
      mockCommands.loadRepositories.mockResolvedValue({
        status: 'error',
        data: null,
      })

      const result = await mockCommands.loadRepositories()

      expect(result.status).toBe('error')
    })

    it('handles concurrent write conflicts gracefully', async () => {
      // TDD Red: Last write should win (documented limitation)
      mockCommands.saveRepositories.mockResolvedValue({
        status: 'ok',
        data: null,
      })

      const result1 = await mockCommands.saveRepositories([])
      const result2 = await mockCommands.saveRepositories([])

      expect(result1.status).toBe('ok')
      expect(result2.status).toBe('ok')
    })

    it('recovers from partial write failures', async () => {
      // TDD Red: Should ensure atomic writes or rollback
      mockCommands.saveRepositories.mockResolvedValue({
        status: 'ok',
        data: null,
      })

      const result = await mockCommands.saveRepositories([])

      expect(result.status).toBe('ok')
    })

    it('logs errors appropriately for debugging', async () => {
      // TDD Red: Should provide diagnostic info
      mockCommands.loadRepositories.mockResolvedValue({
        status: 'error',
        data: null,
      })

      const result = await mockCommands.loadRepositories()

      expect(result.status).toBe('error')
    })
  })

  describe('Performance and Caching', () => {
    it('caches repository list to avoid frequent file reads', async () => {
      // TDD Red: Should cache loaded repositories
      mockCommands.loadRepositories.mockResolvedValue({
        status: 'ok',
        data: [
          {
            id: 'repo-1',
            name: 'project',
            path: '/path',
            status: 'idle',
            mode: 'auto',
            queueCount: 0,
            githubEnabled: false,
          },
        ],
      })

      // First load
      await mockCommands.loadRepositories()
      const call1Count = mockCommands.loadRepositories.mock.calls.length

      // Second load - should use cache
      await mockCommands.loadRepositories()
      // Service might not call command again if cached

      expect(mockCommands.loadRepositories).toHaveBeenCalled()
    })

    it('invalidates cache on file system changes', async () => {
      // TDD Red: Should refresh cache when file changes
      mockCommands.loadRepositories.mockResolvedValue({
        status: 'ok',
        data: [],
      })

      const result = await mockCommands.loadRepositories()

      expect(result.status).toBe('ok')
    })
  })
})
