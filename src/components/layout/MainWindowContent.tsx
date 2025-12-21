import { PredictionPanel } from '@/components/predictions'
import { mockPredictions, mockContext } from '@/mocks/predictions'
import { cn } from '@/lib/utils'
import { useUIStore } from '@/store/ui-store'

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

  // Handle feedback (TODO: integrate with store/backend)
  const handleFeedback = (
    predictionId: string,
    feedback: { isCorrect?: boolean; score?: number }
  ) => {
    console.log('Feedback for prediction:', predictionId, feedback)
    // TODO: Store feedback in prediction store or send to backend
  }

  // Handle send to agent (future feature)
  const handleSendToAgent = (predictionId: string) => {
    console.log('Send to agent:', predictionId)
    // TODO: Implement send to AgentCLI
  }

  // Handle refresh
  const handleRefresh = () => {
    console.log('Refresh predictions')
    // TODO: Reload predictions from backend
  }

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

  return (
    <main
      data-testid="main-content"
      role="main"
      className={cn('flex h-full flex-col bg-background', className)}
    >
      <PredictionPanel
        predictions={mockPredictions}
        context={mockContext}
        onFeedback={handleFeedback}
        onSendToAgent={handleSendToAgent}
        onRefresh={handleRefresh}
      />
    </main>
  )
}
