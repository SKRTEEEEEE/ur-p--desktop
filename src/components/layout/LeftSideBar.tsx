import { useEffect } from 'react'
import { SessionList } from '@/components/sessions'
import { RepositoryList } from '@/components/repositories/RepositoryList'
import { useSessionStore } from '@/store/session-store'
import { useRepositoryStore } from '@/store/repository-store'
import { useAppStore } from '@/store/app-store'
import { mockSessions } from '@/mocks/sessions'
import { MOCK_REPOSITORIES } from '@/mocks/repositories'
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
  const setRepositories = useRepositoryStore(state => state.setRepositories)
  const selectRepository = useRepositoryStore(state => state.selectRepository)
  const currentApp = useAppStore(state => state.currentApp)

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

  // Load mock repositories on mount and auto-select the first/working repository
  useEffect(() => {
    setRepositories(MOCK_REPOSITORIES)

    // Auto-select: prefer working repository, otherwise first repository
    const workingRepo = MOCK_REPOSITORIES.find(r => r.status === 'working')
    const repoToSelect = workingRepo || MOCK_REPOSITORIES[0]

    if (repoToSelect) {
      selectRepository(repoToSelect.id)
    }
  }, [setRepositories, selectRepository])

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

  // Render different content based on current app
  const renderContent = () => {
    switch (currentApp) {
      case 'cli-proxy-api':
        return (
          <div className="flex h-full flex-col items-center justify-center p-8 text-center">
            <h3 className="text-lg font-semibold mb-2">CLI Proxy Settings</h3>
            <p className="text-sm text-muted-foreground">
              Configuración y endpoints disponibles próximamente
            </p>
          </div>
        )
      case 'agent666':
        return <RepositoryList />
      case 'ur-p':
      default:
        return <SessionList />
    }
  }

  return (
    <div
      data-testid="left-sidebar"
      className={cn('flex h-full flex-col border-r bg-background', className)}
    >
      {renderContent()}
    </div>
  )
}
