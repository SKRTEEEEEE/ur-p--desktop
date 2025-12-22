import {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
} from '@/components/ui/resizable'
import { TitleBar } from '@/components/titlebar/TitleBar'
import { LeftSideBar } from './LeftSideBar'
import { RightSideBar } from './RightSideBar'
import { MainWindowContent } from './MainWindowContent'
import { CommandPalette } from '@/components/command-palette/CommandPalette'
import { PreferencesDialog } from '@/components/preferences/PreferencesDialog'
import { CLIProxyConfigLoader } from '@/components/CLIProxyConfigLoader'
import { Toaster } from 'sonner'
import { useTheme } from '@/hooks/use-theme'
import { useUIStore } from '@/store/ui-store'
import { useSessionStore } from '@/store/session-store'
import { useAppStore } from '@/store/app-store'
import { useMainWindowEventListeners } from '@/hooks/useMainWindowEventListeners'

/**
 * Layout sizing configuration for resizable panels.
 * All values are percentages of total width.
 * Sidebar defaults + main default must equal 100.
 */
const LAYOUT = {
  leftSidebar: { default: 20, min: 15, max: 40 },
  rightSidebar: { default: 20, min: 15, max: 40 },
  main: { min: 30 },
} as const

// Main content default is calculated to ensure totals sum to 100%
const MAIN_CONTENT_DEFAULT =
  100 - LAYOUT.leftSidebar.default - LAYOUT.rightSidebar.default

export function MainWindow() {
  const { theme } = useTheme()
  const leftSidebarVisible = useUIStore(state => state.leftSidebarVisible)
  const rightSidebarVisible = useUIStore(state => state.rightSidebarVisible)
  
  // CRITICAL: Get selectedSessionId here so wrappers can access it reactively
  const selectedSessionId = useSessionStore(state => state.selectedSessionId)
  
  // CRITICAL: Get currentApp to force re-render when app changes
  const currentApp = useAppStore(state => state.currentApp)

  // Set up global event listeners (keyboard shortcuts, etc.)
  useMainWindowEventListeners()
  
  // Debug: Log when MainWindow renders
  console.log('[MainWindow] Rendering with currentApp:', currentApp, 'selectedSessionId:', selectedSessionId)

  // Mock stats for footer
  const sessionCount = 5
  const predictionCount = 3
  const eventCount = 7

  return (
    <div
      data-testid="main-window-container"
      className="dark flex h-screen w-full flex-col overflow-hidden rounded-xl bg-background"
    >
      {/* Load CLI Proxy config on app startup */}
      <CLIProxyConfigLoader />
      
      <TitleBar />

      <div className="flex flex-1 overflow-hidden">
        <ResizablePanelGroup
          data-testid="resizable-panel-group"
          data-direction="horizontal"
          direction="horizontal"
        >
          {leftSidebarVisible && (
            <>
              <ResizablePanel
                data-testid="left-sidebar-panel"
                data-min-size={LAYOUT.leftSidebar.min}
                data-max-size={LAYOUT.leftSidebar.max}
                data-default-size={LAYOUT.leftSidebar.default}
                defaultSize={LAYOUT.leftSidebar.default}
                minSize={LAYOUT.leftSidebar.min}
                maxSize={LAYOUT.leftSidebar.max}
              >
                <LeftSideBar />
              </ResizablePanel>

              <ResizableHandle data-testid="resize-handle" />
            </>
          )}

          <ResizablePanel
            data-testid="main-content-panel"
            data-min-size={LAYOUT.main.min}
            defaultSize={MAIN_CONTENT_DEFAULT}
            minSize={LAYOUT.main.min}
            className="flex-1"
          >
            <MainWindowContent key={`main-${selectedSessionId}-${currentApp}`} />
          </ResizablePanel>

          {rightSidebarVisible && (
            <>
              <ResizableHandle data-testid="resize-handle" />

              <ResizablePanel
                data-testid="right-sidebar-panel"
                data-min-size={LAYOUT.rightSidebar.min}
                data-max-size={LAYOUT.rightSidebar.max}
                data-default-size={LAYOUT.rightSidebar.default}
                defaultSize={LAYOUT.rightSidebar.default}
                minSize={LAYOUT.rightSidebar.min}
                maxSize={LAYOUT.rightSidebar.max}
              >
                <RightSideBar key={`right-${selectedSessionId}`} />
              </ResizablePanel>
            </>
          )}
        </ResizablePanelGroup>
      </div>

      {/* Footer with stats */}
      <footer
        role="contentinfo"
        className="flex items-center justify-between border-t bg-background px-4 py-2 text-sm text-muted-foreground"
      >
        <div className="flex items-center gap-4">
          <span>{sessionCount} sesiones</span>
          <span>•</span>
          <span>{predictionCount} predicciones</span>
          <span>•</span>
          <span>{eventCount} eventos</span>
        </div>
        <div className="flex items-center gap-2">
          <div
            data-testid="live-activity-indicator"
            className="h-2 w-2 animate-pulse rounded-full bg-green-500"
          />
          <span className="text-xs">Live</span>
        </div>
      </footer>

      {/* Global UI Components (hidden until triggered) */}
      <CommandPalette />
      <PreferencesDialog />
      <div data-testid="sonner-toaster">
        <Toaster
          position="bottom-right"
          theme={
            theme === 'dark' ? 'dark' : theme === 'light' ? 'light' : 'system'
          }
          className="toaster group"
          toastOptions={{
            classNames: {
              toast:
                'group toast group-[.toaster]:bg-background group-[.toaster]:text-foreground group-[.toaster]:border-border group-[.toaster]:shadow-lg',
              description: 'group-[.toast]:text-muted-foreground',
              actionButton:
                'group-[.toast]:bg-primary group-[.toast]:text-primary-foreground',
              cancelButton:
                'group-[.toast]:bg-muted group-[.toast]:text-muted-foreground',
            },
          }}
        />
      </div>
    </div>
  )
}
