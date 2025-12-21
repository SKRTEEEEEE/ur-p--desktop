/**
 * SessionItem component
 *
 * Displays a single session in the session list.
 * Shows icon, title, status badge, timestamp, duration, and active indicator.
 */

import { memo, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import {
  Terminal,
  Settings,
  Clock,
  CheckCircle2,
  XCircle,
  Clock3,
} from 'lucide-react'
import type { Session } from '@/types/session'
import {
  formatSessionDuration,
  getSessionTimeAgo,
  getSessionDuration,
} from '@/types/session'

interface SessionItemProps {
  session: Session
  isSelected: boolean
  onClick: (session: Session) => void
  className?: string
}

/**
 * Get icon component for session type
 */
function getSessionIcon(hasAgent666Config: boolean) {
  if (hasAgent666Config) {
    return <Settings className="h-4 w-4" />
  }
  return <Terminal className="h-4 w-4" />
}

/**
 * Get status badge configuration
 */
function getStatusConfig(status: Session['status']) {
  switch (status) {
    case 'active':
      return {
        label: 'En ejecución',
        variant: 'default' as const,
        className:
          'bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20',
        icon: <Clock className="h-3 w-3" />,
      }
    case 'pending':
      return {
        label: 'Por ejecutar',
        variant: 'secondary' as const,
        className:
          'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/20',
        icon: <Clock3 className="h-3 w-3" />,
      }
    case 'evaluated':
      return {
        label: 'Evaluada',
        variant: 'default' as const,
        className:
          'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
        icon: <CheckCircle2 className="h-3 w-3" />,
      }
    case 'completed':
      return {
        label: 'Por evaluar',
        variant: 'secondary' as const,
        className:
          'bg-gray-500/10 text-gray-600 dark:text-gray-400 border-gray-500/20',
        icon: <CheckCircle2 className="h-3 w-3" />,
      }
    case 'error':
      return {
        label: 'Error',
        variant: 'destructive' as const,
        className:
          'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20',
        icon: <XCircle className="h-3 w-3" />,
      }
  }
}

/**
 * SessionItem component (memoized for performance)
 */
export const SessionItem = memo(function SessionItem({
  session,
  isSelected,
  onClick,
  className,
}: SessionItemProps) {
  const { t } = useTranslation()
  const [currentDuration, setCurrentDuration] = useState(
    getSessionDuration(session)
  )
  const [timeAgo, setTimeAgo] = useState(getSessionTimeAgo(session.startTime))

  const statusConfig = getStatusConfig(session.status)
  const isActive = session.status === 'active'

  // Update duration in real-time for active sessions
  useEffect(() => {
    if (!isActive) return

    const interval = setInterval(() => {
      setCurrentDuration(getSessionDuration(session))
      setTimeAgo(getSessionTimeAgo(session.startTime))
    }, 1000)

    return () => clearInterval(interval)
  }, [isActive, session])

  const handleClick = () => {
    onClick(session)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onClick(session)
    }
  }

  return (
    <li role="listitem" data-testid="session-item">
      <button
        type="button"
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        aria-label={`Session: ${session.title}`}
        aria-selected={isSelected}
        data-session-id={session.id}
        data-session-status={session.status}
        className={cn(
          'group relative w-full rounded-lg border p-3 text-start transition-all',
          'hover:bg-accent/50 hover:border-accent-foreground/20',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
          isSelected
            ? 'border-primary bg-accent shadow-sm'
            : 'border-transparent',
          className
        )}
      >
        {/* Active session indicator (pulsing green dot) */}
        {isActive && (
          <div
            data-testid="active-indicator"
            className="absolute -left-1 -top-1 flex h-3 w-3 items-center justify-center"
            aria-label="Active session"
          >
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-green-500" />
          </div>
        )}

        {/* Header: Icon + Title */}
        <div className="mb-2 flex items-start gap-2">
          <div
            className="mt-0.5 flex-shrink-0 text-muted-foreground"
            data-testid="session-icon"
            aria-label={
              session.hasAgent666Config
                ? 'Agent666 configured'
                : 'Standard session'
            }
          >
            {getSessionIcon(session.hasAgent666Config)}
          </div>

          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <h3
                  className="flex-1 truncate text-sm font-medium leading-tight"
                  data-testid="session-title"
                >
                  {session.title}
                </h3>
              </TooltipTrigger>
              <TooltipContent>
                <p>{session.title}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>

        {/* Status badge and metadata */}
        <div className="flex items-center justify-between gap-2">
          <Badge
            variant={statusConfig.variant}
            className={cn('gap-1 text-xs', statusConfig.className)}
            data-testid="status-badge"
          >
            {statusConfig.icon}
            {statusConfig.label}
          </Badge>

          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            {/* Duration */}
            <span data-testid="session-duration" className="font-mono">
              {formatSessionDuration(currentDuration)}
            </span>

            {/* Time ago */}
            <span data-testid="session-time-ago">•</span>
            <span data-testid="session-time-ago">{timeAgo}</span>
          </div>
        </div>

        {/* Hover actions (optional - for future expansion) */}
        <div
          className="absolute right-2 top-2 hidden gap-1 group-hover:flex"
          data-testid="session-actions"
        >
          {/* Placeholder for future actions (delete, pin, etc.) */}
        </div>
      </button>
    </li>
  )
})
