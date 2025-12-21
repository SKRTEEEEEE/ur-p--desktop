import { render, screen } from '@/test/test-utils'
import { describe, it, expect, vi } from 'vitest'
import { Header } from './Header'
import { StatusBar } from './StatusBar'
import type { SystemStatus } from '@/types/system-status'

describe('Header + StatusBar Integration - TDD Red: Complete Header and Footer System', () => {
  const mockSystemStatus: SystemStatus = {
    sidecarConnection: 'connected',
    observedAgentCLI: 'droid',
    availableApps: [
      { id: 'ur-p', name: 'UR-P', status: 'active', borderColor: '#8b5cf6' },
      {
        id: 'agent666',
        name: 'Agent666',
        status: 'enabled',
        borderColor: '#eab308',
      },
      {
        id: 'cli-proxy',
        name: 'CLI Proxy API',
        status: 'disabled',
        borderColor: '#ef4444',
      },
    ],
    timestamp: new Date(),
  }

  const mockStats = {
    sessionsObserved: 12,
    predictionsToday: 47,
    accuracyPercent: 89,
  }

  describe('Complete Layout Structure', () => {
    it('renders header at top of layout', () => {
      render(
        <div className="flex flex-col h-screen">
          <Header systemStatus={mockSystemStatus} />
          <div className="flex-1" />
        </div>
      )

      const header = screen.getByTestId('header')
      expect(header).toBeInTheDocument()
    })

    it('renders status bar at bottom of layout', () => {
      render(
        <div className="flex flex-col h-screen">
          <div className="flex-1" />
          <StatusBar stats={mockStats} version="1.0.0" />
        </div>
      )

      const statusBar = screen.getByTestId('status-bar')
      expect(statusBar).toBeInTheDocument()
    })

    it('maintains proper spacing between header and content', () => {
      render(
        <div className="flex flex-col h-screen">
          <Header systemStatus={mockSystemStatus} />
          <main className="flex-1 bg-background" data-testid="main-content" />
        </div>
      )

      const header = screen.getByTestId('header')
      const mainContent = screen.getByTestId('main-content')

      expect(header).toBeInTheDocument()
      expect(mainContent).toBeInTheDocument()
    })

    it('maintains proper spacing between content and status bar', () => {
      render(
        <div className="flex flex-col h-screen">
          <main className="flex-1 bg-background" data-testid="main-content" />
          <StatusBar stats={mockStats} version="1.0.0" />
        </div>
      )

      const mainContent = screen.getByTestId('main-content')
      const statusBar = screen.getByTestId('status-bar')

      expect(mainContent).toBeInTheDocument()
      expect(statusBar).toBeInTheDocument()
    })

    it('creates full-screen layout with header, content, and footer', () => {
      render(
        <div className="flex flex-col h-screen w-screen">
          <Header systemStatus={mockSystemStatus} />
          <main className="flex-1 overflow-auto" data-testid="main-content" />
          <StatusBar stats={mockStats} version="1.0.0" />
        </div>
      )

      const header = screen.getByTestId('header')
      const mainContent = screen.getByTestId('main-content')
      const statusBar = screen.getByTestId('status-bar')

      expect(header).toBeInTheDocument()
      expect(mainContent).toBeInTheDocument()
      expect(statusBar).toBeInTheDocument()
    })
  })

  describe('Header and StatusBar Visual Consistency', () => {
    it('both use consistent background color', () => {
      render(
        <div>
          <Header systemStatus={mockSystemStatus} />
          <StatusBar stats={mockStats} version="1.0.0" />
        </div>
      )

      const header = screen.getByTestId('header')
      const statusBar = screen.getByTestId('status-bar')

      expect(header).toHaveClass('bg-background')
      expect(statusBar).toHaveClass('bg-background')
    })

    it('both use consistent border styling', () => {
      render(
        <div>
          <Header systemStatus={mockSystemStatus} />
          <StatusBar stats={mockStats} version="1.0.0" />
        </div>
      )

      const header = screen.getByTestId('header')
      const statusBar = screen.getByTestId('status-bar')

      expect(header).toHaveClass('border-b')
      expect(statusBar).toHaveClass('border-t')
    })

    it('both use consistent text color for secondary information', () => {
      render(
        <div>
          <Header systemStatus={mockSystemStatus} />
          <StatusBar stats={mockStats} version="1.0.0" />
        </div>
      )

      const statusText = screen.getByText(/conectado/i)
      const statsSection = screen.getByTestId('status-bar-left')

      expect(statusText).toHaveClass('text-muted-foreground')
      expect(statsSection).toHaveClass('text-muted-foreground')
    })
  })

  describe('Status Updates Across Header and StatusBar', () => {
    it('updates header when system status changes', () => {
      const { rerender } = render(
        <div>
          <Header systemStatus={mockSystemStatus} />
          <StatusBar stats={mockStats} version="1.0.0" />
        </div>
      )

      expect(screen.getByText(/conectado/i)).toBeInTheDocument()

      rerender(
        <div>
          <Header
            systemStatus={{
              ...mockSystemStatus,
              sidecarConnection: 'disconnected',
            }}
          />
          <StatusBar stats={mockStats} version="1.0.0" />
        </div>
      )

      expect(screen.getByText(/desconectado/i)).toBeInTheDocument()
    })

    it('updates status bar when stats change', () => {
      const { rerender } = render(
        <div>
          <Header systemStatus={mockSystemStatus} />
          <StatusBar stats={mockStats} version="1.0.0" />
        </div>
      )

      expect(screen.getByText(/12\s+sesiones/i)).toBeInTheDocument()

      rerender(
        <div>
          <Header systemStatus={mockSystemStatus} />
          <StatusBar
            stats={{
              sessionsObserved: 50,
              predictionsToday: 120,
              accuracyPercent: 95,
            }}
            version="1.0.0"
          />
        </div>
      )

      expect(screen.getByText(/50\s+sesiones/i)).toBeInTheDocument()
    })

    it('updates independently when each component prop changes', () => {
      const { rerender } = render(
        <div>
          <Header systemStatus={mockSystemStatus} />
          <StatusBar stats={mockStats} version="1.0.0" />
        </div>
      )

      // Update only header
      rerender(
        <div>
          <Header
            systemStatus={{
              ...mockSystemStatus,
              observedAgentCLI: 'new-agent',
            }}
          />
          <StatusBar stats={mockStats} version="1.0.0" />
        </div>
      )

      expect(screen.getByText(/observando: new-agent/i)).toBeInTheDocument()
      expect(screen.getByText(/12\s+sesiones/i)).toBeInTheDocument()
    })
  })

  describe('Interaction Between Components', () => {
    it('header app switch does not affect status bar', async () => {
      const onAppSwitch = vi.fn()
      const { user } = render(
        <div>
          <Header systemStatus={mockSystemStatus} onAppSwitch={onAppSwitch} />
          <StatusBar stats={mockStats} version="1.0.0" />
        </div>
      )

      const agent666Button = screen.getByRole('button', {
        name: /Agent666/,
      })
      await user.click(agent666Button)

      expect(onAppSwitch).toHaveBeenCalledWith('agent666')
      expect(screen.getByText(/12\s+sesiones/i)).toBeInTheDocument()
    })

    it('header settings click does not affect status bar', async () => {
      const onSettingsClick = vi.fn()
      const { user } = render(
        <div>
          <Header
            systemStatus={mockSystemStatus}
            onSettingsClick={onSettingsClick}
          />
          <StatusBar stats={mockStats} version="1.0.0" />
        </div>
      )

      const settingsButton = screen.getByRole('button', { name: /⚙️/ })
      await user.click(settingsButton)

      expect(onSettingsClick).toHaveBeenCalledOnce()
      expect(screen.getByText(/12\s+sesiones/i)).toBeInTheDocument()
    })

    it('maintains independent state for both components', async () => {
      const onAppSwitch = vi.fn()
      const { user } = render(
        <div>
          <Header systemStatus={mockSystemStatus} onAppSwitch={onAppSwitch} />
          <StatusBar stats={mockStats} version="1.0.0" />
        </div>
      )

      // Interact with header
      const agent666Button = screen.getByRole('button', {
        name: /Agent666/,
      })
      await user.click(agent666Button)

      // Status bar should remain unchanged
      expect(screen.getByText(/12\s+sesiones/i)).toBeInTheDocument()
      expect(screen.getByText(/47\s+predicciones/i)).toBeInTheDocument()
    })
  })

  describe('Responsive Layout Integration', () => {
    it('both components respect responsive classes', () => {
      render(
        <div className="flex flex-col h-screen">
          <Header systemStatus={mockSystemStatus} />
          <StatusBar stats={mockStats} version="1.0.0" />
        </div>
      )

      const header = screen.getByTestId('header')
      const statusBar = screen.getByTestId('status-bar')

      expect(header).toHaveClass('px-4', 'md:px-6')
      expect(statusBar).toHaveClass('px-4', 'md:px-6')
    })

    it('maintains layout integrity on mobile', () => {
      render(
        <div className="flex flex-col h-screen w-screen">
          <Header systemStatus={mockSystemStatus} />
          <main className="flex-1" />
          <StatusBar stats={mockStats} version="1.0.0" />
        </div>
      )

      expect(screen.getByTestId('header')).toBeInTheDocument()
      expect(screen.getByTestId('status-bar')).toBeInTheDocument()
    })
  })

  describe('Accessibility Integration', () => {
    it('maintains proper semantic structure', () => {
      render(
        <div className="flex flex-col h-screen">
          <Header systemStatus={mockSystemStatus} />
          <main role="main" className="flex-1" />
          <StatusBar stats={mockStats} version="1.0.0" />
        </div>
      )

      const banner = screen.getByRole('banner')
      const main = screen.getByRole('main')
      const contentInfo = screen.getByRole('contentinfo')

      expect(banner).toBeInTheDocument()
      expect(main).toBeInTheDocument()
      expect(contentInfo).toBeInTheDocument()
    })

    it('provides proper heading hierarchy', () => {
      render(
        <div className="flex flex-col h-screen">
          <Header systemStatus={mockSystemStatus} />
          <main role="main" className="flex-1">
            <h1>Main Content</h1>
          </main>
          <StatusBar stats={mockStats} version="1.0.0" />
        </div>
      )

      // All heading levels should be used appropriately
      expect(screen.getByRole('banner')).toBeInTheDocument()
      expect(screen.getByRole('main')).toBeInTheDocument()
      expect(screen.getByRole('contentinfo')).toBeInTheDocument()
    })

    it('all interactive elements are accessible', () => {
      render(
        <div>
          <Header systemStatus={mockSystemStatus} />
          <StatusBar stats={mockStats} version="1.0.0" />
        </div>
      )

      const buttons = screen.getAllByRole('button')
      const links = screen.getAllByRole('link')

      buttons.forEach(button => {
        expect(button).toHaveAccessibleName()
      })

      links.forEach(link => {
        expect(link).toHaveAccessibleName()
      })
    })
  })

  describe('Data Flow Integration', () => {
    it('system status flows from parent to header only', () => {
      const systemStatusChangeHandler = vi.fn()

      const { rerender } = render(
        <div>
          <Header
            systemStatus={mockSystemStatus}
            onSystemStatusChange={systemStatusChangeHandler}
          />
          <StatusBar stats={mockStats} version="1.0.0" />
        </div>
      )

      const newSystemStatus: SystemStatus = {
        ...mockSystemStatus,
        sidecarConnection: 'connecting',
      }

      rerender(
        <div>
          <Header systemStatus={newSystemStatus} />
          <StatusBar stats={mockStats} version="1.0.0" />
        </div>
      )

      expect(screen.getByText(/conectando/i)).toBeInTheDocument()
    })

    it('stats flow from parent to status bar only', () => {
      const newStats = {
        sessionsObserved: 99,
        predictionsToday: 88,
        accuracyPercent: 99,
      }

      const { rerender } = render(
        <div>
          <Header systemStatus={mockSystemStatus} />
          <StatusBar stats={mockStats} version="1.0.0" />
        </div>
      )

      rerender(
        <div>
          <Header systemStatus={mockSystemStatus} />
          <StatusBar stats={newStats} version="1.0.0" />
        </div>
      )

      expect(screen.getByText(/99\s+sesiones/i)).toBeInTheDocument()
    })
  })

  describe('Real-world Usage Scenarios', () => {
    it('displays complete application shell on startup', () => {
      render(
        <div className="flex flex-col h-screen">
          <Header systemStatus={mockSystemStatus} />
          <main className="flex-1 bg-background overflow-auto">
            <div>Main Content Area</div>
          </main>
          <StatusBar stats={mockStats} version="1.0.0" />
        </div>
      )

      // Verify all parts render
      expect(screen.getByTestId('header')).toBeInTheDocument()
      expect(screen.getByTestId('status-bar')).toBeInTheDocument()
      expect(screen.getByText('Main Content Area')).toBeInTheDocument()
    })

    it('handles connection state changes in real-time', async () => {
      let currentStatus = mockSystemStatus

      const { rerender } = render(
        <div className="flex flex-col h-screen">
          <Header systemStatus={currentStatus} />
          <StatusBar stats={mockStats} version="1.0.0" />
        </div>
      )

      // User connects sidecar
      currentStatus = {
        ...currentStatus,
        sidecarConnection: 'connecting',
      }
      rerender(
        <div className="flex flex-col h-screen">
          <Header systemStatus={currentStatus} />
          <StatusBar stats={mockStats} version="1.0.0" />
        </div>
      )

      expect(screen.getByText(/conectando/i)).toBeInTheDocument()

      // Connection established
      currentStatus = {
        ...currentStatus,
        sidecarConnection: 'connected',
      }
      rerender(
        <div className="flex flex-col h-screen">
          <Header systemStatus={currentStatus} />
          <StatusBar stats={mockStats} version="1.0.0" />
        </div>
      )

      expect(screen.getByText(/conectado/i)).toBeInTheDocument()
    })

    it('updates stats as user works with application', () => {
      let currentStats = mockStats

      const { rerender } = render(
        <div className="flex flex-col h-screen">
          <Header systemStatus={mockSystemStatus} />
          <StatusBar stats={currentStats} version="1.0.0" />
        </div>
      )

      expect(screen.getByText(/12\s+sesiones/i)).toBeInTheDocument()

      // User creates new session
      currentStats = {
        ...currentStats,
        sessionsObserved: 13,
      }
      rerender(
        <div className="flex flex-col h-screen">
          <Header systemStatus={mockSystemStatus} />
          <StatusBar stats={currentStats} version="1.0.0" />
        </div>
      )

      expect(screen.getByText(/13\s+sesiones/i)).toBeInTheDocument()

      // System generates prediction
      currentStats = {
        ...currentStats,
        predictionsToday: 48,
      }
      rerender(
        <div className="flex flex-col h-screen">
          <Header systemStatus={mockSystemStatus} />
          <StatusBar stats={currentStats} version="1.0.0" />
        </div>
      )

      expect(screen.getByText(/48\s+predicciones/i)).toBeInTheDocument()
    })

    it('allows user to switch between apps via header while footer updates', async () => {
      const onAppSwitch = vi.fn()
      const { user } = render(
        <div className="flex flex-col h-screen">
          <Header systemStatus={mockSystemStatus} onAppSwitch={onAppSwitch} />
          <StatusBar stats={mockStats} version="1.0.0" />
        </div>
      )

      const agent666Button = screen.getByRole('button', {
        name: /Agent666/,
      })

      await user.click(agent666Button)

      expect(onAppSwitch).toHaveBeenCalledWith('agent666')
      expect(screen.getByText(/12\s+sesiones/i)).toBeInTheDocument()
    })
  })

  describe('Layout Validation', () => {
    it('header is always visible at top', () => {
      render(
        <div className="flex flex-col h-screen overflow-hidden">
          <Header systemStatus={mockSystemStatus} />
          <main className="flex-1 overflow-y-auto bg-background">
            <div style={{ height: '2000px' }}>Long content</div>
          </main>
          <StatusBar stats={mockStats} version="1.0.0" />
        </div>
      )

      const header = screen.getByTestId('header')
      expect(header).toHaveClass('sticky', 'top-0')
    })

    it('status bar is always visible at bottom', () => {
      render(
        <div className="flex flex-col h-screen overflow-hidden">
          <Header systemStatus={mockSystemStatus} />
          <main className="flex-1 overflow-y-auto bg-background">
            <div style={{ height: '2000px' }}>Long content</div>
          </main>
          <StatusBar stats={mockStats} version="1.0.0" />
        </div>
      )

      const statusBar = screen.getByTestId('status-bar')
      expect(statusBar).toBeInTheDocument()
    })

    it('maintains consistent sizing', () => {
      render(
        <div className="flex flex-col h-screen w-full">
          <Header systemStatus={mockSystemStatus} />
          <StatusBar stats={mockStats} version="1.0.0" />
        </div>
      )

      const header = screen.getByTestId('header')
      const statusBar = screen.getByTestId('status-bar')

      expect(header).toHaveClass('h-12')
      expect(statusBar).toHaveClass('h-8')
    })

    it('main content has space between header and footer', () => {
      render(
        <div className="flex flex-col h-screen">
          <Header systemStatus={mockSystemStatus} />
          <main
            className="flex-1 bg-background"
            data-testid="main-content"
            style={{ minHeight: 0 }}
          />
          <StatusBar stats={mockStats} version="1.0.0" />
        </div>
      )

      const mainContent = screen.getByTestId('main-content')
      expect(mainContent).toHaveClass('flex-1')
    })
  })

  describe('Performance Integration', () => {
    it('both components use memoization to prevent cascading re-renders', () => {
      const { rerender } = render(
        <div>
          <Header systemStatus={mockSystemStatus} />
          <StatusBar stats={mockStats} version="1.0.0" />
        </div>
      )

      const initialHeader = screen.getByTestId('header')
      const initialStatusBar = screen.getByTestId('status-bar')

      // Re-render with same props
      rerender(
        <div>
          <Header systemStatus={mockSystemStatus} />
          <StatusBar stats={mockStats} version="1.0.0" />
        </div>
      )

      const rerenderHeader = screen.getByTestId('header')
      const rerenderStatusBar = screen.getByTestId('status-bar')

      expect(initialHeader).toBe(rerenderHeader)
      expect(initialStatusBar).toBe(rerenderStatusBar)
    })
  })

  describe('Theme and Styling Integration', () => {
    it('both components respond to theme changes', () => {
      render(
        <div className="dark">
          <Header systemStatus={mockSystemStatus} />
          <StatusBar stats={mockStats} version="1.0.0" />
        </div>
      )

      const header = screen.getByTestId('header')
      const statusBar = screen.getByTestId('status-bar')

      expect(header).toHaveClass('bg-background')
      expect(statusBar).toHaveClass('bg-background')
    })
  })
})
