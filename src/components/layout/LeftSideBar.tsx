import { useEffect } from 'react'
import { SessionList } from '@/components/sessions'
import { useSessionStore } from '@/store/session-store'
import { mockSessions } from '@/mocks/sessions'
import { cn } from '@/lib/utils'

interface LeftSideBarProps {
  children?: React.ReactNode
  className?: string
}

/**
 * LeftSideBar - Panel de Lista de Sesiones
 *
 * Wrapper around SessionList component that integrates with the session store.
 * Loads mock data on mount for development.
 */
export function LeftSideBar({ children, className }: LeftSideBarProps) {
  const setSessions = useSessionStore(state => state.setSessions)
  const selectSession = useSessionStore(state => state.selectSession)

  // Load mock sessions on mount and auto-select the first/active session
  useEffect(() => {
    setSessions(mockSessions)
    
    // Auto-select: prefer active session, otherwise first session
    const activeSession = mockSessions.find(s => s.status === 'active')
    const sessionToSelect = activeSession || mockSessions[0]
    
    if (sessionToSelect) {
      selectSession(sessionToSelect.id)
    }
  }, [setSessions, selectSession])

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

  return (
    <div
      data-testid="left-sidebar"
      className={cn('flex h-full flex-col border-r bg-background', className)}
    >
      <SessionList />
    </div>
  )
}
