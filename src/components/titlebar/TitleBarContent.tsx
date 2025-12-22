import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { useUIStore } from '@/store/ui-store'
import { useAppStore } from '@/store/app-store'
import { useCLIProxyStore } from '@/store/cli-proxy-store'
import { executeCommand, useCommandContext } from '@/lib/commands'
import { cn } from '@/lib/utils'
import type { AppId } from '@/types/app'
import {
  PanelLeft,
  PanelLeftClose,
  PanelRight,
  PanelRightClose,
  Settings,
  ShieldUser,
  SendToBack,
  CircleGauge,
} from 'lucide-react'

/**
 * Left-side toolbar actions (sidebar toggle + app navigation).
 * Place this after window controls on macOS, or at the start on Windows/Linux.
 */
export function TitleBarLeftActions() {
  const { t } = useTranslation()
  const leftSidebarVisible = useUIStore(state => state.leftSidebarVisible)
  const toggleLeftSidebar = useUIStore(state => state.toggleLeftSidebar)
  const currentApp = useAppStore(state => state.currentApp)
  const setCurrentApp = useAppStore(state => state.setCurrentApp)
  
  // CLI Proxy configuration and status
  const cliProxyEnabled = useCLIProxyStore(state => state.enabled)
  const cliProxyConnected = useCLIProxyStore(state => state.isConnected)
  const cliProxyError = useCLIProxyStore(state => state.isError)

  const handleAppChange = (appId: AppId) => {
    console.log('[TitleBar] Switching to app:', appId)
    setCurrentApp(appId)
  }

  return (
    <div className="flex items-center gap-2">
      <Button
        onClick={toggleLeftSidebar}
        variant="ghost"
        size="icon"
        className="h-6 w-6 text-foreground/70 hover:text-foreground"
        title={t(
          leftSidebarVisible
            ? 'titlebar.hideLeftSidebar'
            : 'titlebar.showLeftSidebar'
        )}
      >
        {leftSidebarVisible ? (
          <PanelLeftClose className="h-3 w-3" />
        ) : (
          <PanelLeft className="h-3 w-3" />
        )}
      </Button>

      {/* App Navigation Buttons */}
      <div className="ml-2 flex items-center gap-1">
        {(['ur-p', 'agent666', 'cli-proxy-api'] as const).map(appId => {
          const isCurrent = appId === currentApp
          
          // CLI Proxy API: only enabled if configured, color based on connection status
          const isCliProxy = appId === 'cli-proxy-api'
          const cliProxyDisabled = isCliProxy && !cliProxyEnabled
          const isDisabled = isCurrent || cliProxyDisabled
          
          // Dynamic border color for CLI Proxy based on status
          let borderColor = 'border-green-500' // ur-p default
          if (appId === 'agent666') {
            borderColor = 'border-yellow-500'
          } else if (isCliProxy) {
            if (!cliProxyEnabled) {
              borderColor = 'border-orange-500' // not enabled (naranja)
            } else if (cliProxyError) {
              borderColor = 'border-red-500' // enabled with error (rojo)
            } else {
              borderColor = 'border-green-500' // enabled without error (verde)
            }
          }
          
          const appNames = {
            'ur-p': 'UR-P',
            agent666: 'Agent666',
            'cli-proxy-api': 'CLI Proxy',
          }
          const appIcons = {
            'ur-p': ShieldUser,
            agent666: SendToBack,
            'cli-proxy-api': CircleGauge,
          }
          const Icon = appIcons[appId]
          
          return (
            <button
              key={appId}
              onClick={() => !isDisabled && handleAppChange(appId)}
              disabled={isDisabled}
              title={
                cliProxyDisabled
                  ? 'Enable CLI Proxy in Preferences > Advanced'
                  : appNames[appId]
              }
              className={cn(
                'flex items-center gap-1 rounded border px-2 py-0.5 text-xs font-medium transition-all',
                borderColor,
                isCurrent && 'bg-accent cursor-default',
                cliProxyDisabled && 'opacity-50 cursor-not-allowed',
                !isCurrent && !cliProxyDisabled && 'hover:bg-accent/50 cursor-pointer'
              )}
            >
              <Icon className="h-3 w-3" />
              {appNames[appId]}
            </button>
          )
        })}
      </div>
    </div>
  )
}

/**
 * Right-side toolbar actions (settings, sidebar toggle).
 * Place this before window controls on Windows, or at the end on macOS/Linux.
 */
export function TitleBarRightActions() {
  const { t } = useTranslation()
  const rightSidebarVisible = useUIStore(state => state.rightSidebarVisible)
  const toggleRightSidebar = useUIStore(state => state.toggleRightSidebar)
  const commandContext = useCommandContext()

  const handleOpenPreferences = async () => {
    const result = await executeCommand('open-preferences', commandContext)
    if (!result.success && result.error) {
      commandContext.showToast(result.error, 'error')
    }
  }

  return (
    <div className="flex items-center gap-1">
      <Button
        onClick={handleOpenPreferences}
        variant="ghost"
        size="icon"
        className="h-6 w-6 text-foreground/70 hover:text-foreground"
        title={t('titlebar.settings')}
      >
        <Settings className="h-3 w-3" />
      </Button>

      <Button
        onClick={toggleRightSidebar}
        variant="ghost"
        size="icon"
        className="h-6 w-6 text-foreground/70 hover:text-foreground"
        title={t(
          rightSidebarVisible
            ? 'titlebar.hideRightSidebar'
            : 'titlebar.showRightSidebar'
        )}
      >
        {rightSidebarVisible ? (
          <PanelRightClose className="h-3 w-3" />
        ) : (
          <PanelRight className="h-3 w-3" />
        )}
      </Button>
    </div>
  )
}

interface TitleBarTitleProps {
  title?: string
}

/**
 * Centered title for the title bar.
 * Uses absolute positioning to stay centered regardless of other content.
 * Shows "ur-p - [App Name]" format.
 */
export function TitleBarTitle({ title = 'Tauri App' }: TitleBarTitleProps) {
  const currentApp = useAppStore(state => state.currentApp)

  const appNames = {
    'ur-p': 'Predictions',
    agent666: 'Agent666',
    'cli-proxy-api': 'CLI Proxy API',
  }

  const displayTitle = `ur-p - ${appNames[currentApp] || title}`

  return (
    <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
      <span className="text-sm font-medium text-foreground/80">
        {displayTitle}
      </span>
    </div>
  )
}

/**
 * Combined toolbar content for simple layouts.
 * Use this for Linux or when you want all toolbar items in one fragment.
 *
 * For more control, use TitleBarLeftActions, TitleBarRightActions, and TitleBarTitle separately.
 */
export function TitleBarContent({ title = 'Tauri App' }: TitleBarTitleProps) {
  return (
    <>
      <TitleBarLeftActions />
      <TitleBarTitle title={title} />
      <TitleBarRightActions />
    </>
  )
}
