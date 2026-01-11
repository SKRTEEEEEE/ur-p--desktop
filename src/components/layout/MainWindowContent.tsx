import { useCallback, useMemo, useEffect, useState } from 'react'
import { PredictionPanel } from '@/components/predictions'
import { CLIProxyDashboard } from '@/components/cliproxy'
import { Dashboard } from '@/components/dashboard/Dashboard'
import { CategorizedDashboard } from '@/components/dashboard/CategorizedDashboard'
import { mockContext } from '@/mocks/predictions'
import { statsService } from '@/services/statsService'
import { cn } from '@/lib/utils'
import { useUIStore } from '@/store/ui-store'
import { useSessionStore } from '@/store/session-store'
import { useRepositoryStore } from '@/store/repository-store'
import { useAppStore } from '@/store/app-store'
import { useCLIProxyStore } from '@/store/cli-proxy-store'
import type { Prediction } from '@/types/prediction'
import type { AppId } from '@/types/app'
import type { GlobalStats } from '@/types/stats'

interface MainWindowContentProps {
  children?: React.ReactNode
  className?: string
}

/**
 * MainWindowContent - Panel Central
 *
 * Wrapper around PredictionPanel component that integrates with the UI store.
 * Displays predictions for the selected session.
 */
export function MainWindowContent({
  children,
  className,
}: MainWindowContentProps) {
  const lastQuickPaneEntry = useUIStore(state => state.lastQuickPaneEntry)
  const setLastQuickPaneEntry = useUIStore(state => state.setLastQuickPaneEntry)
  const selectedSessionId = useSessionStore(state => state.selectedSessionId)
  const selectedSession = useSessionStore(state => state.getSelectedSession())
  
  // Repository state (for agent666 dashboard)
  const selectedRepoId = useRepositoryStore(state => state.selectedRepoId)
  const repositories = useRepositoryStore(state => state.repositories)
  
  // Get selected repository data
  const selectedRepository = useMemo(() => {
    if (!selectedRepoId || !repositories) return null
    return repositories.find(repo => repo.id === selectedRepoId)
  }, [selectedRepoId, repositories])

  // Current app state (for navigation between ur-p, agent666, cli-proxy-api)
  const currentApp = useAppStore(state => state.currentApp)

  // Stats state for agent666 dashboard
  const [globalStats, setGlobalStats] = useState<GlobalStats | null>(null)

  // Load global stats when agent666 app is active
  useEffect(() => {
    if (currentApp === 'agent666') {
      statsService.getGlobalStats().then(stats => {
        if (stats) {
          setGlobalStats(stats)
        }
        // If loading fails, stats remains null and Dashboard will show empty state
      })
    }
  }, [currentApp])
  const setCurrentAppGlobal = useAppStore(state => state.setCurrentApp)
  
  // CLI Proxy configuration
  const cliProxyUrl = useCLIProxyStore(state => state.url)
  const cliProxyKey = useCLIProxyStore(state => state.key)

  // Handle app change
  const handleAppChange = useCallback(
    (appId: AppId) => {
      console.log('[MainWindowContent] App change requested:', appId)
      setCurrentAppGlobal(appId)
      console.log('[MainWindowContent] Store updated to:', appId)
    },
    [setCurrentAppGlobal]
  )

  // Debug: Log current app state
  useEffect(() => {
    console.log('[MainWindowContent] Current app:', currentApp)
    console.log('[MainWindowContent] Selected session:', selectedSessionId)
  }, [currentApp, selectedSessionId])

  // Get predictions for current session - generate completely different data per session
  const currentPredictions = useMemo(() => {
    if (!selectedSessionId) return []

    // Different content pools for each session
    const contentVariants = [
      // Session 1 - Poetry
      [
        {
          text: 'Roses are red, violets are blue, npm install is broken for you',
          confidence: 92,
          type: 'prompt' as const,
        },
        {
          text: 'En un lugar de la Mancha, de cuyo nombre no quiero acordarme...',
          confidence: 85,
          type: 'sub-prompt' as const,
        },
        {
          text: 'Two roads diverged in a yellow wood, and I took the one with better TypeScript',
          confidence: 78,
          type: 'task-id' as const,
        },
        {
          text: 'Shall I compare thee to a git merge conflict?',
          confidence: 71,
          type: 'prompt' as const,
        },
        {
          text: 'Do not go gentle into that good night, refactor, refactor against the dying of the light',
          confidence: 65,
          type: 'sub-prompt' as const,
        },
      ],
      // Session 2 - Cargo/Shipping
      [
        {
          text: 'CARGO URGENTE: 3 toneladas de código legacy esperando en el puerto',
          confidence: 88,
          type: 'prompt' as const,
        },
        {
          text: 'Manifesto de carga: 142 archivos TypeScript, 89 tests, 23 bugs',
          confidence: 82,
          type: 'task-id' as const,
        },
        {
          text: '🚢 Contenedor #4521 - Estado: En tránsito a producción',
          confidence: 76,
          type: 'sub-prompt' as const,
        },
        {
          text: 'Descargar paquetes npm del almacén logístico',
          confidence: 70,
          type: 'prompt' as const,
        },
        {
          text: 'Documentación aduanera pendiente de revisión',
          confidence: 63,
          type: 'task-id' as const,
        },
      ],
      // Session 3 - Insultos técnicos
      [
        {
          text: 'Me cago en el node_modules que se regenera solo',
          confidence: 95,
          type: 'prompt' as const,
        },
        {
          text: 'La puta madre que parió a quien inventó los merge conflicts',
          confidence: 89,
          type: 'sub-prompt' as const,
        },
        {
          text: 'Hostia puta con el ESLint y sus mil reglas de mierda',
          confidence: 83,
          type: 'task-id' as const,
        },
        {
          text: 'Vete a tomar por culo, callback hell del demonio',
          confidence: 77,
          type: 'prompt' as const,
        },
        {
          text: 'Me cago en TypeScript y sus tipos que no infiere bien',
          confidence: 71,
          type: 'sub-prompt' as const,
        },
      ],
      // Session 4 - Comida
      [
        {
          text: '🍕 npm run pizza --extra-cheese --no-pineapple',
          confidence: 91,
          type: 'prompt' as const,
        },
        {
          text: 'Receta: Mezclar 2 tazas de React con 1 cucharada de Zustand',
          confidence: 84,
          type: 'task-id' as const,
        },
        {
          text: '¿Quieres fries con ese componente?',
          confidence: 79,
          type: 'sub-prompt' as const,
        },
        {
          text: 'Hornear el build a 180°C durante 3 minutos',
          confidence: 73,
          type: 'prompt' as const,
        },
        {
          text: 'Menú del día: Sopa de bits con ensalada de commits',
          confidence: 67,
          type: 'task-id' as const,
        },
      ],
      // Session 5 - Animales
      [
        {
          text: '🦁 El león no hace code review, delega en las hienas',
          confidence: 90,
          type: 'prompt' as const,
        },
        {
          text: 'Los pingüinos migran hacia servidores más fríos',
          confidence: 86,
          type: 'sub-prompt' as const,
        },
        {
          text: 'Tarea #42: Domesticar al pulpo de Git que tiene 8 branches',
          confidence: 80,
          type: 'task-id' as const,
        },
        {
          text: 'El camaleón cambia de stack cada 3 meses',
          confidence: 74,
          type: 'prompt' as const,
        },
        {
          text: '🐛 Debug the bug before it debugs you',
          confidence: 68,
          type: 'sub-prompt' as const,
        },
      ],
      // Session 6 - Filosofía existencial
      [
        {
          text: '¿Existe el código si nadie lo ejecuta?',
          confidence: 93,
          type: 'prompt' as const,
        },
        {
          text: 'El ser y la nada del async/await',
          confidence: 87,
          type: 'task-id' as const,
        },
        {
          text: 'Cogito ergo debug: pienso, luego debuggeo',
          confidence: 81,
          type: 'sub-prompt' as const,
        },
        {
          text: 'La esencia precede a la implementación',
          confidence: 75,
          type: 'prompt' as const,
        },
        {
          text: '¿Cuál es el sentido de la vida? 42... tests pasando',
          confidence: 69,
          type: 'task-id' as const,
        },
      ],
      // Session 7 - Ciencia ficción
      [
        {
          text: 'En el año 2077, los humanos serán reemplazados por IA... oh wait',
          confidence: 94,
          type: 'prompt' as const,
        },
        {
          text: 'Teletransportar código a producción mediante quantum deploy',
          confidence: 88,
          type: 'task-id' as const,
        },
        {
          text: '🚀 Elon Musk: "Vamos a poner un servidor en Marte"',
          confidence: 82,
          type: 'sub-prompt' as const,
        },
        {
          text: 'Matrix: ¿Estamos viviendo en un Docker container?',
          confidence: 76,
          type: 'prompt' as const,
        },
        {
          text: 'Blade Runner: ¿Sueñan los androides con npm packages?',
          confidence: 70,
          type: 'sub-prompt' as const,
        },
      ],
    ]

    // Extract session number from ID (e.g., "session-1" -> 1)
    const sessionMatch = selectedSessionId.match(/session-(\d+)/)
    const sessionNum = sessionMatch ? parseInt(sessionMatch[1] || '1') : 1
    const variantIndex = (sessionNum - 1) % contentVariants.length

    const selectedContent = contentVariants[variantIndex]
    if (!selectedContent) return []

    const sessionPredictions: Prediction[] = selectedContent.map(
      (item, index) => ({
        id: `${selectedSessionId}-pred-${index + 1}`,
        type: item.type,
        text: item.text,
        confidence: item.confidence,
        createdAt: new Date(),
      })
    )

    return sessionPredictions
  }, [selectedSessionId])

  // Handle feedback
  const handleFeedback = useCallback(
    (
      predictionId: string,
      feedback: { isCorrect?: boolean; score?: number }
    ) => {
      if (!selectedSessionId) return
      console.log(`Feedback for prediction ${predictionId}:`, feedback)
      // TODO: Store feedback in backend/store
    },
    [selectedSessionId]
  )

  // Handle send to agent
  const handleSendToAgent = useCallback((predictionId: string) => {
    console.log('Send to agent:', predictionId)
    // TODO: Implement send to AgentCLI
  }, [])

  // Handle refresh
  const handleRefresh = useCallback(() => {
    if (selectedSessionId) {
      console.log('Refresh predictions for session:', selectedSessionId)
      // TODO: Fetch from backend
    }
  }, [selectedSessionId])

  // Clear quick pane entry after showing it for 5 seconds
  useEffect(() => {
    if (lastQuickPaneEntry) {
      const timer = setTimeout(() => {
        setLastQuickPaneEntry('')
      }, 5000)
      return () => clearTimeout(timer)
    }
  }, [lastQuickPaneEntry, setLastQuickPaneEntry])

  if (children) {
    return (
      <main
        data-testid="main-content"
        role="main"
        className={cn('flex h-full flex-col bg-background', className)}
      >
        {children}
      </main>
    )
  }

  // Show CLIProxyAPI dashboard when that app is selected
  if (currentApp === 'cli-proxy-api') {
    return (
      <main
        data-testid="main-content"
        role="main"
        className={cn(
          'flex h-full flex-col overflow-auto bg-background',
          className
        )}
      >
        <CLIProxyDashboard
          url="http://100.105.212.98:8317"
          secret=""
          pollingInterval={5000}
        />
      </main>
    )
  }

  // Show quick pane entry if exists
  if (lastQuickPaneEntry) {
    return (
      <main
        data-testid="main-content"
        role="main"
        className={cn('flex h-full flex-col bg-background', className)}
      >
        <div className="flex flex-1 flex-col items-center justify-center">
          <div className="rounded-lg border bg-accent/50 p-8 text-center">
            <h1 className="mb-2 text-2xl font-bold text-foreground">
              Last Quick Pane Entry
            </h1>
            <p className="font-mono text-lg">{lastQuickPaneEntry}</p>
          </div>
        </div>
      </main>
    )
  }

  // Show empty state if no session selected
  if (!selectedSessionId) {
    return (
      <main
        data-testid="main-content"
        role="main"
        className={cn('flex h-full flex-col bg-background', className)}
      >
        <div className="flex flex-1 flex-col items-center justify-center">
          <div className="rounded-lg border bg-accent/50 p-8 text-center">
            <h1 className="mb-2 text-2xl font-bold text-foreground">
              Select a Session
            </h1>
            <p className="text-muted-foreground">
              Choose a session from the left panel to view predictions
            </p>
          </div>
        </div>
      </main>
    )
  }

  // Create session-specific context
  const sessionContext = selectedSession
    ? {
        ...mockContext,
        project: selectedSession.title,
        lastMessage: `Sesión: ${selectedSession.title}`,
      }
    : mockContext

  return (
    <main
      data-testid="main-content"
      role="main"
      className={cn(
        'flex h-full flex-col overflow-auto bg-background',
        className
      )}
    >
      {currentApp !== 'agent666' && (
        <div className="shrink-0 border-b bg-blue-900/10 p-3 text-sm font-semibold text-blue-100">
          Sesión: {selectedSession?.title || 'Sin seleccionar'}
        </div>
      )}
      <div className="min-h-0 flex-1 overflow-auto">
        {(() => {
          console.log('[MainWindowContent] Rendering, currentApp =', currentApp)

          // Render dashboard for agent666
          if (currentApp === 'agent666') {
            console.log('[MainWindowContent] Rendering CategorizedDashboard for agent666')
            // Show loading state if stats not loaded yet
            if (!globalStats) {
              return (
                <div className="flex flex-1 items-center justify-center">
                  <div className="text-center">
                    <div className="mb-4 text-2xl">Loading Agent666 Statistics...</div>
                    <div className="text-muted-foreground">
                      Fetching real data from ~/.agent666/tasks/
                    </div>
                  </div>
                </div>
              )
            }
            return (
              <CategorizedDashboard 
                stats={globalStats} 
                selectedProject={selectedRepository?.name}
              />
            )
          }

          // Render custom content for CLI Proxy API with navigation header
          if (currentApp === 'cli-proxy-api') {
            console.log('[MainWindowContent] Rendering CLIProxyDashboard with URL:', cliProxyUrl, 'Key:', cliProxyKey ? '***' : 'empty')
            return (
              <CLIProxyDashboard
                proxyUrl={cliProxyUrl}
                secret={cliProxyKey}
                pollingInterval={5000}
              />
            )
          } else {
            // Render PredictionPanel for ur-p and other apps
            console.log('[MainWindowContent] Rendering PredictionPanel')
            return (
              <PredictionPanel
                predictions={currentPredictions}
                context={sessionContext}
                onFeedback={handleFeedback}
                onSendToAgent={handleSendToAgent}
                onRefresh={handleRefresh}
                currentApp={currentApp}
                onAppChange={handleAppChange}
              />
            )
          }
        })()}
      </div>
    </main>
  )
}
