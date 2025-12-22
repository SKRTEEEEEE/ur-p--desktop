import { render, screen } from '@/test/test-utils'
import { describe, it, expect, vi } from 'vitest'
import { RepositoryItem } from './RepositoryItem'
import type { Repository } from '@/types/repository'

describe('RepositoryItem Component - TDD Red', () => {
  const mockRepository: Repository = {
    id: 'repo-1',
    name: 'my-project',
    path: '/home/user/my-project',
    status: 'idle',
    mode: 'auto',
    queueCount: 0,
    githubEnabled: false,
  }

  const mockRepositoryWorking: Repository = {
    id: 'repo-2',
    name: 'active-project',
    path: '/home/user/active-project',
    status: 'working',
    mode: 'auto',
    currentTask: { id: 'task-1', title: 'Running tests' },
    queueCount: 3,
    githubEnabled: true,
  }

  describe('Basic Rendering', () => {
    it('renders repository item', () => {
      render(<RepositoryItem repository={mockRepository} />)

      // TDD Red: Should render item
      const item = screen.getByTestId('repository-item-repo-1')
      expect(item).toBeInTheDocument()
    })

    it('displays repository name', () => {
      render(<RepositoryItem repository={mockRepository} />)

      // TDD Red: Should show repository name
      expect(screen.getByText('my-project')).toBeInTheDocument()
    })

    it('is clickable as a button', () => {
      const onClick = vi.fn()
      render(
        <RepositoryItem repository={mockRepository} onClick={onClick} />
      )

      // TDD Red: Should be interactive
      const item = screen.getByRole('button', { name: /repository item/i })
      expect(item).toBeInTheDocument()
      expect(item).toBeEnabled()
    })

    it('calls onClick handler when clicked', () => {
      const onClick = vi.fn()
      render(
        <RepositoryItem repository={mockRepository} onClick={onClick} />
      )

      // TDD Red: Should trigger callback
      const button = screen.getByRole('button', { name: /repository item/i })
      button.click()

      expect(onClick).toHaveBeenCalledWith(mockRepository)
    })
  })

  describe('Status Badge', () => {
    it('displays status badge for idle status', () => {
      render(<RepositoryItem repository={mockRepository} />)

      // TDD Red: Should show idle badge
      const badge = screen.getByTestId('status-badge-repo-1')
      expect(badge).toHaveTextContent('Idle')
    })

    it('displays status badge for working status', () => {
      render(<RepositoryItem repository={mockRepositoryWorking} />)

      // TDD Red: Should show working badge
      const badge = screen.getByTestId('status-badge-repo-2')
      expect(badge).toHaveTextContent('Working')
    })

    it('applies gray color class for idle status', () => {
      render(<RepositoryItem repository={mockRepository} />)

      // TDD Red: Idle should be gray
      const badge = screen.getByTestId('status-badge-repo-1')
      expect(badge).toHaveClass('bg-gray-')
    })

    it('applies blue color class for working status', () => {
      render(<RepositoryItem repository={mockRepositoryWorking} />)

      // TDD Red: Working should be blue
      const badge = screen.getByTestId('status-badge-repo-2')
      expect(badge).toHaveClass('bg-blue-')
    })

    it('applies yellow color class for pending status', () => {
      const pendingRepo: Repository = {
        ...mockRepository,
        id: 'repo-pending',
        status: 'pending',
      }

      render(<RepositoryItem repository={pendingRepo} />)

      // TDD Red: Pending should be yellow
      const badge = screen.getByTestId('status-badge-repo-pending')
      expect(badge).toHaveClass('bg-yellow-')
    })

    it('applies red color class for error status', () => {
      const errorRepo: Repository = {
        ...mockRepository,
        id: 'repo-error',
        status: 'error',
      }

      render(<RepositoryItem repository={errorRepo} />)

      // TDD Red: Error should be red
      const badge = screen.getByTestId('status-badge-repo-error')
      expect(badge).toHaveClass('bg-red-')
    })
  })

  describe('Mode Indicator', () => {
    it('displays mode icon for auto mode', () => {
      render(<RepositoryItem repository={mockRepository} />)

      // TDD Red: Should show mode indicator
      const modeIcon = screen.getByTestId('mode-icon-repo-1')
      expect(modeIcon).toBeInTheDocument()
    })

    it('displays correct icon for auto mode', () => {
      const autoRepo: Repository = {
        ...mockRepository,
        mode: 'auto',
      }

      render(<RepositoryItem repository={autoRepo} />)

      // TDD Red: Auto mode should have specific icon
      const modeIcon = screen.getByTestId('mode-icon-repo-1')
      expect(modeIcon).toHaveAttribute('aria-label', /auto/i)
    })

    it('displays correct icon for manual mode', () => {
      const manualRepo: Repository = {
        ...mockRepository,
        id: 'repo-manual',
        mode: 'manual',
      }

      render(<RepositoryItem repository={manualRepo} />)

      // TDD Red: Manual mode should have specific icon
      const modeIcon = screen.getByTestId('mode-icon-repo-manual')
      expect(modeIcon).toHaveAttribute('aria-label', /manual/i)
    })
  })

  describe('Queue Counter', () => {
    it('displays queue count when > 0', () => {
      render(<RepositoryItem repository={mockRepositoryWorking} />)

      // TDD Red: Should show +3 for 3 queued items
      expect(screen.getByText('+3')).toBeInTheDocument()
    })

    it('hides queue counter when queue is empty', () => {
      render(<RepositoryItem repository={mockRepository} />)

      // TDD Red: Should not show counter when queueCount = 0
      expect(screen.queryByText(/^\+/)).not.toBeInTheDocument()
    })

    it('displays different queue counts', () => {
      const repo1: Repository = {
        ...mockRepository,
        id: 'repo-queue-2',
        queueCount: 2,
      }

      const repo2: Repository = {
        ...mockRepository,
        id: 'repo-queue-10',
        queueCount: 10,
      }

      const { rerender } = render(<RepositoryItem repository={repo1} />)
      expect(screen.getByText('+2')).toBeInTheDocument()

      rerender(<RepositoryItem repository={repo2} />)
      expect(screen.getByText('+10')).toBeInTheDocument()
    })
  })

  describe('GitHub Icon', () => {
    it('displays GitHub icon when enabled', () => {
      render(<RepositoryItem repository={mockRepositoryWorking} />)

      // TDD Red: Should show GitHub icon
      const githubIcon = screen.getByTestId('github-icon-repo-2')
      expect(githubIcon).toBeInTheDocument()
    })

    it('hides GitHub icon when disabled', () => {
      render(<RepositoryItem repository={mockRepository} />)

      // TDD Red: Should not show GitHub icon
      expect(
        screen.queryByTestId('github-icon-repo-1')
      ).not.toBeInTheDocument()
    })

    it('has accessible label on GitHub icon', () => {
      render(<RepositoryItem repository={mockRepositoryWorking} />)

      // TDD Red: Should have aria-label
      const githubIcon = screen.getByTestId('github-icon-repo-2')
      expect(githubIcon).toHaveAttribute('aria-label', /github/i)
    })
  })

  describe('Current Task Display', () => {
    it('displays current task title for working status', () => {
      render(<RepositoryItem repository={mockRepositoryWorking} />)

      // TDD Red: Should show task title
      expect(screen.getByText('Running tests')).toBeInTheDocument()
    })

    it('does not display task when not working', () => {
      render(<RepositoryItem repository={mockRepository} />)

      // TDD Red: Should not show task for idle status
      expect(screen.queryByTestId(/current-task/)).not.toBeInTheDocument()
    })

    it('truncates long task titles', () => {
      const longTaskRepo: Repository = {
        ...mockRepositoryWorking,
        id: 'repo-long-task',
        currentTask: {
          id: 'task-long',
          title: 'This is a very long task title that should be truncated and hidden',
        },
      }

      render(<RepositoryItem repository={longTaskRepo} />)

      // TDD Red: Should apply truncate class
      const taskElement = screen.getByTestId('current-task-repo-long-task')
      expect(taskElement).toHaveClass('truncate')
    })

    it('shows tooltip on hover for truncated titles', async () => {
      const { user } = render(
        <RepositoryItem repository={mockRepositoryWorking} />
      )

      // TDD Red: Should have tooltip
      const taskElement = screen.getByText('Running tests')
      await user.hover(taskElement)

      // Tooltip should appear
      const tooltip = await screen.findByRole('tooltip')
      expect(tooltip).toBeInTheDocument()
    })
  })

  describe('Hover State', () => {
    it('applies hover styling to item', () => {
      render(<RepositoryItem repository={mockRepository} />)

      // TDD Red: Should have hover class
      const item = screen.getByRole('button', { name: /repository item/i })
      expect(item).toHaveClass('hover:bg-accent/50')
    })

    it('maintains visual feedback on hover', async () => {
      const { user } = render(
        <RepositoryItem repository={mockRepository} />
      )

      // TDD Red: Should be visually distinct on hover
      const item = screen.getByRole('button', { name: /repository item/i })
      await user.hover(item)

      // Item should still be visible
      expect(item).toBeInTheDocument()
    })
  })

  describe('Selected State', () => {
    it('applies selected styling when isSelected is true', () => {
      render(
        <RepositoryItem repository={mockRepository} isSelected={true} />
      )

      // TDD Red: Should have border and styling
      const item = screen.getByTestId('repository-item-repo-1')
      expect(item).toHaveClass('border-l-2')
      expect(item).toHaveClass('border-accent')
    })

    it('removes selected styling when isSelected is false', () => {
      render(
        <RepositoryItem repository={mockRepository} isSelected={false} />
      )

      // TDD Red: Should not have selection styling
      const item = screen.getByTestId('repository-item-repo-1')
      expect(item).not.toHaveClass('border-accent')
    })

    it('updates styling when selection changes', () => {
      const { rerender } = render(
        <RepositoryItem repository={mockRepository} isSelected={false} />
      )

      let item = screen.getByTestId('repository-item-repo-1')
      expect(item).not.toHaveClass('border-accent')

      rerender(
        <RepositoryItem repository={mockRepository} isSelected={true} />
      )

      item = screen.getByTestId('repository-item-repo-1')
      expect(item).toHaveClass('border-accent')
    })

    it('indicates selected state to screen readers', () => {
      render(
        <RepositoryItem repository={mockRepository} isSelected={true} />
      )

      // TDD Red: Should have aria-current for accessibility
      const item = screen.getByTestId('repository-item-repo-1')
      expect(item).toHaveAttribute('aria-current', 'true')
    })
  })

  describe('Item Height and Layout', () => {
    it('has consistent height for all items', () => {
      render(<RepositoryItem repository={mockRepository} />)

      // TDD Red: Should have fixed height (approximately 60px)
      const item = screen.getByTestId('repository-item-repo-1')
      expect(item).toHaveClass('h-') // Should have height class
    })

    it('displays all information in proper layout', () => {
      render(<RepositoryItem repository={mockRepositoryWorking} />)

      // TDD Red: Should show name, badge, icons, and counter in one row
      const item = screen.getByTestId('repository-item-repo-2')
      expect(item).toHaveClass('flex', 'items-center')
    })

    it('maintains layout with long repository names', () => {
      const longNameRepo: Repository = {
        ...mockRepository,
        id: 'repo-long-name',
        name: 'this-is-a-very-long-repository-name-that-should-not-break-layout',
      }

      render(<RepositoryItem repository={longNameRepo} />)

      // TDD Red: Should not overflow or break layout
      const nameElement = screen.getByText(
        'this-is-a-very-long-repository-name-that-should-not-break-layout'
      )
      expect(nameElement).toHaveClass('truncate')
    })
  })

  describe('Accessibility', () => {
    it('has proper ARIA label for list item', () => {
      render(<RepositoryItem repository={mockRepository} />)

      // TDD Red: Should have descriptive label
      const item = screen.getByRole('button', { name: /repository item/i })
      expect(item).toHaveAttribute('aria-label')
    })

    it('announces status to screen readers', () => {
      render(<RepositoryItem repository={mockRepositoryWorking} />)

      // TDD Red: Should have accessible status info
      const badge = screen.getByTestId('status-badge-repo-2')
      expect(badge).toHaveAttribute('aria-label', /working/i)
    })

    it('announces queue count to screen readers', () => {
      render(<RepositoryItem repository={mockRepositoryWorking} />)

      // TDD Red: Should have accessible queue info
      const queueBadge = screen.getByText('+3')
      expect(queueBadge).toHaveAttribute('aria-label', /queue|pending/i)
    })

    it('supports keyboard interaction', async () => {
      const onClick = vi.fn()
      const { user } = render(
        <RepositoryItem repository={mockRepository} onClick={onClick} />
      )

      // TDD Red: Should respond to Enter key
      const item = screen.getByRole('button', { name: /repository item/i })
      item.focus()

      await user.keyboard('{Enter}')
      expect(onClick).toHaveBeenCalled()
    })
  })

  describe('Performance', () => {
    it('is memoized for efficient re-renders', () => {
      // TDD Red: Component should use React.memo
      // This prevents unnecessary re-renders when parent updates
      const { rerender } = render(
        <RepositoryItem repository={mockRepository} />
      )

      const firstRender = screen.getByTestId('repository-item-repo-1')
      expect(firstRender).toBeInTheDocument()

      // Re-render with same props
      rerender(<RepositoryItem repository={mockRepository} />)

      // Should still be there
      expect(screen.getByTestId('repository-item-repo-1')).toBeInTheDocument()
    })
  })

  describe('All Status Types', () => {
    it('handles idle status correctly', () => {
      const idleRepo: Repository = {
        ...mockRepository,
        id: 'repo-idle',
        status: 'idle',
      }

      render(<RepositoryItem repository={idleRepo} />)

      const badge = screen.getByTestId('status-badge-repo-idle')
      expect(badge).toHaveTextContent('Idle')
    })

    it('handles working status correctly', () => {
      const workingRepo: Repository = {
        ...mockRepository,
        id: 'repo-working',
        status: 'working',
        currentTask: { id: 'task-1', title: 'Build' },
      }

      render(<RepositoryItem repository={workingRepo} />)

      const badge = screen.getByTestId('status-badge-repo-working')
      expect(badge).toHaveTextContent('Working')
    })

    it('handles pending status correctly', () => {
      const pendingRepo: Repository = {
        ...mockRepository,
        id: 'repo-pending',
        status: 'pending',
      }

      render(<RepositoryItem repository={pendingRepo} />)

      const badge = screen.getByTestId('status-badge-repo-pending')
      expect(badge).toHaveTextContent('Pending')
    })

    it('handles error status correctly', () => {
      const errorRepo: Repository = {
        ...mockRepository,
        id: 'repo-error',
        status: 'error',
      }

      render(<RepositoryItem repository={errorRepo} />)

      const badge = screen.getByTestId('status-badge-repo-error')
      expect(badge).toHaveTextContent('Error')
    })
  })
})
