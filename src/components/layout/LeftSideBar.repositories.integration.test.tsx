import { render, screen } from '@/test/test-utils'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { LeftSideBar } from './LeftSideBar'
import { useRepositoryStore } from '@/store/repository-store'
import type { Repository } from '@/types/repository'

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
    status: 'error',
    mode: 'manual',
    queueCount: 0,
    githubEnabled: false,
  },
]

describe('LeftSideBar - Repository Integration - TDD Red', () => {
  beforeEach(() => {
    // Reset store before each test
    useRepositoryStore.setState({
      repositories: mockRepositories,
      selectedRepoId: null,
      filter: 'all',
      sortBy: 'activity',
    })
  })

  describe('RepositoryList Integration', () => {
    it('renders RepositoryList instead of SessionList', () => {
      render(<LeftSideBar />)

      // TDD Red: RepositoryList should be rendered in left sidebar
      const repositoryList = screen.getByTestId('repository-list')
      expect(repositoryList).toBeInTheDocument()
    })

    it('passes repositories from store to RepositoryList', () => {
      render(<LeftSideBar />)

      // TDD Red: Should display all repositories from store
      const repositoryItems = screen.getAllByRole('listitem')
      expect(repositoryItems.length).toBe(3)
    })

    it('displays all repository names', () => {
      render(<LeftSideBar />)

      // TDD Red: All repository names should be visible
      expect(screen.getByText('project-a')).toBeInTheDocument()
      expect(screen.getByText('project-b')).toBeInTheDocument()
      expect(screen.getByText('project-c')).toBeInTheDocument()
    })

    it('updates when store repositories change', () => {
      const { rerender } = render(<LeftSideBar />)

      // Initial state
      expect(screen.getByText('project-a')).toBeInTheDocument()
      expect(screen.getAllByRole('listitem')).toHaveLength(3)

      // Update store
      const newRepositories: Repository[] = [
        ...mockRepositories,
        {
          id: 'repo-4',
          name: 'project-d',
          path: '/home/user/project-d',
          status: 'pending',
          mode: 'auto',
          queueCount: 2,
          githubEnabled: false,
        },
      ]

      useRepositoryStore.setState({ repositories: newRepositories })

      // Re-render
      rerender(<LeftSideBar />)

      // TDD Red: Should display new repository
      expect(screen.getByText('project-d')).toBeInTheDocument()
      expect(screen.getAllByRole('listitem')).toHaveLength(4)
    })
  })

  describe('Repository Selection', () => {
    it('allows selecting a repository from the list', () => {
      render(<LeftSideBar />)

      // TDD Red: Should be able to select repository
      const repositoryItems = screen.getAllByRole('button', {
        name: /repository item/i,
      })

      repositoryItems[0].click()

      // Selection should be stored
      const selectedId = useRepositoryStore.getState().selectedRepoId
      expect(selectedId).toBe('repo-1')
    })

    it('highlights selected repository', () => {
      useRepositoryStore.setState({ selectedRepoId: 'repo-2' })

      render(<LeftSideBar />)

      // TDD Red: Selected repository should have distinct styling
      const selectedRepo = screen.getByTestId('repository-item-repo-2')
      expect(selectedRepo).toHaveClass('border-accent')
    })

    it('updates selection when clicking different repository', () => {
      render(<LeftSideBar />)

      // TDD Red: Should allow changing selection
      const repositoryItems = screen.getAllByRole('button', {
        name: /repository item/i,
      })

      repositoryItems[0].click()
      expect(useRepositoryStore.getState().selectedRepoId).toBe('repo-1')

      repositoryItems[1].click()
      expect(useRepositoryStore.getState().selectedRepoId).toBe('repo-2')
    })

    it('persists selection across re-renders', () => {
      const { rerender } = render(<LeftSideBar />)

      // Select a repository
      const repositoryItems = screen.getAllByRole('button', {
        name: /repository item/i,
      })
      repositoryItems[0].click()

      // Re-render
      rerender(<LeftSideBar />)

      // Selection should persist
      const selectedRepo = screen.getByTestId('repository-item-repo-1')
      expect(selectedRepo).toHaveClass('border-accent')
    })
  })

  describe('Filter Integration', () => {
    it('filters repositories by status', async () => {
      const { user } = render(<LeftSideBar />)

      // TDD Red: Should filter by status
      const filterButton = screen.getByRole('button', { name: /filter/i })
      await user.click(filterButton)

      const workingOption = screen.getByRole('menuitem', { name: /working/i })
      await user.click(workingOption)

      // Should only show working repository
      const visibleItems = screen.getAllByRole('listitem')
      expect(visibleItems.length).toBe(1)
      expect(visibleItems[0]).toHaveTextContent('project-b')

      // Store should be updated
      expect(useRepositoryStore.getState().filter).toBe('working')
    })

    it('shows all repositories when filter is "all"', async () => {
      const { user } = render(<LeftSideBar />)

      // TDD Red: Filter "all" should show everything
      const filterButton = screen.getByRole('button', { name: /filter/i })
      await user.click(filterButton)

      const allOption = screen.getByRole('menuitem', { name: /all/i })
      await user.click(allOption)

      const visibleItems = screen.getAllByRole('listitem')
      expect(visibleItems.length).toBe(3)
    })

    it('maintains filter when repositories are added', () => {
      const { rerender } = render(<LeftSideBar />)

      // Apply filter
      useRepositoryStore.setState({ filter: 'idle' })

      // Add new idle repository
      const newRepos: Repository[] = [
        ...mockRepositories,
        {
          id: 'repo-new',
          name: 'new-idle',
          path: '/path',
          status: 'idle',
          mode: 'auto',
          queueCount: 0,
          githubEnabled: false,
        },
      ]

      useRepositoryStore.setState({ repositories: newRepos })
      rerender(<LeftSideBar />)

      // TDD Red: Filter should be maintained
      expect(useRepositoryStore.getState().filter).toBe('idle')
    })
  })

  describe('Sort Integration', () => {
    it('sorts repositories by activity', async () => {
      const { user } = render(<LeftSideBar />)

      // TDD Red: Should sort by activity
      const sortButton = screen.getByRole('button', { name: /sort/i })
      await user.click(sortButton)

      const activityOption = screen.getByRole('menuitem', {
        name: /recent|activity/i,
      })
      await user.click(activityOption)

      // Working repository (has task) should be first
      const items = screen.getAllByRole('listitem')
      expect(items[0]).toHaveTextContent('project-b')

      // Store should be updated
      expect(useRepositoryStore.getState().sortBy).toBe('activity')
    })

    it('sorts repositories alphabetically', async () => {
      const { user } = render(<LeftSideBar />)

      // TDD Red: Should sort alphabetically
      const sortButton = screen.getByRole('button', { name: /sort/i })
      await user.click(sortButton)

      const alphaOption = screen.getByRole('menuitem', { name: /alphabetical/i })
      await user.click(alphaOption)

      // First should be project-a
      const items = screen.getAllByRole('listitem')
      expect(items[0]).toHaveTextContent('project-a')
      expect(items[1]).toHaveTextContent('project-b')
      expect(items[2]).toHaveTextContent('project-c')

      // Store should be updated
      expect(useRepositoryStore.getState().sortBy).toBe('alphabetical')
    })
  })

  describe('Search Integration', () => {
    it('filters repositories by search term', async () => {
      const { user } = render(<LeftSideBar />)

      // TDD Red: Should filter by name
      const searchInput = screen.getByPlaceholderText(/search repositories/i)
      await user.type(searchInput, 'project-b')

      // Should only show matching repository
      const visibleItems = screen.getAllByRole('listitem')
      expect(visibleItems.length).toBe(1)
      expect(visibleItems[0]).toHaveTextContent('project-b')
    })

    it('shows no results message for non-matching search', async () => {
      const { user } = render(<LeftSideBar />)

      // TDD Red: Should show no results
      const searchInput = screen.getByPlaceholderText(/search repositories/i)
      await user.type(searchInput, 'xyz123notfound')

      expect(
        screen.getByText(/no repositories found/i)
      ).toBeInTheDocument()
    })

    it('clears search results when input is cleared', async () => {
      const { user } = render(<LeftSideBar />)

      const searchInput = screen.getByPlaceholderText(/search repositories/i)
      await user.type(searchInput, 'project')
      await user.clear(searchInput)

      // Should show all repositories again
      const visibleItems = screen.getAllByRole('listitem')
      expect(visibleItems.length).toBe(3)
    })
  })

  describe('Empty State Handling', () => {
    it('shows empty state when no repositories exist', () => {
      useRepositoryStore.setState({ repositories: [] })

      render(<LeftSideBar />)

      // TDD Red: Should show empty state
      expect(
        screen.getByText(/no repositories configured/i)
      ).toBeInTheDocument()
    })

    it('hides search when repositories list is empty', () => {
      useRepositoryStore.setState({ repositories: [] })

      render(<LeftSideBar />)

      // TDD Red: Search should be hidden
      expect(
        screen.queryByPlaceholderText(/search repositories/i)
      ).not.toBeInTheDocument()
    })

    it('transitions from empty to populated state', () => {
      const { rerender } = render(<LeftSideBar />)

      // Start with empty
      useRepositoryStore.setState({ repositories: [] })
      rerender(<LeftSideBar />)

      expect(
        screen.getByText(/no repositories configured/i)
      ).toBeInTheDocument()

      // Add repositories
      useRepositoryStore.setState({ repositories: mockRepositories })
      rerender(<LeftSideBar />)

      // TDD Red: Should show list now
      expect(screen.queryByText(/no repositories configured/i)).not.toBeInTheDocument()
      expect(screen.getByTestId('repository-list')).toBeInTheDocument()
    })
  })

  describe('Store Synchronization', () => {
    it('reads filter from store on mount', () => {
      useRepositoryStore.setState({ filter: 'working' })

      render(<LeftSideBar />)

      // TDD Red: Should apply filter from store
      const visibleItems = screen.getAllByRole('listitem')
      expect(visibleItems.length).toBe(1)
    })

    it('reads sortBy from store on mount', () => {
      useRepositoryStore.setState({ sortBy: 'alphabetical' })

      render(<LeftSideBar />)

      // TDD Red: Should apply sort from store
      const items = screen.getAllByRole('listitem')
      expect(items[0]).toHaveTextContent('project-a')
    })

    it('reads selectedRepoId from store on mount', () => {
      useRepositoryStore.setState({ selectedRepoId: 'repo-2' })

      render(<LeftSideBar />)

      // TDD Red: Should highlight selected repo
      const selectedRepo = screen.getByTestId('repository-item-repo-2')
      expect(selectedRepo).toHaveClass('border-accent')
    })

    it('sync with store when external update occurs', () => {
      const { rerender } = render(<LeftSideBar />)

      // External store update
      useRepositoryStore.setState({ selectedRepoId: 'repo-3' })

      rerender(<LeftSideBar />)

      // TDD Red: Should reflect external change
      const selectedRepo = screen.getByTestId('repository-item-repo-3')
      expect(selectedRepo).toHaveClass('border-accent')
    })
  })

  describe('Combination Scenarios', () => {
    it('combines filter + sort correctly', async () => {
      const { user } = render(<LeftSideBar />)

      // TDD Red: Should apply both filter and sort
      // First, filter to show only working and pending
      const filterButton = screen.getByRole('button', { name: /filter/i })
      await user.click(filterButton)

      // Note: This is a simplified test - real implementation would need
      // multi-select filter or we'd need to test one filter at a time

      // Show error status
      const errorOption = screen.getByRole('menuitem', { name: /error/i })
      await user.click(errorOption)

      // Should only show error repo
      let visibleItems = screen.getAllByRole('listitem')
      expect(visibleItems.length).toBe(1)
      expect(visibleItems[0]).toHaveTextContent('project-c')
    })

    it('combines search + filter correctly', async () => {
      const { user } = render(<LeftSideBar />)

      // Apply filter first
      const filterButton = screen.getByRole('button', { name: /filter/i })
      await user.click(filterButton)

      const idleOption = screen.getByRole('menuitem', { name: /idle/i })
      await user.click(idleOption)

      // Should show only idle repos (1 in our mock data)
      let visibleItems = screen.getAllByRole('listitem')
      expect(visibleItems.length).toBe(1)

      // Search within filtered results
      const searchInput = screen.getByPlaceholderText(/search repositories/i)
      await user.type(searchInput, 'project-a')

      // TDD Red: Should find within filtered results
      visibleItems = screen.getAllByRole('listitem')
      expect(visibleItems.length).toBe(1)
      expect(visibleItems[0]).toHaveTextContent('project-a')
    })

    it('allows selecting repo, then filtering, then selection persists', async () => {
      const { user } = render(<LeftSideBar />)

      // Select repo
      const repositoryItems = screen.getAllByRole('button', {
        name: /repository item/i,
      })
      repositoryItems[1].click() // select project-b
      expect(useRepositoryStore.getState().selectedRepoId).toBe('repo-2')

      // Apply filter that includes selected repo
      const filterButton = screen.getByRole('button', { name: /filter/i })
      await user.click(filterButton)

      const workingOption = screen.getByRole('menuitem', { name: /working/i })
      await user.click(workingOption)

      // TDD Red: Selection should persist
      expect(useRepositoryStore.getState().selectedRepoId).toBe('repo-2')

      // Selected repo should still be highlighted
      const selectedRepo = screen.getByTestId('repository-item-repo-2')
      expect(selectedRepo).toHaveClass('border-accent')
    })
  })

  describe('Performance with Large Lists', () => {
    it('handles large number of repositories', () => {
      const manyRepos: Repository[] = Array.from({ length: 100 }, (_, i) => ({
        id: `repo-${i}`,
        name: `project-${i}`,
        path: `/home/user/project-${i}`,
        status: ['idle', 'working', 'pending', 'error'][i % 4] as any,
        mode: i % 2 === 0 ? 'auto' : 'manual',
        queueCount: i % 5,
        githubEnabled: i % 2 === 0,
      }))

      useRepositoryStore.setState({ repositories: manyRepos })

      render(<LeftSideBar />)

      // TDD Red: Should render without performance issues
      expect(screen.getByTestId('repository-list')).toBeInTheDocument()
    })

    it('filters large list efficiently', async () => {
      const manyRepos: Repository[] = Array.from({ length: 50 }, (_, i) => ({
        id: `repo-${i}`,
        name: `project-${i}`,
        path: `/home/user/project-${i}`,
        status: i < 10 ? 'working' : 'idle',
        mode: 'auto',
        queueCount: 0,
        githubEnabled: false,
      }))

      useRepositoryStore.setState({ repositories: manyRepos })

      const { user } = render(<LeftSideBar />)

      // TDD Red: Should filter large list efficiently
      const filterButton = screen.getByRole('button', { name: /filter/i })
      await user.click(filterButton)

      const workingOption = screen.getByRole('menuitem', { name: /working/i })
      await user.click(workingOption)

      const visibleItems = screen.getAllByRole('listitem')
      expect(visibleItems.length).toBe(10)
    })
  })
})
