/**
 * RepositoryItem component
 *
 * Displays a single repository in the repository list.
 * Shows name, status badge, mode icon, queue count, current task, and GitHub indicator.
 */

import { memo, useState } from 'react'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import { Zap, Hand, Github, ListTodo, AlertCircle, ChevronDown, FolderOpen } from 'lucide-react'
import type { Repository } from '@/types/repository'
import { getStatusLabel } from '@/types/repository'

interface RepositoryItemProps {
  repository: Repository
  isSelected: boolean
  onClick: (repository: Repository) => void
  className?: string
  isOpen?: boolean
  onOpenChange?: (open: boolean) => void
  openCount?: number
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
  const label = getStatusLabel(status)

  const configs: Record<string, { label: string; className: string }> = {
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
    completed: {
      label,
      className: 'bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20',
    },
  }

  return configs[status] || configs.idle // Fallback to idle if status unknown
}

/**
 * RepositoryItem component (memoized for performance)
 */
export const RepositoryItem = memo(function RepositoryItem({
  repository,
  isSelected,
  onClick,
  className,
  isOpen: externalIsOpen,
  onOpenChange: externalOnOpenChange,
  openCount = 0,
}: RepositoryItemProps) {
  const [internalIsOpen, setInternalIsOpen] = useState(false)
  const statusConfig = getStatusConfig(repository.status)
  const isWorking = repository.status === 'working'

  // Use external state if provided, otherwise use internal state
  const isOpen = externalIsOpen !== undefined ? externalIsOpen : internalIsOpen

  // Keep selected repository always open
  const shouldBeOpen = isSelected || isOpen

  const handleClick = () => {
    onClick(repository)
  }

  const handleOpenChange = (open: boolean) => {
    // Selected repo is always open, don't allow manual toggle
    if (isSelected) {
      return
    }

    // Call the external handler to update parent state
    // The parent will handle the logic of closing other open repos
    if (externalOnOpenChange) {
      externalOnOpenChange(open)
    } else {
      setInternalIsOpen(open)
    }
  }

  return (
    <li role="listitem" data-testid="repository-item">
      <Collapsible
        open={shouldBeOpen}
        onOpenChange={handleOpenChange}
        className={cn(
          'rounded-lg border transition-all',
          isSelected
            ? 'border-primary bg-accent shadow-sm'
            : 'border-border hover:border-accent-foreground/30',
          className
        )}
        data-repository-id={repository.id}
        data-repository-status={repository.status}
      >
        <CollapsibleTrigger asChild>
          <button
            type="button"
            onClick={handleClick}
            aria-label={`Repository: ${repository.name}`}
            aria-selected={isSelected}
            aria-expanded={isOpen}
            className="group relative w-full px-3 py-2 text-start transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {/* Compact Header */}
            <div className="flex items-center gap-2">
              {/* Chevron */}
              <ChevronDown
                className={cn(
                  'h-4 w-4 shrink-0 transition-transform duration-200',
                  isOpen ? 'rotate-180' : ''
                )}
              />

              {/* Name */}
              <h3
                className="flex-1 truncate text-sm font-medium"
                data-testid="repository-name"
              >
                {repository.name}
              </h3>

              {/* Status badge */}
              <Badge
                variant="secondary"
                className={cn('gap-1 text-xs shrink-0', statusConfig.className)}
                data-testid="status-badge"
              >
                {statusConfig.label}
              </Badge>

              {/* Error indicator */}
              {repository.status === 'error' && (
                <div
                  className="text-red-500 shrink-0"
                  data-testid="error-indicator"
                  aria-label="Repository has errors"
                >
                  <AlertCircle className="h-4 w-4" />
                </div>
              )}

              {/* Open repository button (always visible) */}
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleClick()
                      }}
                      className="text-muted-foreground hover:text-foreground transition-colors shrink-0"
                      aria-label={`Open repository: ${repository.name}`}
                      data-testid="select-repository-button"
                    >
                      <FolderOpen className="h-4 w-4" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Open Repository</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </button>
        </CollapsibleTrigger>

        {/* Expandable details */}
        <CollapsibleContent className="border-t border-border/50 px-3 py-2 space-y-2">
          {/* Mode icon + GitHub */}
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="text-muted-foreground">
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

              {repository.githubEnabled && (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div className="text-muted-foreground">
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

            {/* Queue count */}
            {repository.queueCount > 0 && (
              <div
                className="flex items-center gap-1 text-muted-foreground"
                data-testid="queue-count"
              >
                <ListTodo className="h-3 w-3" />
                <span className="font-mono">{repository.queueCount}</span>
              </div>
            )}
          </div>

          {/* Current task */}
          {isWorking && repository.currentTask && (
            <div className="text-xs" data-testid="current-task">
              <p className="text-muted-foreground font-medium mb-1">Current task:</p>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <p className="text-muted-foreground truncate">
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
        </CollapsibleContent>
      </Collapsible>
    </li>
  )
})
