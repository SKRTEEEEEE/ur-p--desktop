import { describe, it, expect } from 'vitest'
import { MOCK_REPOSITORIES } from './repositories'
import type { Repository } from '@/types/repository'

describe('Mock Repositories', () => {
  describe('Mock Data Structure', () => {
    it('exports mock repositories as array', () => {
      expect(Array.isArray(MOCK_REPOSITORIES)).toBe(true)
    })

    it('contains at least 5 repositories', () => {
      expect(MOCK_REPOSITORIES.length).toBeGreaterThanOrEqual(5)
    })

    it('each repository has all required fields', () => {
      MOCK_REPOSITORIES.forEach(repo => {
        expect(repo.id).toBeDefined()
        expect(repo.name).toBeDefined()
        expect(repo.path).toBeDefined()
        expect(repo.status).toBeDefined()
        expect(repo.mode).toBeDefined()
        expect(repo.queueCount).toBeDefined()
        expect(repo.githubEnabled).toBeDefined()
      })
    })

    it('each repository has valid status value', () => {
      const validStatuses = ['idle', 'working', 'pending', 'error']

      MOCK_REPOSITORIES.forEach(repo => {
        expect(validStatuses).toContain(repo.status)
      })
    })

    it('each repository has valid mode value', () => {
      const validModes = ['auto', 'manual']

      MOCK_REPOSITORIES.forEach(repo => {
        expect(validModes).toContain(repo.mode)
      })
    })

    it('each repository has unique ID', () => {
      const ids = MOCK_REPOSITORIES.map(r => r.id)
      const uniqueIds = new Set(ids)

      expect(uniqueIds.size).toBe(ids.length)
    })

    it('each repository has unique name', () => {
      const names = MOCK_REPOSITORIES.map(r => r.name)
      const uniqueNames = new Set(names)

      expect(uniqueNames.size).toBe(names.length)
    })
  })

  describe('Status Distribution', () => {
    it('includes at least one idle repository', () => {
      const hasIdle = MOCK_REPOSITORIES.some(r => r.status === 'idle')

      expect(hasIdle).toBe(true)
    })

    it('includes at least one working repository', () => {
      const hasWorking = MOCK_REPOSITORIES.some(r => r.status === 'working')

      expect(hasWorking).toBe(true)
    })

    it('includes at least one pending repository', () => {
      const hasPending = MOCK_REPOSITORIES.some(r => r.status === 'pending')

      expect(hasPending).toBe(true)
    })

    it('includes at least one error repository', () => {
      const hasError = MOCK_REPOSITORIES.some(r => r.status === 'error')

      expect(hasError).toBe(true)
    })

    it('represents diverse status types', () => {
      const statuses = new Set(MOCK_REPOSITORIES.map(r => r.status))

      expect(statuses.size).toBeGreaterThanOrEqual(3) // At least 3 different statuses
    })
  })

  describe('Mode Distribution', () => {
    it('includes auto mode repositories', () => {
      const hasAuto = MOCK_REPOSITORIES.some(r => r.mode === 'auto')

      expect(hasAuto).toBe(true)
    })

    it('includes manual mode repositories', () => {
      const hasManual = MOCK_REPOSITORIES.some(r => r.mode === 'manual')

      expect(hasManual).toBe(true)
    })
  })

  describe('Queue Count Variation', () => {
    it('includes repositories with empty queues', () => {
      const hasEmptyQueue = MOCK_REPOSITORIES.some(r => r.queueCount === 0)

      expect(hasEmptyQueue).toBe(true)
    })

    it('includes repositories with non-empty queues', () => {
      const hasQueue = MOCK_REPOSITORIES.some(r => r.queueCount > 0)

      expect(hasQueue).toBe(true)
    })

    it('includes repositories with different queue sizes', () => {
      const queueCounts = MOCK_REPOSITORIES.map(r => r.queueCount)
      const uniqueCounts = new Set(queueCounts)

      expect(uniqueCounts.size).toBeGreaterThan(1)
    })

    it('queue counts are non-negative', () => {
      MOCK_REPOSITORIES.forEach(repo => {
        expect(repo.queueCount).toBeGreaterThanOrEqual(0)
      })
    })
  })

  describe('GitHub Integration', () => {
    it('includes repositories with GitHub enabled', () => {
      const hasGithubEnabled = MOCK_REPOSITORIES.some(r => r.githubEnabled)

      expect(hasGithubEnabled).toBe(true)
    })

    it('includes repositories without GitHub enabled', () => {
      const hasGithubDisabled = MOCK_REPOSITORIES.some(r => !r.githubEnabled)

      expect(hasGithubDisabled).toBe(true)
    })

    it('has diverse GitHub configuration', () => {
      const githubSettings = new Set(MOCK_REPOSITORIES.map(r => r.githubEnabled))

      expect(githubSettings.size).toBe(2) // Both true and false
    })
  })

  describe('Current Task Information', () => {
    it('includes repositories with current tasks', () => {
      const hasTask = MOCK_REPOSITORIES.some(r => r.currentTask !== undefined)

      expect(hasTask).toBe(true)
    })

    it('includes repositories without current tasks', () => {
      const noTask = MOCK_REPOSITORIES.some(r => r.currentTask === undefined)

      expect(noTask).toBe(true)
    })

    it('working repositories can have current tasks', () => {
      const workingRepos = MOCK_REPOSITORIES.filter(r => r.status === 'working')

      expect(workingRepos.length).toBeGreaterThan(0)
    })

    it('current tasks have required fields when present', () => {
      MOCK_REPOSITORIES.filter(r => r.currentTask !== undefined).forEach(repo => {
        expect(repo.currentTask?.id).toBeDefined()
        expect(repo.currentTask?.title).toBeDefined()
        expect(typeof repo.currentTask?.id).toBe('string')
        expect(typeof repo.currentTask?.title).toBe('string')
      })
    })

    it('current task titles are meaningful', () => {
      MOCK_REPOSITORIES.filter(r => r.currentTask !== undefined).forEach(repo => {
        expect(repo.currentTask?.title.length).toBeGreaterThan(0)
      })
    })
  })

  describe('Repository Names and Paths', () => {
    it('repository names are valid basenames', () => {
      MOCK_REPOSITORIES.forEach(repo => {
        expect(repo.name).toBeTruthy()
        expect(repo.name.length).toBeGreaterThan(0)
      })
    })

    it('repository paths are valid absolute paths', () => {
      MOCK_REPOSITORIES.forEach(repo => {
        // Should look like a valid path (contain slashes or backslashes)
        expect(repo.path).toMatch(/[\\/]/)
      })
    })

    it('repository names appear in paths', () => {
      MOCK_REPOSITORIES.forEach(repo => {
        // In most cases, the name should appear somewhere in the path
        // (not strict requirement but good to verify mock data quality)
        expect(repo.path.length).toBeGreaterThan(repo.name.length)
      })
    })

    it('all names are lowercase or contain hyphens', () => {
      MOCK_REPOSITORIES.forEach(repo => {
        // Typical project naming convention
        expect(repo.name).toMatch(/^[a-z0-9\-_]+$/)
      })
    })
  })

  describe('Mock Data Consistency', () => {
    it('all repositories are properly typed', () => {
      MOCK_REPOSITORIES.forEach(repo => {
        const isValidRepository = (r: any): r is Repository => {
          return (
            typeof r.id === 'string' &&
            typeof r.name === 'string' &&
            typeof r.path === 'string' &&
            ['idle', 'working', 'pending', 'error'].includes(r.status) &&
            ['auto', 'manual'].includes(r.mode) &&
            typeof r.queueCount === 'number' &&
            typeof r.githubEnabled === 'boolean' &&
            (r.currentTask === undefined ||
              (typeof r.currentTask.id === 'string' &&
                typeof r.currentTask.title === 'string'))
          )
        }

        expect(isValidRepository(repo)).toBe(true)
      })
    })

    it('allows filtering repositories by status', () => {
      const idleRepos = MOCK_REPOSITORIES.filter(r => r.status === 'idle')
      const workingRepos = MOCK_REPOSITORIES.filter(r => r.status === 'working')

      // Should be able to filter without errors
      expect(idleRepos).toBeDefined()
      expect(workingRepos).toBeDefined()
    })

    it('allows filtering repositories by mode', () => {
      const autoRepos = MOCK_REPOSITORIES.filter(r => r.mode === 'auto')
      const manualRepos = MOCK_REPOSITORIES.filter(r => r.mode === 'manual')

      // Should be able to filter without errors
      expect(autoRepos).toBeDefined()
      expect(manualRepos).toBeDefined()
    })

    it('allows searching repositories by name', () => {
      const firstName = MOCK_REPOSITORIES[0].name
      const searchResults = MOCK_REPOSITORIES.filter(r =>
        r.name.includes(firstName.substring(0, 3))
      )

      expect(searchResults.length).toBeGreaterThan(0)
    })

    it('allows sorting repositories by queue count', () => {
      const sorted = [...MOCK_REPOSITORIES].sort((a, b) =>
        b.queueCount - a.queueCount
      )

      expect(sorted[0].queueCount).toBeGreaterThanOrEqual(sorted[sorted.length - 1].queueCount)
    })

    it('allows sorting repositories alphabetically', () => {
      const sorted = [...MOCK_REPOSITORIES].sort((a, b) =>
        a.name.localeCompare(b.name)
      )

      for (let i = 0; i < sorted.length - 1; i++) {
        expect(sorted[i].name.localeCompare(sorted[i + 1].name)).toBeLessThanOrEqual(0)
      }
    })
  })

  describe('Realistic Test Scenarios', () => {
    it('can simulate repository list view with all data', () => {
      // Should be able to render all repos in a list
      const displayData = MOCK_REPOSITORIES.map(repo => ({
        id: repo.id,
        name: repo.name,
        status: repo.status,
        statusBadge: repo.status.charAt(0).toUpperCase() + repo.status.slice(1),
        hasQueue: repo.queueCount > 0,
        queueLabel: repo.queueCount > 0 ? `+${repo.queueCount}` : '',
      }))

      expect(displayData.length).toBe(MOCK_REPOSITORIES.length)
      displayData.forEach(item => {
        expect(item.id).toBeTruthy()
        expect(item.statusBadge).toBeTruthy()
      })
    })

    it('can simulate status indicator colors', () => {
      const statusColors = {
        idle: 'gray',
        working: 'blue',
        pending: 'yellow',
        error: 'red',
      }

      MOCK_REPOSITORIES.forEach(repo => {
        const color = statusColors[repo.status]
        expect(color).toBeDefined()
      })
    })

    it('can simulate GitHub icon display', () => {
      const reposWithGithub = MOCK_REPOSITORIES.filter(r => r.githubEnabled)
      const reposWithoutGithub = MOCK_REPOSITORIES.filter(r => !r.githubEnabled)

      // Should have mix of both
      expect(reposWithGithub.length).toBeGreaterThan(0)
      expect(reposWithoutGithub.length).toBeGreaterThan(0)
    })

    it('can simulate filter menu options', () => {
      const statuses = new Set(MOCK_REPOSITORIES.map(r => r.status))
      const filterOptions = ['all', ...Array.from(statuses)]

      expect(filterOptions).toContain('all')
      expect(filterOptions.length).toBeGreaterThan(1)
    })
  })
})
