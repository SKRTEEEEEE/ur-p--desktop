import { useState, useRef, useEffect, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useSessionStore } from '@/store/session-store'
import { useAppStore } from '@/store/app-store'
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

// Generate session-specific mock events with unique content per session
function generateSessionEvents(sessionId: string | null): FeedEvent[] {
  // Different event variants for each session
  const eventVariants = [
    // Session 1 - Poetry themed
    [
      {
        id: '1',
        type: 'command' as const,
        timestamp: new Date().toLocaleTimeString(),
        content: '> poetry install --with dev',
      },
      {
        id: '2',
        type: 'output' as const,
        timestamp: new Date(Date.now() - 1000).toLocaleTimeString(),
        content:
          '📜 Installing dependencies from poetry.lock...\n✨ "Code is poetry" - WordPress',
        metadata: { duration: '1.8s', exitCode: 0 },
      },
      {
        id: '3',
        type: 'command' as const,
        timestamp: new Date(Date.now() - 5000).toLocaleTimeString(),
        content: '> git commit -m "feat: add sonnets to codebase"',
      },
      {
        id: '4',
        type: 'output' as const,
        timestamp: new Date(Date.now() - 6000).toLocaleTimeString(),
        content:
          '[main a4e5f12] feat: add sonnets to codebase\n 14 files changed, 140 insertions(+)',
        metadata: { duration: '0.3s', exitCode: 0 },
      },
    ],
    // Session 2 - Cargo/Shipping themed
    [
      {
        id: '1',
        type: 'command' as const,
        timestamp: new Date().toLocaleTimeString(),
        content: '> cargo build --release',
      },
      {
        id: '2',
        type: 'output' as const,
        timestamp: new Date(Date.now() - 1000).toLocaleTimeString(),
        content:
          '🚢 Compiling shipping-manifest v2.0.0\n📦 Packaging 42 crates...',
        metadata: { duration: '12.4s', exitCode: 0 },
      },
      {
        id: '3',
        type: 'command' as const,
        timestamp: new Date(Date.now() - 5000).toLocaleTimeString(),
        content: '> docker load < container-shipment-4521.tar',
      },
      {
        id: '4',
        type: 'output' as const,
        timestamp: new Date(Date.now() - 6000).toLocaleTimeString(),
        content:
          'Loaded image: warehouse/legacy-code:v3.2.1\nStatus: En tránsito a producción',
        metadata: { duration: '8.1s', exitCode: 0 },
      },
    ],
    // Session 3 - Angry developer
    [
      {
        id: '1',
        type: 'command' as const,
        timestamp: new Date().toLocaleTimeString(),
        content: '> rm -rf node_modules',
      },
      {
        id: '2',
        type: 'output' as const,
        timestamp: new Date(Date.now() - 1000).toLocaleTimeString(),
        content:
          '💀 Eliminando la mierda de node_modules...\n✅ 847MB liberados. Por fin.',
        metadata: { duration: '45.2s', exitCode: 0 },
      },
      {
        id: '3',
        type: 'command' as const,
        timestamp: new Date(Date.now() - 5000).toLocaleTimeString(),
        content: '> git push --force origin main',
      },
      {
        id: '4',
        type: 'error' as const,
        timestamp: new Date(Date.now() - 6000).toLocaleTimeString(),
        content:
          '❌ ERROR: force push rejected\n⚠️  Protected branch. Y menos mal, tío.',
        metadata: { duration: '0.5s', exitCode: 1 },
      },
    ],
    // Session 4 - Food themed
    [
      {
        id: '1',
        type: 'command' as const,
        timestamp: new Date().toLocaleTimeString(),
        content: '> npm run bake:production',
      },
      {
        id: '2',
        type: 'output' as const,
        timestamp: new Date(Date.now() - 1000).toLocaleTimeString(),
        content:
          '🍕 Precalentando el horno a 180°C...\n✨ Horneando build en 3... 2... 1...',
        metadata: { duration: '3.0s', exitCode: 0 },
      },
      {
        id: '3',
        type: 'command' as const,
        timestamp: new Date(Date.now() - 5000).toLocaleTimeString(),
        content: '> chef serve --hot --with-sauce',
      },
      {
        id: '4',
        type: 'output' as const,
        timestamp: new Date(Date.now() - 6000).toLocaleTimeString(),
        content:
          '🍽️  Servidor listo en http://localhost:3000\n🔥 Plato caliente y listo para servir',
        metadata: { duration: '1.2s', exitCode: 0 },
      },
    ],
    // Session 5 - Animals themed
    [
      {
        id: '1',
        type: 'command' as const,
        timestamp: new Date().toLocaleTimeString(),
        content: '> git checkout -b feature/lion-taming',
      },
      {
        id: '2',
        type: 'output' as const,
        timestamp: new Date(Date.now() - 1000).toLocaleTimeString(),
        content:
          '🦁 Switched to new branch feature/lion-taming\n⚠️  Warning: This branch bites',
        metadata: { duration: '0.1s', exitCode: 0 },
      },
      {
        id: '3',
        type: 'command' as const,
        timestamp: new Date(Date.now() - 5000).toLocaleTimeString(),
        content: '> octopus merge --all-branches',
      },
      {
        id: '4',
        type: 'error' as const,
        timestamp: new Date(Date.now() - 6000).toLocaleTimeString(),
        content:
          '🐙 ERROR: Too many tentacles (8 conflicts found)\n🦑 El pulpo se ha rebelado',
        metadata: { duration: '2.3s', exitCode: 1 },
      },
    ],
    // Session 6 - Philosophy
    [
      {
        id: '1',
        type: 'command' as const,
        timestamp: new Date().toLocaleTimeString(),
        content: '> philosophical-compiler --optimize-existence',
      },
      {
        id: '2',
        type: 'output' as const,
        timestamp: new Date(Date.now() - 1000).toLocaleTimeString(),
        content:
          '🤔 ¿Compilar o no compilar? Esa es la cuestión.\n✨ El código existe, luego es ejecutado',
        metadata: { duration: '∞', exitCode: 42 },
      },
      {
        id: '3',
        type: 'command' as const,
        timestamp: new Date(Date.now() - 5000).toLocaleTimeString(),
        content: '> npm run contemplate-life',
      },
      {
        id: '4',
        type: 'output' as const,
        timestamp: new Date(Date.now() - 6000).toLocaleTimeString(),
        content:
          '🧘 El sentido de la vida: 42 tests pasando\n📿 Nirvana alcanzado: 0 bugs',
        metadata: { duration: '7.7s', exitCode: 0 },
      },
    ],
    // Session 7 - Sci-Fi
    [
      {
        id: '1',
        type: 'command' as const,
        timestamp: new Date().toLocaleTimeString(),
        content: '> quantum-deploy --destination=mars',
      },
      {
        id: '2',
        type: 'output' as const,
        timestamp: new Date(Date.now() - 1000).toLocaleTimeString(),
        content:
          '🚀 Teletransportando código a Marte...\n⚛️  Entrelazamiento cuántico exitoso',
        metadata: { duration: '8.3 minutos-luz', exitCode: 0 },
      },
      {
        id: '3',
        type: 'command' as const,
        timestamp: new Date(Date.now() - 5000).toLocaleTimeString(),
        content: '> docker ps --filter "name=matrix-*"',
      },
      {
        id: '4',
        type: 'output' as const,
        timestamp: new Date(Date.now() - 6000).toLocaleTimeString(),
        content:
          '🔴 container: matrix-simulation (¿realidad?)\n💊 Status: Running... wake up, Neo',
        metadata: { duration: '1999ms', exitCode: 0 },
      },
    ],
  ]

  // Extract session number from ID
  const sessionMatch = sessionId?.match(/session-(\d+)/)
  const sessionNum = sessionMatch ? parseInt(sessionMatch[1] || '1') : 1
  const variantIndex = (sessionNum - 1) % eventVariants.length

  const selectedVariant = eventVariants[variantIndex]
  return selectedVariant || []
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
  const currentApp = useAppStore(state => state.currentApp)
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

  // Show different content for CLI Proxy API
  if (currentApp === 'cli-proxy-api') {
    return (
      <div
        data-testid="right-sidebar"
        className={cn('flex h-full flex-col border-l bg-background', className)}
      >
        <div className="flex h-full flex-col items-center justify-center p-8 text-center">
          <h3 className="text-lg font-semibold mb-2">Proxy Logs</h3>
          <p className="text-sm text-muted-foreground">
            Logs de actividad del proxy próximamente
          </p>
        </div>
      </div>
    )
  }

  // Show different content for Agent666
  if (currentApp === 'agent666') {
    return (
      <div
        data-testid="right-sidebar"
        className={cn('flex h-full flex-col border-l bg-background', className)}
      >
        <div className="flex h-full flex-col items-center justify-center p-8 text-center">
          <h3 className="text-lg font-semibold mb-2">Agent666 Logs</h3>
          <p className="text-sm text-muted-foreground">
            Logs de automatización próximamente
          </p>
        </div>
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

        {/* Title - Full width */}
        <div className="mb-3 flex items-center gap-2">
          <h2 className="text-lg font-semibold">
            {currentApp === 'agent666'
              ? 'Agent666 Events'
              : currentApp === 'cli-proxy-api'
                ? 'API Logs'
                : t('layout.liveFeed.title')}
          </h2>
          {isReceivingEvents && (
            <div
              data-testid="live-indicator"
              className="h-2 w-2 animate-pulse rounded-full bg-green-500"
            />
          )}
        </div>

        {/* Connection status - Below title */}
        <div className="mb-3">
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
