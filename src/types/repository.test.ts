import { describe, it, expect } from 'vitest'
import type {
  Repository,
  RepositoryStatus,
  RepositoryMode,
  RepositoryTask,
} from './repository'

describe('Repository Types', () => {
  describe('RepositoryStatus Type', () => {
    it('accepts valid status values', () => {
      const statuses: RepositoryStatus[] = [
        'idle',
        'working',
        'pending',
        'error',
      ]

      statuses.forEach(status => {
        expect(['idle', 'working', 'pending', 'error']).toContain(status)
      })
    })
  })

  describe('RepositoryMode Type', () => {
    it('accepts valid mode values', () => {
      const modes: RepositoryMode[] = ['auto', 'manual']

      modes.forEach(mode => {
        expect(['auto', 'manual']).toContain(mode)
      })
    })
  })

  describe('RepositoryTask Type', () => {
    it('requires id and title fields', () => {
      const task: RepositoryTask = {
        id: 'task-1',
        title: 'Run tests',
      }

      expect(task.id).toBeDefined()
      expect(task.title).toBeDefined()
    })
  })

  describe('Repository Type Structure', () => {
    it('has all required fields', () => {
      const repo: Repository = {
        id: 'repo-1',
        name: 'my-project',
        path: '/home/user/projects/my-project',
        status: 'idle',
        mode: 'auto',
        queueCount: 0,
        githubEnabled: false,
      }

      expect(repo.id).toBe('repo-1')
      expect(repo.name).toBe('my-project')
      expect(repo.path).toBe('/home/user/projects/my-project')
      expect(repo.status).toBe('idle')
      expect(repo.mode).toBe('auto')
      expect(repo.queueCount).toBe(0)
      expect(repo.githubEnabled).toBe(false)
    })

    it('allows optional currentTask field', () => {
      const repoWithTask: Repository = {
        id: 'repo-1',
        name: 'my-project',
        path: '/home/user/projects/my-project',
        status: 'working',
        mode: 'auto',
        currentTask: {
          id: 'task-1',
          title: 'Running tests',
        },
        queueCount: 2,
        githubEnabled: true,
      }

      expect(repoWithTask.currentTask).toBeDefined()
      expect(repoWithTask.currentTask?.id).toBe('task-1')
      expect(repoWithTask.currentTask?.title).toBe('Running tests')
    })

    it('allows omitting currentTask field', () => {
      const repoWithoutTask: Repository = {
        id: 'repo-1',
        name: 'my-project',
        path: '/home/user/projects/my-project',
        status: 'idle',
        mode: 'manual',
        queueCount: 0,
        githubEnabled: false,
      }

      expect(repoWithoutTask.currentTask).toBeUndefined()
    })

    it('requires all basic fields regardless of status', () => {
      const statuses: RepositoryStatus[] = [
        'idle',
        'working',
        'pending',
        'error',
      ]

      statuses.forEach(status => {
        const repo: Repository = {
          id: `repo-${status}`,
          name: `project-${status}`,
          path: `/projects/${status}`,
          status,
          mode: 'auto',
          queueCount: 0,
          githubEnabled: false,
        }

        expect(repo).toBeDefined()
        expect(repo.status).toBe(status)
      })
    })
  })

  describe('Repository Type with Different Modes', () => {
    it('accepts auto mode repositories', () => {
      const autoRepo: Repository = {
        id: 'repo-auto',
        name: 'auto-project',
        path: '/home/user/auto-project',
        status: 'working',
        mode: 'auto',
        queueCount: 5,
        githubEnabled: true,
      }

      expect(autoRepo.mode).toBe('auto')
    })

    it('accepts manual mode repositories', () => {
      const manualRepo: Repository = {
        id: 'repo-manual',
        name: 'manual-project',
        path: '/home/user/manual-project',
        status: 'idle',
        mode: 'manual',
        queueCount: 0,
        githubEnabled: false,
      }

      expect(manualRepo.mode).toBe('manual')
    })
  })

  describe('Repository Type with Queue Information', () => {
    it('allows zero queue count for idle repositories', () => {
      const repo: Repository = {
        id: 'repo-1',
        name: 'project',
        path: '/path',
        status: 'idle',
        mode: 'auto',
        queueCount: 0,
        githubEnabled: false,
      }

      expect(repo.queueCount).toBe(0)
    })

    it('allows positive queue count for working repositories', () => {
      const repo: Repository = {
        id: 'repo-1',
        name: 'project',
        path: '/path',
        status: 'working',
        mode: 'auto',
        queueCount: 10,
        githubEnabled: false,
      }

      expect(repo.queueCount).toBe(10)
    })

    it('allows different queue counts for different repositories', () => {
      const repos: Repository[] = [
        {
          id: 'repo-1',
          name: 'project-1',
          path: '/path1',
          status: 'working',
          mode: 'auto',
          queueCount: 3,
          githubEnabled: false,
        },
        {
          id: 'repo-2',
          name: 'project-2',
          path: '/path2',
          status: 'pending',
          mode: 'manual',
          queueCount: 7,
          githubEnabled: true,
        },
      ]

      expect(repos[0].queueCount).toBe(3)
      expect(repos[1].queueCount).toBe(7)
    })
  })

  describe('Repository Type with GitHub Integration', () => {
    it('allows githubEnabled flag for repositories', () => {
      const repoWithGithub: Repository = {
        id: 'repo-1',
        name: 'github-project',
        path: '/path',
        status: 'idle',
        mode: 'auto',
        queueCount: 0,
        githubEnabled: true,
      }

      expect(repoWithGithub.githubEnabled).toBe(true)
    })

    it('allows repositories without GitHub enabled', () => {
      const repoWithoutGithub: Repository = {
        id: 'repo-1',
        name: 'local-project',
        path: '/path',
        status: 'idle',
        mode: 'auto',
        queueCount: 0,
        githubEnabled: false,
      }

      expect(repoWithoutGithub.githubEnabled).toBe(false)
    })
  })

  describe('Repository Type Edge Cases', () => {
    it('handles repositories with very long names', () => {
      const longName = 'a'.repeat(255)
      const repo: Repository = {
        id: 'repo-long',
        name: longName,
        path: '/path',
        status: 'idle',
        mode: 'auto',
        queueCount: 0,
        githubEnabled: false,
      }

      expect(repo.name).toBe(longName)
    })

    it('handles repositories with special characters in paths', () => {
      const specialPath = '/home/user/project (copy)/src/[id]'
      const repo: Repository = {
        id: 'repo-special',
        name: 'project',
        path: specialPath,
        status: 'idle',
        mode: 'auto',
        queueCount: 0,
        githubEnabled: false,
      }

      expect(repo.path).toBe(specialPath)
    })

    it('handles repositories with high queue counts', () => {
      const repo: Repository = {
        id: 'repo-high-queue',
        name: 'busy-project',
        path: '/path',
        status: 'working',
        mode: 'auto',
        queueCount: 1000,
        githubEnabled: false,
      }

      expect(repo.queueCount).toBe(1000)
    })

    it('handles repositories with very long task titles', () => {
      const longTitle = 'Run integration tests and generate coverage report '.repeat(5)
      const repo: Repository = {
        id: 'repo-long-task',
        name: 'project',
        path: '/path',
        status: 'working',
        mode: 'auto',
        currentTask: {
          id: 'task-long',
          title: longTitle,
        },
        queueCount: 5,
        githubEnabled: false,
      }

      expect(repo.currentTask?.title).toBe(longTitle)
    })
  })
})
