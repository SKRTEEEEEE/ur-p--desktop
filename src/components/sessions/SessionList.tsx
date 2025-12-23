/**
 * SessionList component
 *
 * Displays a list of CLI sessions with search, filter, and selection functionality.
 * Integrates with session store and supports keyboard navigation.
 */

import { useState, useCallback, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { SessionItem } from './SessionItem'
import { useSessionStore } from '@/store/session-store'
import type { Session } from '@/types/session'
import { Plus, Search, FileCode2 } from 'lucide-react'

interface SessionListProps {
  children?: React.ReactNode
  className?: string
  onSessionSelect?: (session: Session) => void
  showNewButton?: boolean
  showSearch?: boolean
}

/**
 * SessionList component
 */
export function SessionList({
  children,
  className,
  onSessionSelect,
  showNewButton = true,
  showSearch = true,
}: SessionListProps) {
  const { t } = useTranslation()

  // Store state with proper selectors (no destructuring)
  const allSessions = useSessionStore(state => state.sessions)
  const filters = useSessionStore(state => state.filters)
  const selectedSessionId = useSessionStore(state => state.selectedSessionId)
  const selectSession = useSessionStore(state => state.selectSession)
  const setSearchFilter = useSessionStore(state => state.setSearchFilter)
  const sessionCount = allSessions.length

  // Filter sessions locally
  const sessions = allSessions.filter(s => {
    // Apply search filter
    if (filters.searchText) {
      const search = filters.searchText.toLowerCase()
      if (!s.title.toLowerCase().includes(search)) return false
    }

    // Apply status filter
    if (filters.status && s.status !== filters.status) return false

    // Apply Agent666 filter
    if (
      filters.hasAgent666Config !== undefined &&
      s.hasAgent666Config !== filters.hasAgent666Config
    )
      return false

    return true
  })

  // Local search state for controlled input
  const [searchQuery, setSearchQuery] = useState('')

  // Update store filter when search changes
  useEffect(() => {
    const debounceTimeout = setTimeout(() => {
      setSearchFilter(searchQuery)
    }, 300) // 300ms debounce

    return () => clearTimeout(debounceTimeout)
  }, [searchQuery, setSearchFilter])

  // Handle session selection
  const handleSessionClick = useCallback(
    (session: Session) => {
      selectSession(session.id)
      onSessionSelect?.(session)
    },
    [selectSession, onSessionSelect]
  )

  // Handle new session button
  const handleNewSession = useCallback(() => {
    // TODO: Implement new session creation
    console.log('New session clicked')
  }, [])

  // Keyboard navigation
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (!sessions.length) return

      const currentIndex = selectedSessionId
        ? sessions.findIndex(s => s.id === selectedSessionId)
        : -1

      let nextIndex = currentIndex

      if (e.key === 'ArrowDown') {
        e.preventDefault()
        nextIndex = Math.min(currentIndex + 1, sessions.length - 1)
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        nextIndex = Math.max(currentIndex - 1, 0)
      } else if (e.key === 'Home') {
        e.preventDefault()
        nextIndex = 0
      } else if (e.key === 'End') {
        e.preventDefault()
        nextIndex = sessions.length - 1
      }

      if (nextIndex !== currentIndex && nextIndex >= 0) {
        const nextSession = sessions[nextIndex]
        handleSessionClick(nextSession)
      }
    },
    [sessions, selectedSessionId, handleSessionClick]
  )

  // Custom children render
  if (children) {
    return (
      <div
        data-testid="session-list"
        className={cn('flex h-full flex-col', className)}
      >
        {children}
      </div>
    )
  }

  return (
    <nav
      data-testid="session-list"
      aria-label={t('layout.sessions.title')}
      className={cn('flex h-full flex-col overflow-hidden', className)}
      onKeyDown={handleKeyDown}
    >
      {/* Header - Sticky */}
      <div
        className="sticky top-0 z-10 border-b bg-background p-4"
        data-testid="session-list-header"
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">
            {t('layout.sessions.title')}
          </h2>

          {showNewButton && (
            <Button
              size="sm"
              variant="outline"
              onClick={handleNewSession}
              aria-label={t('layout.sessions.newSession')}
              data-testid="new-session-button"
            >
              <Plus className="h-4 w-4" />
            </Button>
          )}
        </div>

        {/* Search */}
        {showSearch && (
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder={t('layout.sessions.searchPlaceholder')}
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="pl-8"
              data-testid="session-search"
              aria-label="Search sessions"
            />
          </div>
        )}

        {/* Session count */}
        <div
          role="status"
          className="mt-2 text-sm text-muted-foreground"
          data-testid="session-count"
          aria-live="polite"
        >
          {t('layout.sessions.count', { count: sessions.length })}
          {sessions.length !== sessionCount && ` (${sessionCount} total)`}
        </div>
      </div>

      {/* Sessions List */}
      <ScrollArea data-testid="session-scroll-area" className="flex-1">
        {sessions.length === 0 ? (
          // Empty state
          <div
            className="flex flex-col items-center justify-center p-8 text-center"
            data-testid="empty-state"
            role="status"
          >
            <FileCode2
              data-testid="empty-state-icon"
              className="mb-4 h-12 w-12 text-muted-foreground"
            />
            <p className="mb-2 text-sm font-medium">
              {searchQuery
                ? t('layout.sessions.noResults')
                : t('layout.sessions.empty')}
            </p>
            <p className="text-xs text-muted-foreground">
              {searchQuery
                ? t('layout.sessions.noResultsHint')
                : t('layout.sessions.emptyAction')}
            </p>
          </div>
        ) : (
          <ul
            className="space-y-1 p-2"
            role="listbox"
            aria-label="Sessions"
            data-testid="session-items-list"
          >
            {sessions.map(session => (
              <SessionItem
                key={session.id}
                session={session}
                isSelected={session.id === selectedSessionId}
                onClick={handleSessionClick}
              />
            ))}
          </ul>
        )}
      </ScrollArea>
    </nav>
  )
}
