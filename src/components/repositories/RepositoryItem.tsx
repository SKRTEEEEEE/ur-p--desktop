/**
 * RepositoryItem component
 *
 * Displays a single repository in the repository list.
 * Shows name, status badge, mode icon, queue count, current task, and GitHub indicator.
 */

import { memo } from 'react'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { Zap, Hand, Github, ListTodo, AlertCircle } from 'lucide-react'
import type { Repository } from '@/types/repository'
import { getStatusLabel } from '@/types/repository'

interface RepositoryItemProps {
  repository: Repository
  isSelected: boolean
  onClick: (repository: Repository) => void
  className?: string
}

/**
 * Get icon component for repository mode
 */
function getModeIcon(mode: Repository['mode']) {
  if (mode === 'auto') {
    return <Zap className="h-3.5 w-3.5" aria-label="Auto mode" />
  }
  return <Hand className="h-3.5 w-3.5" aria-label="Manual mode" />
}

/**
 * Get status badge configuration
 */
function getStatusConfig(status: Repository['status']) {
  const color = getStatusColor(status)
  const label = getStatusLabel(status)

  const configs = {
    idle: {
      label,
      className: 'bg-gray-500/10 text-gray-600 dark:text-gray-400 border-gray-500/20',
    },
    working: {
      label,
      className: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
    },
    pending: {
      label,
      className: 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/20',
    },
    error: {
      label,
      className: 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20',
    },
  }

  return configs[status]
}

/**
 * RepositoryItem component (memoized for performance)
 */
export const RepositoryItem = memo(function RepositoryItem({
  repository,
  isSelected,
  onClick,
  className,
}: RepositoryItemProps) {
  const statusConfig = getStatusConfig(repository.status)
  const isWorking = repository.status === 'working'

  const handleClick = () => {
    onClick(repository)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onClick(repository)
    }
  }

  return (
    <li role="listitem" data-testid="repository-item">
      <button
        type="button"
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        aria-label={`Repository: ${repository.name}`}
        aria-selected={isSelected}
        data-repository-id={repository.id}
        data-repository-status={repository.status}
        className={cn(
          'group relative w-full rounded-lg border p-3 text-start transition-all',
          'hover:bg-accent/50 hover:border-accent-foreground/20',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
          isSelected
            ? 'border-primary bg-accent shadow-sm border-l-4'
            : 'border-transparent',
          className
        )}
      >
        {/* Header: Name + Mode Icon + GitHub */}
        <div className="mb-2 flex items-start gap-2">
          <h3
            className="flex-1 truncate text-sm font-medium leading-tight"
            data-testid="repository-name"
          >
            {repository.name}
          </h3>

          <div className="flex items-center gap-1.5 flex-shrink-0">
            {/* Mode icon */}
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div
                    className="text-muted-foreground"
                    data-testid="mode-icon"
                  >
                    {getModeIcon(repository.mode)}
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <p>
                    {repository.mode === 'auto' ? 'Auto mode' : 'Manual mode'}
                  </p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            {/* GitHub indicator */}
            {repository.githubEnabled && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div
                      className="text-muted-foreground"
                      data-testid="github-icon"
                      aria-label="GitHub integration enabled"
                    >
                      <Github className="h-3.5 w-3.5" />
                    </div>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>GitHub integration enabled</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
          </div>
        </div>

        {/* Current task (only when working) */}
        {isWorking && repository.currentTask && (
          <div className="mb-2" data-testid="current-task">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <p className="text-xs text-muted-foreground truncate">
                    {repository.currentTask.title}
                  </p>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{repository.currentTask.title}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        )}

        {/* Status badge and queue count */}
        <div className="flex items-center justify-between gap-2">
          <Badge
            variant="secondary"
            className={cn('gap-1 text-xs', statusConfig.className)}
            data-testid="status-badge"
          >
            {statusConfig.label}
          </Badge>

          {/* Queue count */}
          {repository.queueCount > 0 && (
            <div
              className="flex items-center gap-1 text-xs text-muted-foreground"
              data-testid="queue-count"
              aria-label={`${repository.queueCount} tasks in queue`}
            >
              <ListTodo className="h-3 w-3" />
              <span className="font-mono">{repository.queueCount}</span>
            </div>
          )}
        </div>

        {/* Error indicator (when status is error) */}
        {repository.status === 'error' && (
          <div
            className="absolute -right-1 -top-1 text-red-500"
            data-testid="error-indicator"
            aria-label="Repository has errors"
          >
            <AlertCircle className="h-4 w-4" />
          </div>
        )}
      </button>
    </li>
  )
})
