import { useEffect } from 'react'
import { SessionList } from '@/components/sessions'
import { RepositoryList } from '@/components/repositories/RepositoryList'
import { useSessionStore } from '@/store/session-store'
import { useRepositoryStore } from '@/store/repository-store'
import { useAppStore } from '@/store/app-store'
import { mockSessions } from '@/mocks/sessions'
import { getRepositories } from '@/services/repositoryService'
import { cn } from '@/lib/utils'
import { listen } from '@tauri-apps/api/event'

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

  // Load repositories when app switches to agent666 mode
  useEffect(() => {
    console.log('[LeftSideBar] Current app:', currentApp)
    
    if (currentApp === 'agent666') {
      console.log('[LeftSideBar] Loading repositories for agent666...')
      getRepositories().then(repos => {
        console.log('[LeftSideBar] Loaded repositories:', repos.length)
        setRepositories(repos)

        // Auto-select: prefer working repository, otherwise first repository
        const workingRepo = repos.find(r => r.status === 'working')
        const repoToSelect = workingRepo || repos[0]

        if (repoToSelect) {
          console.log('[LeftSideBar] Auto-selecting repository:', repoToSelect.name)
          selectRepository(repoToSelect.id)
        } else {
          console.log('[LeftSideBar] No repositories to select')
        }
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentApp])

  // Listen for file changes from the backend (file watching)
  useEffect(() => {
    if (currentApp !== 'agent666') return

    console.log('[LeftSideBar] Setting up file watcher listener')
    
    const unlisten = listen('repositories-changed', () => {
      console.log('[LeftSideBar] Repositories file changed, reloading...')
      getRepositories().then(repos => {
        console.log('[LeftSideBar] Reloaded repositories:', repos.length)
        setRepositories(repos)
      })
    })

    return () => {
      unlisten.then(fn => fn())
    }
  }, [currentApp, setRepositories])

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
