import { useState, useCallback, useMemo, useEffect } from 'react'
import { PredictionPanel } from '@/components/predictions'
import { mockPredictions, mockContext } from '@/mocks/predictions'
import { cn } from '@/lib/utils'
import { useUIStore } from '@/store/ui-store'
import { useSessionStore } from '@/store/session-store'
import type { Prediction } from '@/types/prediction'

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
  const [sessionPredictions, setSessionPredictions] = useState<Record<string, Prediction[]>>({})

  // Get predictions for current session
  const currentPredictions = useMemo(() => {
    if (!selectedSessionId) return []
    // In a real app, this would fetch from the backend
    // For now, use mock data keyed by session to simulate different predictions per session
    return sessionPredictions[selectedSessionId] || mockPredictions
  }, [selectedSessionId, sessionPredictions])

  // Handle feedback
  const handleFeedback = useCallback(
    (predictionId: string, feedback: { isCorrect?: boolean; score?: number }) => {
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

  return (
    <main
      data-testid="main-content"
      role="main"
      className={cn('flex h-full flex-col bg-background', className)}
    >
      <PredictionPanel
        predictions={currentPredictions}
        context={mockContext}
        onFeedback={handleFeedback}
        onSendToAgent={handleSendToAgent}
        onRefresh={handleRefresh}
      />
    </main>
  )
}
