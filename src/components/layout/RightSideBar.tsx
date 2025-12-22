import { useState, useRef, useEffect, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useSessionStore } from '@/store/session-store'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Pause,
  Play,
  Trash2,
  Search,
  Copy,
  ChevronDown,
  Terminal,
  AlertCircle,
} from 'lucide-react'

type ConnectionStatus = 'connected' | 'disconnected' | 'reconnecting'
type EventType = 'command' | 'output' | 'error'

interface FeedEvent {
  id: string
  type: EventType
  timestamp: string
  content: string
  metadata?: {
    duration?: string
    exitCode?: number
  }
}

interface RightSideBarProps {
  children?: React.ReactNode
  className?: string
  connectionStatus?: ConnectionStatus
  events?: FeedEvent[]
  autoScroll?: boolean
  isReceivingEvents?: boolean
}

// Generate session-specific mock events
function generateSessionEvents(sessionId: string | null): FeedEvent[] {
  const baseEvents: FeedEvent[] = [
    {
      id: '1',
      type: 'command',
      timestamp: new Date().toLocaleTimeString(),
      content: `> [${sessionId || 'default'}] npm install`,
    },
    {
      id: '2',
      type: 'output',
      timestamp: new Date(Date.now() - 1000).toLocaleTimeString(),
      content: 'added 5 packages in 2.1s',
      metadata: { duration: '2.1s', exitCode: 0 },
    },
    {
      id: '3',
      type: 'command',
      timestamp: new Date(Date.now() - 5000).toLocaleTimeString(),
      content: `> git checkout -b feature/${sessionId?.substring(0, 8) || 'feature'}`,
    },
    {
      id: '4',
      type: 'output',
      timestamp: new Date(Date.now() - 6000).toLocaleTimeString(),
      content: `Switched to new branch 'feature/${sessionId?.substring(0, 8) || 'feature'}'`,
      metadata: { duration: '0.05s', exitCode: 0 },
    },
    {
      id: '5',
      type: 'command',
      timestamp: new Date(Date.now() - 10000).toLocaleTimeString(),
      content: `> npm run test:${sessionId?.substring(0, 4) || 'unit'}`,
    },
    {
      id: '6',
      type: 'output',
      timestamp: new Date(Date.now() - 15000).toLocaleTimeString(),
      content: 'PASS  src/__tests__/index.test.ts',
      metadata: { duration: '2.1s', exitCode: 0 },
    },
  ]
  
  return baseEvents
}

export function RightSideBar({
  children,
  className,
  connectionStatus = 'connected',
  events,
  autoScroll = true,
  isReceivingEvents = false,
}: RightSideBarProps) {
  const { t } = useTranslation()
  const selectedSessionId = useSessionStore(state => state.selectedSessionId)
  const [isPaused, setIsPaused] = useState(false)
  const [filterQuery, setFilterQuery] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)

  // Generate events based on selected session
  const sessionEvents = useMemo(
    () => generateSessionEvents(selectedSessionId),
    [selectedSessionId]
  )
  
  const displayEvents = events || sessionEvents

  // Auto-scroll to bottom
  useEffect(() => {
    if (autoScroll && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [displayEvents, autoScroll])

  if (children) {
    return (
      <div
        data-testid="right-sidebar"
        className={cn('flex h-full flex-col border-l bg-background', className)}
      >
        {children}
      </div>
    )
  }

  const filteredEvents = displayEvents.filter(event =>
    event.content.toLowerCase().includes(filterQuery.toLowerCase())
  )

  const getStatusColor = (status: ConnectionStatus) => {
    switch (status) {
      case 'connected':
        return 'bg-green-500'
      case 'disconnected':
        return 'bg-red-500'
      case 'reconnecting':
        return 'bg-yellow-500 animate-pulse'
      default:
        return 'bg-gray-500'
    }
  }

  const getStatusText = (status: ConnectionStatus) => {
    switch (status) {
      case 'connected':
        return t('layout.liveFeed.connected')
      case 'disconnected':
        return t('layout.liveFeed.disconnected')
      case 'reconnecting':
        return t('layout.liveFeed.reconnecting')
      default:
        return status
    }
  }

  const getEventTypeColor = (type: EventType) => {
    switch (type) {
      case 'command':
        return 'text-blue-400'
      case 'output':
        return 'text-green-400'
      case 'error':
        return 'text-red-400'
      default:
        return 'text-foreground'
    }
  }

  const copyToClipboard = (content: string) => {
    navigator.clipboard.writeText(content)
  }

  return (
    <div
      data-testid="right-sidebar"
      role="region"
      aria-label={t('layout.liveFeed.title')}
      className={cn('flex h-full flex-col border-l bg-background', className)}
    >
      {/* Header - Sticky */}
      <div className="sticky top-0 z-10 border-b bg-background p-4">
        <div className="mb-1 flex items-center gap-2 bg-purple-900/10 p-2 rounded">
          <span className="text-xs font-semibold text-purple-100">
            Sesión ID: {selectedSessionId || 'ninguna'}
          </span>
        </div>
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold">
              {t('layout.liveFeed.title')}
            </h2>
            {isReceivingEvents && (
              <div
                data-testid="live-indicator"
                className="h-2 w-2 animate-pulse rounded-full bg-green-500"
              />
            )}
          </div>

          {/* Connection status */}
          <Badge
            data-testid="connection-status"
            variant="outline"
            className="text-xs"
          >
            <span
              data-testid="status-indicator"
              className={cn(
                'mr-1.5 h-2 w-2 rounded-full',
                getStatusColor(connectionStatus)
              )}
            />
            {getStatusText(connectionStatus)}
          </Badge>
        </div>

        {/* Controls */}
        <div className="mb-2 flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setIsPaused(!isPaused)}
            aria-label={
              isPaused
                ? t('layout.liveFeed.resume')
                : t('layout.liveFeed.pause')
            }
          >
            {isPaused ? (
              <Play className="h-3 w-3" />
            ) : (
              <Pause className="h-3 w-3" />
            )}
          </Button>
          <Button
            size="sm"
            variant="outline"
            aria-label={t('layout.liveFeed.clear')}
          >
            <Trash2 className="h-3 w-3" />
          </Button>
          <div className="relative flex-1">
            <Search className="absolute left-2 top-2 h-3 w-3 text-muted-foreground" />
            <Input
              placeholder={t('layout.liveFeed.filter')}
              value={filterQuery}
              onChange={e => setFilterQuery(e.target.value)}
              className="h-8 pl-7 text-xs"
            />
          </div>
        </div>

        {/* Event count */}
        <div className="text-sm text-muted-foreground">
          {t('layout.liveFeed.count', { count: filteredEvents.length })}
        </div>

        {/* Scroll shadow indicator */}
        <div
          data-testid="scroll-shadow"
          className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border to-transparent"
        />
      </div>

      {/* Events Feed */}
      <div
        ref={scrollRef}
        data-testid="feed-scroll-container"
        data-auto-scroll={autoScroll.toString()}
        role="log"
        aria-live="polite"
        className="flex-1 overflow-y-auto"
      >
        {filteredEvents.length === 0 ? (
          // Empty state
          <div className="flex flex-col items-center justify-center p-8 text-center">
            <Terminal
              data-testid="empty-feed-icon"
              className="mb-4 h-12 w-12 text-muted-foreground"
            />
            <p className="mb-2 text-sm font-medium">
              {connectionStatus === 'disconnected'
                ? t('layout.liveFeed.emptyDisconnected')
                : connectionStatus === 'connected'
                  ? t('layout.liveFeed.emptyWaiting')
                  : t('layout.liveFeed.empty')}
            </p>
          </div>
        ) : (
          <div className="space-y-2 p-3">
            {filteredEvents.map(event => (
              <div
                key={event.id}
                data-testid="feed-event"
                className={cn(
                  'group relative rounded-lg border p-3 transition-colors',
                  event.type === 'error' && 'border-red-500/50 bg-red-500/10'
                )}
              >
                {/* Event header */}
                <div className="mb-1 flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {event.type === 'error' && (
                      <AlertCircle className="h-3 w-3 text-red-400" />
                    )}
                    <span
                      data-testid={`event-type-${event.type}`}
                      className={cn(
                        'text-xs font-medium',
                        getEventTypeColor(event.type)
                      )}
                    >
                      {event.type.toUpperCase()}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {event.timestamp}
                    </span>
                  </div>

                  {/* Copy button */}
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-6 w-6 p-0 opacity-0 transition-opacity group-hover:opacity-100"
                    onClick={() => copyToClipboard(event.content)}
                    aria-label={t('layout.liveFeed.copy')}
                  >
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>

                {/* Event content */}
                <pre className="whitespace-pre-wrap break-words text-xs font-mono">
                  {event.content}
                </pre>

                {/* Metadata */}
                {event.metadata && (
                  <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
                    {event.metadata.duration && (
                      <span>Duration: {event.metadata.duration}</span>
                    )}
                    {event.metadata.exitCode !== undefined && (
                      <span>Exit code: {event.metadata.exitCode}</span>
                    )}
                  </div>
                )}

                {/* Expand button (for future expansion feature) */}
                <button
                  aria-expanded="false"
                  className="absolute bottom-1 right-1 opacity-0 transition-opacity group-hover:opacity-50"
                >
                  <ChevronDown className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Jump to latest button (when not auto-scrolling) */}
      {!autoScroll && (
        <div className="border-t p-2">
          <Button
            size="sm"
            variant="outline"
            className="w-full"
            aria-label={t('layout.liveFeed.jumpToLatest')}
          >
            <ChevronDown className="mr-1 h-3 w-3" />
            {t('layout.liveFeed.newEvents')}
          </Button>
        </div>
      )}
    </div>
  )
}
