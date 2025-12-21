import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import { Plus, Search, FileCode2 } from 'lucide-react'

interface Session {
  id: string
  timestamp: string
  status: 'active' | 'completed' | 'error'
  command: string
  minutesAgo: number
}

interface LeftSideBarProps {
  children?: React.ReactNode
  className?: string
  sessions?: Session[]
}

// Mock session data
const MOCK_SESSIONS: Session[] = [
  {
    id: '1',
    timestamp: new Date(Date.now() - 5 * 60000).toISOString(),
    status: 'active',
    command: 'npm install @radix-ui/react-toast',
    minutesAgo: 5,
  },
  {
    id: '2',
    timestamp: new Date(Date.now() - 15 * 60000).toISOString(),
    status: 'completed',
    command: 'git commit -m "feat: add layout components"',
    minutesAgo: 15,
  },
  {
    id: '3',
    timestamp: new Date(Date.now() - 32 * 60000).toISOString(),
    status: 'completed',
    command: 'npm run tauri dev',
    minutesAgo: 32,
  },
  {
    id: '4',
    timestamp: new Date(Date.now() - 48 * 60000).toISOString(),
    status: 'error',
    command: 'npm run build',
    minutesAgo: 48,
  },
  {
    id: '5',
    timestamp: new Date(Date.now() - 65 * 60000).toISOString(),
    status: 'completed',
    command: 'git status',
    minutesAgo: 65,
  },
]

export function LeftSideBar({
  children,
  className,
  sessions = MOCK_SESSIONS,
}: LeftSideBarProps) {
  const { t } = useTranslation()
  const [selectedSessionId, setSelectedSessionId] = useState<
    string | undefined
  >(sessions[0]?.id)
  const [searchQuery, setSearchQuery] = useState('')

  if (children) {
    return (
      <div
        data-testid="left-sidebar"
        className={cn('flex h-full flex-col border-r bg-background', className)}
      >
        {children}
      </div>
    )
  }

  const filteredSessions = sessions.filter(session =>
    session.command.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const getStatusColor = (status: Session['status']) => {
    switch (status) {
      case 'active':
        return 'bg-green-500'
      case 'completed':
        return 'bg-blue-500'
      case 'error':
        return 'bg-red-500'
      default:
        return 'bg-gray-500'
    }
  }

  const getStatusText = (status: Session['status']) => {
    switch (status) {
      case 'active':
        return t('layout.sessions.status.active')
      case 'completed':
        return t('layout.sessions.status.completed')
      case 'error':
        return t('layout.sessions.status.error')
      default:
        return status
    }
  }

  return (
    <nav
      data-testid="left-sidebar"
      aria-label={t('layout.sessions.title')}
      className={cn('flex h-full flex-col border-r bg-background', className)}
    >
      {/* Header - Sticky */}
      <div className="sticky top-0 z-10 border-b bg-background p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">
            {t('layout.sessions.title')}
          </h2>
          <Button
            size="sm"
            variant="outline"
            aria-label={t('layout.sessions.newSession')}
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={t('layout.sessions.searchPlaceholder')}
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="pl-8"
          />
        </div>

        {/* Session count */}
        <div role="status" className="mt-2 text-sm text-muted-foreground">
          {t('layout.sessions.count', { count: filteredSessions.length })}
        </div>
      </div>

      {/* Sessions List */}
      <ScrollArea data-testid="sessions-scroll-area" className="flex-1">
        {filteredSessions.length === 0 ? (
          // Empty state
          <div className="flex flex-col items-center justify-center p-8 text-center">
            <FileCode2
              data-testid="empty-state-icon"
              className="mb-4 h-12 w-12 text-muted-foreground"
            />
            <p className="mb-2 text-sm font-medium">
              {t('layout.sessions.empty')}
            </p>
            <p className="text-xs text-muted-foreground">
              {t('layout.sessions.emptyAction')}
            </p>
          </div>
        ) : (
          <ul className="space-y-1 p-2">
            {filteredSessions.map(session => (
              <li key={session.id} role="listitem" data-testid="session-item">
                <button
                  aria-label={`Session ${session.id}`}
                  tabIndex={0}
                  data-testid={
                    session.id === selectedSessionId
                      ? 'session-selected'
                      : undefined
                  }
                  onClick={() => setSelectedSessionId(session.id)}
                  className={cn(
                    'w-full rounded-lg border p-3 text-start transition-colors hover:bg-accent/50',
                    session.id === selectedSessionId
                      ? 'border-primary bg-accent'
                      : 'border-transparent'
                  )}
                >
                  {/* Status and time */}
                  <div className="mb-2 flex items-center justify-between">
                    <Badge variant="outline" className="text-xs">
                      <span
                        className={cn(
                          'mr-1.5 h-2 w-2 rounded-full',
                          getStatusColor(session.status)
                        )}
                      />
                      {getStatusText(session.status)}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {t('layout.sessions.timeAgo', {
                        minutes: session.minutesAgo,
                      })}
                    </span>
                  </div>

                  {/* Command preview */}
                  <p className="truncate text-sm font-mono">
                    {session.command}
                  </p>
                </button>
              </li>
            ))}
          </ul>
        )}
      </ScrollArea>
    </nav>
  )
}
