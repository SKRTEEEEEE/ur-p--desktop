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

  // Load mock sessions on mount
  useEffect(() => {
    setSessions(mockSessions)
  }, [setSessions])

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
