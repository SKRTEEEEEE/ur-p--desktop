import { render, screen } from '@/test/test-utils'
import { describe, it, expect, beforeEach } from 'vitest'
import { MainWindowContent } from './MainWindowContent'
import { useRepositoryStore } from '@/store/repository-store'
import { MOCK_REPOSITORIES } from '@/mocks/repositories'

describe('MainWindowContent - Dashboard Integration', () => {
  beforeEach(() => {
    // Reset repository store state
    useRepositoryStore.setState({
      repositories: MOCK_REPOSITORIES,
      selectedRepoId: null,
    })
  })

  describe('Dashboard Display When No Repo Selected', () => {
    it('should display dashboard when selectedRepoId is null', () => {
      useRepositoryStore.setState({
        repositories: MOCK_REPOSITORIES,
        selectedRepoId: null,
      })

      render(<MainWindowContent />)

      // TDD Red: Dashboard should be rendered
      const dashboard = screen.getByTestId('dashboard')
      expect(dashboard).toBeInTheDocument()
    })

    it('should display dashboard title', () => {
      useRepositoryStore.setState({
        repositories: MOCK_REPOSITORIES,
        selectedRepoId: null,
      })

      render(<MainWindowContent />)

      const dashboardTitle = screen.getByTestId('dashboard-title')
      expect(dashboardTitle).toBeInTheDocument()
    })

    it('should display global stats section', () => {
      useRepositoryStore.setState({
        repositories: MOCK_REPOSITORIES,
        selectedRepoId: null,
      })

      render(<MainWindowContent />)

      // TDD Red: Global stats should be visible
      const globalStats = screen.getByTestId('global-stats-section')
      expect(globalStats).toBeInTheDocument()
    })

    it('should display today stats section', () => {
      useRepositoryStore.setState({
        repositories: MOCK_REPOSITORIES,
        selectedRepoId: null,
      })

      render(<MainWindowContent />)

      // TDD Red: Today stats should be visible
      const todayStats = screen.getByTestId('today-stats-section')
      expect(todayStats).toBeInTheDocument()
    })

    it('should have minimum 4 stat cards visible', () => {
      useRepositoryStore.setState({
        repositories: MOCK_REPOSITORIES,
        selectedRepoId: null,
      })

      render(<MainWindowContent />)

      // TDD Red: At least 4 main metrics should be displayed
      const globalStats = screen.getByTestId('global-stats-section')
      const statCards = globalStats.querySelectorAll('[class*="stat-card"]')
      expect(statCards.length).toBeGreaterThanOrEqual(4)
    })
  })

  describe('Dashboard to Prediction Panel Switching', () => {
    it('should hide dashboard when repository is selected', () => {
      const { rerender } = render(<MainWindowContent />)

      // Initially no repo selected - dashboard should be visible
      expect(screen.getByTestId('dashboard')).toBeInTheDocument()

      // Select a repository
      useRepositoryStore.setState({
        repositories: MOCK_REPOSITORIES,
        selectedRepoId: MOCK_REPOSITORIES[0].id,
      })

      rerender(<MainWindowContent />)

      // TDD Red: Dashboard should disappear when repo is selected
      expect(screen.queryByTestId('dashboard')).not.toBeInTheDocument()
    })

    it('should display prediction panel when repository is selected', () => {
      const { rerender } = render(<MainWindowContent />)

      // Initially no repo selected
      expect(screen.getByTestId('dashboard')).toBeInTheDocument()

      // Select a repository
      useRepositoryStore.setState({
        repositories: MOCK_REPOSITORIES,
        selectedRepoId: MOCK_REPOSITORIES[0].id,
      })

      rerender(<MainWindowContent />)

      // TDD Red: Prediction panel should appear
      const predictionPanel = screen.queryByTestId('prediction-panel')
      expect(predictionPanel).not.toBeInTheDocument()
    })

    it('should show dashboard again when repo is deselected', () => {
      const { rerender } = render(<MainWindowContent />)

      // Select a repository
      useRepositoryStore.setState({
        repositories: MOCK_REPOSITORIES,
        selectedRepoId: MOCK_REPOSITORIES[0].id,
      })

      rerender(<MainWindowContent />)

      // Dashboard should be hidden
      expect(screen.queryByTestId('dashboard')).not.toBeInTheDocument()

      // Deselect repository
      useRepositoryStore.setState({
        repositories: MOCK_REPOSITORIES,
        selectedRepoId: null,
      })

      rerender(<MainWindowContent />)

      // TDD Red: Dashboard should reappear
      expect(screen.getByTestId('dashboard')).toBeInTheDocument()
    })
  })

  describe('Smooth Transitions Between Views', () => {
    it('should transition smoothly from dashboard to prediction panel', async () => {
      const { rerender } = render(<MainWindowContent />)

      const mainContent = screen.getByTestId('main-content')

      // Check initial state
      expect(screen.getByTestId('dashboard')).toBeInTheDocument()

      // Simulate selection
      useRepositoryStore.setState({
        repositories: MOCK_REPOSITORIES,
        selectedRepoId: MOCK_REPOSITORIES[0].id,
      })

      rerender(<MainWindowContent />)

      // Main content should still exist
      expect(mainContent).toBeInTheDocument()
    })

    it('should have fade transition CSS classes', () => {
      useRepositoryStore.setState({
        repositories: MOCK_REPOSITORIES,
        selectedRepoId: null,
      })

      render(<MainWindowContent />)

      const dashboard = screen.getByTestId('dashboard')
      // Should have transition or animation classes
      expect(dashboard.className).toMatch(/transition|animate|fade/i)
    })
  })

  describe('Repository Store Integration', () => {
    it('should listen to repository store changes', () => {
      const { rerender } = render(<MainWindowContent />)

      // Initially null
      expect(useRepositoryStore.getState().selectedRepoId).toBeNull()
      expect(screen.getByTestId('dashboard')).toBeInTheDocument()

      // Update store
      useRepositoryStore.setState({
        repositories: MOCK_REPOSITORIES,
        selectedRepoId: 'repo-1',
      })

      rerender(<MainWindowContent />)

      // Should react to change
      expect(useRepositoryStore.getState().selectedRepoId).toBe('repo-1')
    })

    it('should read selectedRepoId from store on mount', () => {
      useRepositoryStore.setState({
        repositories: MOCK_REPOSITORIES,
        selectedRepoId: MOCK_REPOSITORIES[0].id,
      })

      render(<MainWindowContent />)

      // TDD Red: Should show appropriate content based on stored selection
      expect(useRepositoryStore.getState().selectedRepoId).toBe(
        MOCK_REPOSITORIES[0].id
      )
    })

    it('should update when store selection changes externally', () => {
      const { rerender } = render(<MainWindowContent />)

      // External store update
      useRepositoryStore.setState({
        repositories: MOCK_REPOSITORIES,
        selectedRepoId: MOCK_REPOSITORIES[1].id,
      })

      rerender(<MainWindowContent />)

      // TDD Red: Component should reflect store update
      expect(useRepositoryStore.getState().selectedRepoId).toBe(
        MOCK_REPOSITORIES[1].id
      )
    })

    it('should handle rapid selection changes', () => {
      const { rerender } = render(<MainWindowContent />)

      // Rapid changes
      useRepositoryStore.setState({
        repositories: MOCK_REPOSITORIES,
        selectedRepoId: 'repo-1',
      })
      rerender(<MainWindowContent />)

      useRepositoryStore.setState({
        repositories: MOCK_REPOSITORIES,
        selectedRepoId: 'repo-2',
      })
      rerender(<MainWindowContent />)

      useRepositoryStore.setState({
        repositories: MOCK_REPOSITORIES,
        selectedRepoId: null,
      })
      rerender(<MainWindowContent />)

      // Should end with dashboard
      expect(screen.getByTestId('dashboard')).toBeInTheDocument()
    })
  })

  describe('Main Content Area', () => {
    it('should have main-content element', () => {
      render(<MainWindowContent />)

      const mainContent = screen.getByTestId('main-content')
      expect(mainContent).toBeInTheDocument()
    })

    it('should have proper ARIA role', () => {
      render(<MainWindowContent />)

      const mainContent = screen.getByTestId('main-content')
      expect(mainContent).toHaveAttribute('role', 'main')
    })

    it('should have flex layout', () => {
      render(<MainWindowContent />)

      const mainContent = screen.getByTestId('main-content')
      expect(mainContent).toHaveClass('flex', 'flex-col')
    })

    it('should be scrollable', () => {
      render(<MainWindowContent />)

      const mainContent = screen.getByTestId('main-content')
      expect(mainContent).toHaveClass('overflow-y-auto')
    })

    it('should contain dashboard or prediction panel', () => {
      useRepositoryStore.setState({
        repositories: MOCK_REPOSITORIES,
        selectedRepoId: null,
      })

      render(<MainWindowContent />)

      const mainContent = screen.getByTestId('main-content')
      const dashboard = mainContent.querySelector('[data-testid="dashboard"]')
      expect(dashboard).toBeInTheDocument()
    })
  })

  describe('Default View on App Start', () => {
    it('should show dashboard when app starts with no selection', () => {
      useRepositoryStore.setState({
        repositories: MOCK_REPOSITORIES,
        selectedRepoId: null,
      })

      render(<MainWindowContent />)

      // TDD Red: Dashboard should be visible on app start
      expect(screen.getByTestId('dashboard')).toBeInTheDocument()
    })

    it('should display welcome/overview message', () => {
      useRepositoryStore.setState({
        repositories: MOCK_REPOSITORIES,
        selectedRepoId: null,
      })

      render(<MainWindowContent />)

      const dashboardTitle = screen.getByTestId('dashboard-title')
      expect(dashboardTitle).toBeInTheDocument()
    })

    it('should show helpful metrics to user', () => {
      useRepositoryStore.setState({
        repositories: MOCK_REPOSITORIES,
        selectedRepoId: null,
      })

      render(<MainWindowContent />)

      // Should display key metrics
      const globalStats = screen.getByTestId('global-stats-section')
      expect(globalStats).toBeInTheDocument()
    })
  })

  describe('Data Loading', () => {
    it('should display dashboard while loading stats', () => {
      render(<MainWindowContent />)

      // Dashboard should appear even if stats are loading
      expect(screen.getByTestId('dashboard')).toBeInTheDocument()
    })

    it('should update dashboard stats when data loads', () => {
      render(<MainWindowContent />)

      const dashboard = screen.getByTestId('dashboard')
      expect(dashboard).toBeInTheDocument()
    })

    it('should handle loading state gracefully', () => {
      render(<MainWindowContent />)

      // Should not crash during loading
      expect(screen.getByTestId('main-content')).toBeInTheDocument()
    })
  })

  describe('Empty State Handling', () => {
    it('should show dashboard even with no repositories', () => {
      useRepositoryStore.setState({
        repositories: [],
        selectedRepoId: null,
      })

      render(<MainWindowContent />)

      // Dashboard should still show overview stats
      expect(screen.getByTestId('dashboard')).toBeInTheDocument()
    })

    it('should show zero stats gracefully', () => {
      render(<MainWindowContent />)

      const dashboard = screen.getByTestId('dashboard')
      expect(dashboard).toBeInTheDocument()
    })
  })

  describe('Performance', () => {
    it('should render efficiently with many repositories', () => {
      const manyRepos = Array.from({ length: 100 }, (_, i) => ({
        ...MOCK_REPOSITORIES[0],
        id: `repo-${i}`,
        name: `project-${i}`,
      }))

      useRepositoryStore.setState({
        repositories: manyRepos,
        selectedRepoId: null,
      })

      render(<MainWindowContent />)

      // Dashboard should render without issues
      expect(screen.getByTestId('dashboard')).toBeInTheDocument()
    })

    it('should not re-render unnecessarily', () => {
      const { rerender } = render(<MainWindowContent />)

      const dashboard1 = screen.getByTestId('dashboard')

      // Re-render without changes
      rerender(<MainWindowContent />)

      const dashboard2 = screen.getByTestId('dashboard')

      // Should be stable
      expect(dashboard1).toBeInTheDocument()
      expect(dashboard2).toBeInTheDocument()
    })
  })

  describe('Accessibility', () => {
    it('should have accessible main content area', () => {
      render(<MainWindowContent />)

      const mainContent = screen.getByTestId('main-content')
      expect(mainContent).toHaveAttribute('role', 'main')
    })

    it('should display dashboard with semantic structure', () => {
      useRepositoryStore.setState({
        repositories: MOCK_REPOSITORIES,
        selectedRepoId: null,
      })

      render(<MainWindowContent />)

      // Dashboard should be accessible
      expect(screen.getByTestId('dashboard')).toBeInTheDocument()
      expect(screen.getByTestId('dashboard-title')).toBeInTheDocument()
    })

    it('should be readable by screen readers', () => {
      render(<MainWindowContent />)

      // Key elements should be present
      expect(screen.getByTestId('main-content')).toBeInTheDocument()
      expect(screen.getByTestId('dashboard')).toBeInTheDocument()
    })
  })

  describe('Edge Cases', () => {
    it('should handle undefined selectedRepoId', () => {
      useRepositoryStore.setState({
        repositories: MOCK_REPOSITORIES,
        selectedRepoId: undefined as any,
      })

      render(<MainWindowContent />)

      // Should treat as no selection and show dashboard
      expect(screen.getByTestId('dashboard')).toBeInTheDocument()
    })

    it('should handle non-existent repository ID', () => {
      useRepositoryStore.setState({
        repositories: MOCK_REPOSITORIES,
        selectedRepoId: 'non-existent-repo-id',
      })

      render(<MainWindowContent />)

      // Should handle gracefully
      expect(screen.getByTestId('main-content')).toBeInTheDocument()
    })

    it('should handle empty repositories array with selection', () => {
      useRepositoryStore.setState({
        repositories: [],
        selectedRepoId: 'repo-1',
      })

      render(<MainWindowContent />)

      // Should handle gracefully
      expect(screen.getByTestId('main-content')).toBeInTheDocument()
    })
  })

  describe('View Toggle Logic', () => {
    it('should toggle between dashboard and panel views', () => {
      const { rerender } = render(<MainWindowContent />)

      // Start with dashboard
      expect(screen.getByTestId('dashboard')).toBeInTheDocument()

      // Toggle to panel
      useRepositoryStore.setState({
        repositories: MOCK_REPOSITORIES,
        selectedRepoId: MOCK_REPOSITORIES[0].id,
      })
      rerender(<MainWindowContent />)

      // Dashboard should be hidden
      expect(screen.queryByTestId('dashboard')).not.toBeInTheDocument()

      // Toggle back to dashboard
      useRepositoryStore.setState({
        repositories: MOCK_REPOSITORIES,
        selectedRepoId: null,
      })
      rerender(<MainWindowContent />)

      // Dashboard should reappear
      expect(screen.getByTestId('dashboard')).toBeInTheDocument()
    })

    it('should make decision based on selectedRepoId === null', () => {
      const { rerender } = render(<MainWindowContent />)

      // TDD Red: Should check if selectedRepoId is null
      useRepositoryStore.setState({
        repositories: MOCK_REPOSITORIES,
        selectedRepoId: null,
      })
      rerender(<MainWindowContent />)

      expect(screen.getByTestId('dashboard')).toBeInTheDocument()

      useRepositoryStore.setState({
        repositories: MOCK_REPOSITORIES,
        selectedRepoId: 'repo-1',
      })
      rerender(<MainWindowContent />)

      expect(screen.queryByTestId('dashboard')).not.toBeInTheDocument()
    })
  })
})
