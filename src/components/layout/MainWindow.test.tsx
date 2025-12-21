import { render, screen } from '@/test/test-utils'
import { describe, it, expect, beforeEach } from 'vitest'
import { MainWindow } from './MainWindow'
import { useUIStore } from '@/store/ui-store'

describe('MainWindow - TDD Red: Layout Base del Centro de Control', () => {
  beforeEach(() => {
    // Reset UI store state before each test
    useUIStore.setState({
      leftSidebarVisible: true,
      rightSidebarVisible: true,
      commandPaletteOpen: false,
      preferencesOpen: false,
    })
  })

  describe('Structure - 3 Column Layout', () => {
    it('renders the complete layout structure with header and 3 panels', () => {
      render(<MainWindow />)

      // TDD Red: These elements should exist when layout is implemented
      // Header with title bar
      expect(screen.getByRole('banner')).toBeInTheDocument()

      // Main container should exist
      const mainContainer = screen.getByRole('main')
      expect(mainContainer).toBeInTheDocument()
    })

    it('renders left sidebar panel (Lista Sesiones)', () => {
      render(<MainWindow />)

      // TDD Red: Left sidebar should be visible by default
      const leftSidebar = screen.getByTestId('left-sidebar')
      expect(leftSidebar).toBeInTheDocument()
      expect(leftSidebar).toBeVisible()
    })

    it('renders central panel (Predicciones / Qué haría UR-P)', () => {
      render(<MainWindow />)

      // TDD Red: Central content area should always be visible
      const centralPanel = screen.getByTestId('main-content')
      expect(centralPanel).toBeInTheDocument()
      expect(centralPanel).toBeVisible()
    })

    it('renders right sidebar panel (Live Feed del AgentCLI)', () => {
      render(<MainWindow />)

      // TDD Red: Right sidebar should be visible by default
      const rightSidebar = screen.getByTestId('right-sidebar')
      expect(rightSidebar).toBeInTheDocument()
      expect(rightSidebar).toBeVisible()
    })

    it('renders footer with stats (sesiones, predicciones)', () => {
      render(<MainWindow />)

      // TDD Red: Footer should display quick stats
      const footer = screen.getByRole('contentinfo')
      expect(footer).toBeInTheDocument()

      // Should show session count
      expect(screen.getByText(/sesiones/i)).toBeInTheDocument()

      // Should show predictions count
      expect(screen.getByText(/predicciones/i)).toBeInTheDocument()
    })
  })

  describe('Responsive Behavior', () => {
    it('maintains layout integrity at 1200px width', () => {
      // TDD Red: Layout should work well at minimum supported width
      window.innerWidth = 1200
      window.dispatchEvent(new Event('resize'))

      render(<MainWindow />)

      const leftSidebar = screen.getByTestId('left-sidebar')
      const mainContent = screen.getByTestId('main-content')
      const rightSidebar = screen.getByTestId('right-sidebar')

      // All panels should be visible and properly sized
      expect(leftSidebar).toBeVisible()
      expect(mainContent).toBeVisible()
      expect(rightSidebar).toBeVisible()
    })

    it('handles window resize without breaking layout', () => {
      render(<MainWindow />)

      // TDD Red: Resizing should not cause layout issues
      window.innerWidth = 1600
      window.dispatchEvent(new Event('resize'))

      expect(screen.getByTestId('main-content')).toBeVisible()

      window.innerWidth = 1200
      window.dispatchEvent(new Event('resize'))

      expect(screen.getByTestId('main-content')).toBeVisible()
    })
  })

  describe('Panel Visibility Controls', () => {
    it('hides left sidebar when toggled', () => {
      render(<MainWindow />)

      const { toggleLeftSidebar } = useUIStore.getState()
      toggleLeftSidebar()

      // TDD Red: Left sidebar should be hidden
      const leftSidebar = screen.queryByTestId('left-sidebar')
      expect(leftSidebar).not.toBeVisible()
    })

    it('hides right sidebar when toggled', () => {
      render(<MainWindow />)

      const { toggleRightSidebar } = useUIStore.getState()
      toggleRightSidebar()

      // TDD Red: Right sidebar should be hidden
      const rightSidebar = screen.queryByTestId('right-sidebar')
      expect(rightSidebar).not.toBeVisible()
    })

    it('expands main content when both sidebars are hidden', () => {
      render(<MainWindow />)

      const { setLeftSidebarVisible, setRightSidebarVisible } =
        useUIStore.getState()
      setLeftSidebarVisible(false)
      setRightSidebarVisible(false)

      // TDD Red: Main content should expand to full width
      const mainContent = screen.getByTestId('main-content')
      expect(mainContent).toBeVisible()
      // Main content should take full available space
      expect(mainContent).toHaveClass('flex-1')
    })
  })

  describe('Resizable Panels', () => {
    it('allows left sidebar to be resized within constraints (15-40%)', () => {
      render(<MainWindow />)

      // TDD Red: Panel should respect min/max size constraints
      const leftPanel = screen.getByTestId('left-sidebar-panel')

      // Should have size constraints
      expect(leftPanel).toHaveAttribute('data-min-size', '15')
      expect(leftPanel).toHaveAttribute('data-max-size', '40')
      expect(leftPanel).toHaveAttribute('data-default-size', '20')
    })

    it('allows right sidebar to be resized within constraints (15-40%)', () => {
      render(<MainWindow />)

      // TDD Red: Panel should respect min/max size constraints
      const rightPanel = screen.getByTestId('right-sidebar-panel')

      expect(rightPanel).toHaveAttribute('data-min-size', '15')
      expect(rightPanel).toHaveAttribute('data-max-size', '40')
      expect(rightPanel).toHaveAttribute('data-default-size', '20')
    })

    it('ensures main content maintains minimum width (30%)', () => {
      render(<MainWindow />)

      // TDD Red: Main panel should have minimum width constraint
      const mainPanel = screen.getByTestId('main-content-panel')
      expect(mainPanel).toHaveAttribute('data-min-size', '30')
    })

    it('displays resize handles between panels', () => {
      render(<MainWindow />)

      // TDD Red: Should have handles for resizing
      const handles = screen.getAllByTestId('resize-handle')

      // Should have 2 handles (left-main, main-right)
      expect(handles).toHaveLength(2)
    })
  })

  describe('Dark Theme Support', () => {
    it('applies dark theme classes by default', () => {
      render(<MainWindow />)

      // TDD Red: Default theme should be dark as per requirements
      const container = screen.getByTestId('main-window-container')
      expect(container).toHaveClass('dark')
    })

    it('renders with professional dark color scheme', () => {
      render(<MainWindow />)

      // TDD Red: Should use proper background colors for dark theme
      const container = screen.getByTestId('main-window-container')
      expect(container).toHaveClass('bg-background')

      const leftSidebar = screen.getByTestId('left-sidebar')
      expect(leftSidebar).toHaveClass('bg-background')
    })
  })

  describe('Global Components', () => {
    it('includes command palette (initially hidden)', () => {
      render(<MainWindow />)

      // TDD Red: Command palette should exist but be hidden
      const commandPalette = screen.queryByRole('dialog', { name: /command/i })
      expect(commandPalette).not.toBeInTheDocument()

      // Open it
      const { toggleCommandPalette } = useUIStore.getState()
      toggleCommandPalette()

      // Should now be visible
      expect(
        screen.getByRole('dialog', { name: /command/i })
      ).toBeInTheDocument()
    })

    it('includes preferences dialog (initially hidden)', () => {
      render(<MainWindow />)

      // TDD Red: Preferences should exist but be hidden
      const preferences = screen.queryByRole('dialog', { name: /preferences/i })
      expect(preferences).not.toBeInTheDocument()

      // Open it
      const { togglePreferences } = useUIStore.getState()
      togglePreferences()

      // Should now be visible
      expect(
        screen.getByRole('dialog', { name: /preferences/i })
      ).toBeInTheDocument()
    })

    it('includes toast notification system', () => {
      render(<MainWindow />)

      // TDD Red: Toaster should be mounted
      const toaster = screen.getByTestId('sonner-toaster')
      expect(toaster).toBeInTheDocument()
    })
  })
})
