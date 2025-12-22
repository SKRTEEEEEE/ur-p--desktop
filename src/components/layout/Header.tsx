import type { SystemStatus } from '@/types/system-status'
import type { AppId } from '@/types/app'
import {
  getConnectionStatusColor,
  getConnectionStatusLabel,
} from '@/mocks/systemStatus'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useAppStore } from '@/store/app-store'

interface HeaderProps {
  systemStatus: SystemStatus
  onAppSwitch?: (appId: string) => void
  onSettingsClick?: () => void
  onSystemStatusChange?: (status: SystemStatus) => void
}

export function Header({
  systemStatus,
  onAppSwitch,
  onSettingsClick,
}: HeaderProps) {
  const connectionStatusColor = getConnectionStatusColor(
    systemStatus.sidecarConnection
  )
  const connectionStatusLabel = getConnectionStatusLabel(
    systemStatus.sidecarConnection
  )
  const currentApp = useAppStore(state => state.currentApp)
  const setCurrentApp = useAppStore(state => state.setCurrentApp)

  const handleAppClick = (appId: string) => {
    // Update global app state
    setCurrentApp(appId as AppId)

    // Also call prop callback if provided
    if (onAppSwitch) {
      onAppSwitch(appId)
    }
  }

  // Map hex colors to Tailwind border classes
  const getBorderColorClass = (hexColor: string): string => {
    const colorMap: Record<string, string> = {
      '#8b5cf6': 'border-purple-500',
      '#eab308': 'border-yellow-500',
      '#ef4444': 'border-red-500',
      '#22c55e': 'border-green-500',
      '#6b7280': 'border-gray-500',
    }
    return colorMap[hexColor.toLowerCase()] || 'border-gray-500'
  }

  return (
    <header
      data-testid="header"
      role="banner"
      className="sticky top-0 z-50 flex h-12 items-center justify-between border-b bg-background px-4 md:px-6"
    >
      {/* Left Section: Logo + App Switcher */}
      <div
        data-testid="header-left-section"
        className="flex items-center gap-4 px-6"
      >
        <div className="text-lg font-bold">URPolice</div>

        {/* App Switcher Buttons */}
        <div className="flex items-center gap-2">
          {systemStatus.availableApps.map(app => {
            const isActive = currentApp === app.id
            const isDisabled = app.status === 'disabled'

            return (
              <Button
                key={app.id}
                variant="ghost"
                size="sm"
                disabled={isDisabled}
                tabIndex={0}
                aria-label={app.name}
                onClick={() => handleAppClick(app.id)}
                className={cn(
                  'cursor-pointer border-l-4 px-3 py-1 hover:bg-accent',
                  getBorderColorClass(app.borderColor),
                  isActive && 'bg-accent',
                  app.status === 'disabled' && 'opacity-50'
                )}
              >
                {app.name}
              </Button>
            )
          })}
        </div>
      </div>

      {/* Center Section: Connection Status + Observed Agent */}
      <div
        data-testid="header-center-section"
        className="flex items-center gap-2"
      >
        <div
          data-testid="connection-indicator"
          aria-label={connectionStatusLabel}
          className={cn(
            'h-2 w-2 rounded-full',
            connectionStatusColor,
            systemStatus.sidecarConnection === 'connecting' && 'animate-pulse'
          )}
        />
        <span role="status" className="text-sm text-muted-foreground">
          {connectionStatusLabel}
        </span>
        <span className="text-sm text-muted-foreground">
          Observando: {systemStatus.observedAgentCLI}
        </span>
      </div>

      {/* Right Section: Settings Button */}
      <div data-testid="header-right-section" className="ml-auto">
        <Button
          variant="ghost"
          size="sm"
          tabIndex={0}
          aria-label="⚙️ Configuración"
          onClick={onSettingsClick}
          className="cursor-pointer p-2 hover:bg-accent"
        >
          ⚙️
        </Button>
      </div>
    </header>
  )
}
