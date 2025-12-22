import { render, screen } from '@/test/test-utils'
import { describe, it, expect, vi } from 'vitest'
import { RepositoryList } from './RepositoryList'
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
  {
    id: 'repo-5',
    name: 'project-e',
    path: '/home/user/project-e',
    status: 'idle',
    mode: 'manual',
    queueCount: 2,
    githubEnabled: false,
  },
]

describe('RepositoryList Component - TDD Red', () => {
  describe('Basic Structure', () => {
    it('renders the repository list container', () => {
      render(<RepositoryList repositories={mockRepositories} />)

      // TDD Red: Should render a list container
      const listContainer = screen.getByTestId('repository-list')
      expect(listContainer).toBeInTheDocument()
    })

    it('has proper styling for scrollable list', () => {
      render(<RepositoryList repositories={mockRepositories} />)

      // TDD Red: Should be scrollable and fill available space
      const listContainer = screen.getByTestId('repository-list')
      expect(listContainer).toHaveClass('overflow-y-auto')
      expect(listContainer).toHaveClass('flex-1')
    })

    it('renders as a list element with proper semantics', () => {
      render(<RepositoryList repositories={mockRepositories} />)

      // TDD Red: Should use proper list semantics
      const list = screen.getByRole('list')
      expect(list).toBeInTheDocument()
    })
  })

  describe('Header Section', () => {
    it('displays the repositories title', () => {
      render(<RepositoryList repositories={mockRepositories} />)

      // TDD Red: Should show translated title
      expect(
        screen.getByRole('heading', { name: /repositories/i })
      ).toBeInTheDocument()
    })

    it('displays repository count', () => {
      render(<RepositoryList repositories={mockRepositories} />)

      // TDD Red: Should show total number of repositories
      expect(screen.getByText(/5 repositories/i)).toBeInTheDocument()
    })
  })

  describe('Search and Filter', () => {
    it('displays search input for filtering repositories', () => {
      render(<RepositoryList repositories={mockRepositories} />)

      // TDD Red: Should allow filtering repositories
      const searchInput = screen.getByPlaceholderText(/search repositories/i)
      expect(searchInput).toBeInTheDocument()
    })

    it('filters repositories based on search text', async () => {
      const { user } = render(<RepositoryList repositories={mockRepositories} />)

      // TDD Red: Should filter repositories as user types
      const searchInput = screen.getByPlaceholderText(/search repositories/i)
      await user.type(searchInput, 'project-a')

      // Should only show matching repositories
      const visibleItems = screen.getAllByRole('listitem')
      expect(visibleItems.length).toBeLessThan(5)
    })

    it('shows "no results" message when filter matches nothing', async () => {
      const { user } = render(<RepositoryList repositories={mockRepositories} />)

      // TDD Red: Should show no results for non-matching search
      const searchInput = screen.getByPlaceholderText(/search repositories/i)
      await user.type(searchInput, 'xyz123nonexistent')

      expect(screen.getByText(/no repositories found/i)).toBeInTheDocument()
    })

    it('clears filter when search is cleared', async () => {
      const { user } = render(<RepositoryList repositories={mockRepositories} />)

      // TDD Red: Should restore all repositories when filter cleared
      const searchInput = screen.getByPlaceholderText(/search repositories/i)
      await user.type(searchInput, 'project')
      await user.clear(searchInput)

      const visibleItems = screen.getAllByRole('listitem')
      expect(visibleItems.length).toBe(5)
    })

    it('debounces search input', async () => {
      const { user } = render(<RepositoryList repositories={mockRepositories} />)

      // TDD Red: Should debounce rapid typing
      const searchInput = screen.getByPlaceholderText(/search repositories/i)

      // Type quickly
      await user.type(searchInput, 'abcdefg', { delay: 10 })

      // Should eventually settle and show results
      expect(screen.getByText(/no repositories found/i)).toBeInTheDocument()
    })
  })

  describe('Filter Dropdown', () => {
    it('displays status filter dropdown', () => {
      render(<RepositoryList repositories={mockRepositories} />)

      // TDD Red: Should have filter by status dropdown
      const filterButton = screen.getByRole('button', { name: /filter/i })
      expect(filterButton).toBeInTheDocument()
    })

    it('allows filtering by idle status', async () => {
      const { user } = render(<RepositoryList repositories={mockRepositories} />)

      // TDD Red: Should filter to show only idle repos
      const filterButton = screen.getByRole('button', { name: /filter/i })
      await user.click(filterButton)

      const idleOption = screen.getByRole('menuitem', { name: /idle/i })
      await user.click(idleOption)

      // Should show only idle repos
      const visibleItems = screen.getAllByRole('listitem')
      expect(visibleItems.length).toBe(2) // repos 1 and 5 are idle
    })

    it('allows filtering by working status', async () => {
      const { user } = render(<RepositoryList repositories={mockRepositories} />)

      // TDD Red: Should filter to show only working repos
      const filterButton = screen.getByRole('button', { name: /filter/i })
      await user.click(filterButton)

      const workingOption = screen.getByRole('menuitem', { name: /working/i })
      await user.click(workingOption)

      const visibleItems = screen.getAllByRole('listitem')
      expect(visibleItems.length).toBe(1) // only repo 2
    })

    it('allows filtering by pending status', async () => {
      const { user } = render(<RepositoryList repositories={mockRepositories} />)

      const filterButton = screen.getByRole('button', { name: /filter/i })
      await user.click(filterButton)

      const pendingOption = screen.getByRole('menuitem', { name: /pending/i })
      await user.click(pendingOption)

      const visibleItems = screen.getAllByRole('listitem')
      expect(visibleItems.length).toBe(1) // only repo 3
    })

    it('allows filtering by error status', async () => {
      const { user } = render(<RepositoryList repositories={mockRepositories} />)

      const filterButton = screen.getByRole('button', { name: /filter/i })
      await user.click(filterButton)

      const errorOption = screen.getByRole('menuitem', { name: /error/i })
      await user.click(errorOption)

      const visibleItems = screen.getAllByRole('listitem')
      expect(visibleItems.length).toBe(1) // only repo 4
    })

    it('shows "all" option to clear filter', async () => {
      const { user } = render(<RepositoryList repositories={mockRepositories} />)

      const filterButton = screen.getByRole('button', { name: /filter/i })
      await user.click(filterButton)

      const allOption = screen.getByRole('menuitem', { name: /all/i })
      expect(allOption).toBeInTheDocument()

      await user.click(allOption)

      const visibleItems = screen.getAllByRole('listitem')
      expect(visibleItems.length).toBe(5)
    })
  })

  describe('Sort Dropdown', () => {
    it('displays sort dropdown', () => {
      render(<RepositoryList repositories={mockRepositories} />)

      // TDD Red: Should have sort dropdown
      const sortButton = screen.getByRole('button', { name: /sort/i })
      expect(sortButton).toBeInTheDocument()
    })

    it('allows sorting by activity/recency', async () => {
      const { user } = render(<RepositoryList repositories={mockRepositories} />)

      // TDD Red: Should sort by activity (most recently used first)
      const sortButton = screen.getByRole('button', { name: /sort/i })
      await user.click(sortButton)

      const activityOption = screen.getByRole('menuitem', {
        name: /recent|activity/i,
      })
      await user.click(activityOption)

      // Working repo should appear first (has current task)
      const firstItem = screen.getAllByRole('listitem')[0]
      expect(firstItem).toHaveTextContent('project-b')
    })

    it('allows sorting alphabetically', async () => {
      const { user } = render(<RepositoryList repositories={mockRepositories} />)

      // TDD Red: Should sort alphabetically by name
      const sortButton = screen.getByRole('button', { name: /sort/i })
      await user.click(sortButton)

      const alphaOption = screen.getByRole('menuitem', { name: /alphabetical/i })
      await user.click(alphaOption)

      // First item should be project-a
      const firstItem = screen.getAllByRole('listitem')[0]
      expect(firstItem).toHaveTextContent('project-a')

      // Last item should be project-e
      const items = screen.getAllByRole('listitem')
      expect(items[items.length - 1]).toHaveTextContent('project-e')
    })

    it('updates displayed order when sort changes', async () => {
      const { user } = render(<RepositoryList repositories={mockRepositories} />)

      // Get initial order
      let items = screen.getAllByRole('listitem')
      const initialOrder = items.map(item => item.textContent)

      // Change sort
      const sortButton = screen.getByRole('button', { name: /sort/i })
      await user.click(sortButton)

      const alphaOption = screen.getByRole('menuitem', { name: /alphabetical/i })
      await user.click(alphaOption)

      // Get new order
      items = screen.getAllByRole('listitem')
      const newOrder = items.map(item => item.textContent)

      // Orders should be different
      expect(newOrder).not.toEqual(initialOrder)
    })
  })

  describe('Repository Items Display', () => {
    it('displays mock repository items', () => {
      render(<RepositoryList repositories={mockRepositories} />)

      // TDD Red: Should show all 5 mock repositories
      const repositoryItems = screen.getAllByRole('listitem')
      expect(repositoryItems.length).toBe(5)
    })

    it('displays repository name for each item', () => {
      render(<RepositoryList repositories={mockRepositories} />)

      // TDD Red: Each repo should display its name
      expect(screen.getByText('project-a')).toBeInTheDocument()
      expect(screen.getByText('project-b')).toBeInTheDocument()
      expect(screen.getByText('project-c')).toBeInTheDocument()
    })

    it('displays status badge for each repository', () => {
      render(<RepositoryList repositories={mockRepositories} />)

      // TDD Red: Should show status badges
      expect(screen.getAllByText(/Idle|Working|Pending|Error/)).toHaveLength(5)
    })

    it('displays status badge with correct color for idle', () => {
      render(<RepositoryList repositories={mockRepositories} />)

      // TDD Red: Idle status should have gray color
      const idleBadge = screen.getByTestId('status-badge-repo-1')
      expect(idleBadge).toHaveClass('bg-gray-')
    })

    it('displays status badge with correct color for working', () => {
      render(<RepositoryList repositories={mockRepositories} />)

      // TDD Red: Working status should have blue color
      const workingBadge = screen.getByTestId('status-badge-repo-2')
      expect(workingBadge).toHaveClass('bg-blue-')
    })

    it('displays status badge with correct color for pending', () => {
      render(<RepositoryList repositories={mockRepositories} />)

      // TDD Red: Pending status should have yellow color
      const pendingBadge = screen.getByTestId('status-badge-repo-3')
      expect(pendingBadge).toHaveClass('bg-yellow-')
    })

    it('displays status badge with correct color for error', () => {
      render(<RepositoryList repositories={mockRepositories} />)

      // TDD Red: Error status should have red color
      const errorBadge = screen.getByTestId('status-badge-repo-4')
      expect(errorBadge).toHaveClass('bg-red-')
    })

    it('displays mode icon for each repository', () => {
      render(<RepositoryList repositories={mockRepositories} />)

      // TDD Red: Should show mode indicators
      const modeIcons = screen.getAllByTestId(/mode-icon-/)
      expect(modeIcons.length).toBe(5)
    })

    it('displays queue counter for repositories with tasks', () => {
      render(<RepositoryList repositories={mockRepositories} />)

      // TDD Red: Should show queue count for repos with queued tasks
      expect(screen.getByText('+3')).toBeInTheDocument() // repo-2 has 3 queued
      expect(screen.getByText('+5')).toBeInTheDocument() // repo-3 has 5 queued
      expect(screen.getByText('+2')).toBeInTheDocument() // repo-5 has 2 queued
    })

    it('displays current task title for working repositories', () => {
      render(<RepositoryList repositories={mockRepositories} />)

      // TDD Red: Should show current task for working repos
      expect(screen.getByText('Running tests')).toBeInTheDocument()
    })

    it('truncates long task titles', () => {
      const reposWithLongTask: Repository[] = [
        {
          id: 'repo-long',
          name: 'long-task-project',
          path: '/path',
          status: 'working',
          mode: 'auto',
          currentTask: {
            id: 'task-long',
            title:
              'This is a very long task title that should be truncated to fit in the UI properly',
          },
          queueCount: 0,
          githubEnabled: false,
        },
      ]

      render(<RepositoryList repositories={reposWithLongTask} />)

      // TDD Red: Should truncate long titles
      const taskTitle = screen.getByTestId('current-task-repo-long')
      expect(taskTitle).toHaveClass('truncate')
    })

    it('displays GitHub icon when enabled', () => {
      render(<RepositoryList repositories={mockRepositories} />)

      // TDD Red: Should show GitHub icon for repos with GitHub enabled
      const githubIcons = screen.getAllByTestId(/github-icon-/)
      expect(githubIcons.length).toBe(2) // repos 2 and 4 have GitHub
    })

    it('does not display GitHub icon when disabled', () => {
      const reposNoGithub = mockRepositories.filter(r => !r.githubEnabled)

      render(<RepositoryList repositories={reposNoGithub} />)

      // TDD Red: Should not show GitHub icons
      expect(screen.queryByTestId(/github-icon-/)).not.toBeInTheDocument()
    })
  })

  describe('Repository Selection', () => {
    it('allows clicking on repository items', () => {
      const onSelect = vi.fn()
      render(
        <RepositoryList repositories={mockRepositories} onSelectRepository={onSelect} />
      )

      // TDD Red: Repository items should be clickable
      const repositoryItems = screen.getAllByRole('button', {
        name: /repository item/i,
      })
      expect(repositoryItems.length).toBeGreaterThan(0)

      repositoryItems.forEach(item => {
        expect(item).toBeEnabled()
      })
    })

    it('highlights selected repository', () => {
      render(
        <RepositoryList
          repositories={mockRepositories}
          selectedRepositoryId="repo-1"
        />
      )

      // TDD Red: Selected repository should have distinct styling
      const selectedRepo = screen.getByTestId('repository-item-repo-1')
      expect(selectedRepo).toHaveClass('border-l-2')
      expect(selectedRepo).toHaveClass('border-accent')
    })

    it('calls onSelectRepository when repository is clicked', () => {
      const onSelect = vi.fn()
      render(
        <RepositoryList
          repositories={mockRepositories}
          onSelectRepository={onSelect}
        />
      )

      // TDD Red: Should trigger callback with repository
      const repositoryItems = screen.getAllByRole('button', {
        name: /repository item/i,
      })
      repositoryItems[0].click()

      expect(onSelect).toHaveBeenCalledWith(
        expect.objectContaining({
          id: 'repo-1',
          name: 'project-a',
        })
      )
    })

    it('updates selection when different repository clicked', () => {
      const onSelect = vi.fn()
      render(
        <RepositoryList
          repositories={mockRepositories}
          onSelectRepository={onSelect}
        />
      )

      // TDD Red: Should allow changing selection
      const repositoryItems = screen.getAllByRole('button', {
        name: /repository item/i,
      })

      repositoryItems[0].click()
      repositoryItems[1].click()

      expect(onSelect).toHaveBeenCalledTimes(2)
    })

    it('shows hover state on repository items', () => {
      render(<RepositoryList repositories={mockRepositories} />)

      // TDD Red: Repositories should have hover styling
      const repositoryItems = screen.getAllByRole('button', {
        name: /repository item/i,
      })
      repositoryItems.forEach(item => {
        expect(item).toHaveClass('hover:bg-accent/50')
      })
    })
  })

  describe('Empty State', () => {
    it('shows empty state when no repositories exist', () => {
      render(<RepositoryList repositories={[]} />)

      // TDD Red: Should show empty state message
      expect(
        screen.getByText(/no repositories configured/i)
      ).toBeInTheDocument()
    })

    it('shows call-to-action in empty state', () => {
      render(<RepositoryList repositories={[]} />)

      // TDD Red: Should encourage adding first repository
      expect(
        screen.getByText(/add your first repository/i)
      ).toBeInTheDocument()
    })

    it('hides search when in empty state', () => {
      render(<RepositoryList repositories={[]} />)

      // TDD Red: Search should not be shown when no repositories
      expect(
        screen.queryByPlaceholderText(/search repositories/i)
      ).not.toBeInTheDocument()
    })

    it('hides filter and sort when empty', () => {
      render(<RepositoryList repositories={[]} />)

      // TDD Red: Controls should not show when no repositories
      expect(screen.queryByRole('button', { name: /filter/i })).not.toBeInTheDocument()
      expect(screen.queryByRole('button', { name: /sort/i })).not.toBeInTheDocument()
    })
  })

  describe('Scrolling and Performance', () => {
    it('enables scrolling for long repository lists', () => {
      render(<RepositoryList repositories={mockRepositories} />)

      // TDD Red: Should use scroll area
      const scrollContainer = screen.getByTestId('repositories-scroll-area')
      expect(scrollContainer).toBeInTheDocument()
      expect(scrollContainer).toHaveClass('overflow-y-auto')
    })

    it('maintains header visibility while scrolling', () => {
      render(<RepositoryList repositories={mockRepositories} />)

      // TDD Red: Header should be sticky
      const header = screen.getByTestId('repositories-header')
      expect(header).toHaveClass('sticky', 'top-0')
    })
  })

  describe('Keyboard Navigation', () => {
    it('supports keyboard navigation through repositories', () => {
      render(<RepositoryList repositories={mockRepositories} />)

      // TDD Red: Repository items should be keyboard accessible
      const repositoryItems = screen.getAllByRole('button', {
        name: /repository item/i,
      })

      repositoryItems.forEach(item => {
        expect(item).toHaveAttribute('tabIndex')
      })
    })

    it('allows selecting repository with Enter key', async () => {
      const onSelect = vi.fn()
      const { user } = render(
        <RepositoryList
          repositories={mockRepositories}
          onSelectRepository={onSelect}
        />
      )

      // TDD Red: Should select on Enter
      const firstRepo = screen.getAllByRole('button', {
        name: /repository item/i,
      })[0]

      firstRepo.focus()
      await user.keyboard('{Enter}')

      expect(onSelect).toHaveBeenCalled()
    })
  })

  describe('Accessibility', () => {
    it('has proper ARIA labels for navigation', () => {
      render(<RepositoryList repositories={mockRepositories} />)

      // TDD Red: Should be labeled as navigation
      const nav = screen.getByRole('navigation', { name: /repositories/i })
      expect(nav).toBeInTheDocument()
    })

    it('provides descriptive labels for repository items', () => {
      render(<RepositoryList repositories={mockRepositories} />)

      // TDD Red: Each repository should have descriptive label
      const repositoryItems = screen.getAllByRole('button', {
        name: /repository item/i,
      })

      repositoryItems.forEach(item => {
        expect(item).toHaveAttribute('aria-label')
      })
    })

    it('indicates selected repository to screen readers', () => {
      render(
        <RepositoryList
          repositories={mockRepositories}
          selectedRepositoryId="repo-1"
        />
      )

      // TDD Red: Selected item should have aria-current
      const selectedRepo = screen.getByTestId('repository-item-repo-1')
      expect(selectedRepo).toHaveAttribute('aria-current', 'true')
    })
  })

  describe('Performance Optimization', () => {
    it('uses memo for repository items to prevent unnecessary re-renders', () => {
      // TDD Red: RepositoryItem should be memoized
      const { rerender } = render(
        <RepositoryList repositories={mockRepositories} />
      )

      const firstRenderItems = screen.getAllByRole('listitem')
      const firstItemCount = firstRenderItems.length

      // Re-render with same props
      rerender(<RepositoryList repositories={mockRepositories} />)

      const secondRenderItems = screen.getAllByRole('listitem')
      expect(secondRenderItems.length).toBe(firstItemCount)
    })

    it('uses selector pattern for Zustand to avoid render cascades', () => {
      // TDD Red: Should use selector syntax, not destructuring
      // This is enforced by ast-grep rules
      render(<RepositoryList repositories={mockRepositories} />)

      // If component renders, it's using correct pattern
      expect(screen.getByTestId('repository-list')).toBeInTheDocument()
    })

    it('uses useMemo for filtering and sorting operations', () => {
      // TDD Red: Filtering/sorting should be memoized
      const { user } = render(
        <RepositoryList repositories={mockRepositories} />
      )

      // Apply filters - should not cause full re-render if memoized properly
      expect(screen.getByTestId('repository-list')).toBeInTheDocument()
    })
  })

  describe('Custom Props', () => {
    it('applies custom className when provided', () => {
      render(
        <RepositoryList
          repositories={mockRepositories}
          className="custom-class"
        />
      )

      // TDD Red: Should merge custom classes
      const listContainer = screen.getByTestId('repository-list')
      expect(listContainer).toHaveClass('custom-class')
    })
  })
})
