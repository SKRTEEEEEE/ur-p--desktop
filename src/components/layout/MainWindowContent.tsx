import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import { useUIStore } from '@/store/ui-store'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Play,
  Copy,
  TrendingUp,
  TrendingDown,
  Lightbulb,
  Terminal,
  Settings,
  GitBranch,
  FileEdit,
  AlertCircle,
} from 'lucide-react'

type PredictionType = 'command' | 'config' | 'workflow'
type Priority = 'high' | 'medium' | 'low'

interface Prediction {
  id: string
  type: PredictionType
  confidence: number
  command: string
  reasoning: string
}

interface SuggestedAction {
  id: string
  action: string
  priority: Priority
  description: string
}

interface LearningInsight {
  id: string
  pattern: string
  usageCount: number
  trend: 'up' | 'down' | 'stable'
}

interface MainWindowContentProps {
  children?: React.ReactNode
  className?: string
  predictions?: Prediction[]
  isLoading?: boolean
  error?: string
}

// Mock prediction data
const MOCK_PREDICTIONS: Prediction[] = [
  {
    id: '1',
    type: 'command',
    confidence: 95,
    command: 'npm run test -- --coverage',
    reasoning:
      'Based on recent file changes in test files and the pattern of running tests after component modifications, the system predicts you will want to verify test coverage.',
  },
  {
    id: '2',
    type: 'workflow',
    confidence: 87,
    command: 'git add . && git commit -m "feat: layout components"',
    reasoning:
      'Multiple new files detected in components/layout directory. Following your typical workflow of committing after implementing features.',
  },
  {
    id: '3',
    type: 'config',
    confidence: 78,
    command: 'npm install lucide-react',
    reasoning:
      'Detected imports of lucide-react icons in recently modified files. The package may need to be installed if not present.',
  },
]

const MOCK_SUGGESTIONS: SuggestedAction[] = [
  {
    id: '1',
    action: 'npm run check:all',
    priority: 'high',
    description: 'Run all quality checks before committing',
  },
  {
    id: '2',
    action: 'npm run tauri dev',
    priority: 'medium',
    description: 'Test the layout changes in the running application',
  },
  {
    id: '3',
    action: 'git status',
    priority: 'low',
    description: 'Review current working tree status',
  },
]

const MOCK_INSIGHTS: LearningInsight[] = [
  {
    id: '1',
    pattern: 'npm run test after component edits',
    usageCount: 47,
    trend: 'up',
  },
  {
    id: '2',
    pattern: 'git commit with conventional format',
    usageCount: 89,
    trend: 'stable',
  },
  {
    id: '3',
    pattern: 'npm run check:all before git push',
    usageCount: 34,
    trend: 'up',
  },
]

export function MainWindowContent({
  children,
  className,
  predictions = MOCK_PREDICTIONS,
  isLoading = false,
  error,
}: MainWindowContentProps) {
  const { t } = useTranslation()
  const lastQuickPaneEntry = useUIStore(state => state.lastQuickPaneEntry)
  const [expandedPrediction, setExpandedPrediction] = useState<string | null>(
    null
  )

  if (children) {
    return (
      <main
        data-testid="main-content"
        className={cn('flex h-full flex-col bg-background', className)}
      >
        {children}
      </main>
    )
  }

  const getPriorityColor = (priority: Priority) => {
    switch (priority) {
      case 'high':
        return 'border-red-500 bg-red-500/10 text-red-600 dark:text-red-400'
      case 'medium':
        return 'border-yellow-500 bg-yellow-500/10 text-yellow-600 dark:text-yellow-400'
      case 'low':
        return 'border-blue-500 bg-blue-500/10 text-blue-600 dark:text-blue-400'
      default:
        return ''
    }
  }

  const getTypeIcon = (type: PredictionType) => {
    switch (type) {
      case 'command':
        return <Terminal className="h-4 w-4" />
      case 'config':
        return <Settings className="h-4 w-4" />
      case 'workflow':
        return <GitBranch className="h-4 w-4" />
      default:
        return null
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
  }

  return (
    <main
      data-testid="main-content"
      role="main"
      className={cn('flex h-full flex-col bg-background', className)}
    >
      <ScrollArea className="flex-1">
        <div
          data-testid="content-wrapper"
          className="mx-auto max-w-7xl space-y-6 p-6"
        >
          {/* Quick Pane Display */}
          {lastQuickPaneEntry && (
            <div
              data-testid="quick-pane-display"
              className="rounded-lg border bg-accent/50 p-4"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="mb-1 text-sm font-medium text-muted-foreground">
                    {t('layout.predictions.lastEntry')}:
                  </p>
                  <p className="font-mono text-sm">{lastQuickPaneEntry}</p>
                </div>
              </div>
            </div>
          )}

          {/* Welcome / Context */}
          {!lastQuickPaneEntry &&
            predictions.length === 0 &&
            !isLoading &&
            !error && (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <Lightbulb className="mb-4 h-16 w-16 text-muted-foreground" />
                <h1 className="mb-2 text-3xl font-bold">
                  {t('layout.predictions.welcome')}
                </h1>
                <p className="text-muted-foreground">
                  Start working and UR-P will learn your patterns
                </p>
              </div>
            )}

          {/* Session Info */}
          <div
            data-testid="session-info"
            className="flex items-center gap-2 text-sm"
          >
            <Badge variant="outline" className="gap-1">
              <span className="h-2 w-2 animate-pulse rounded-full bg-green-500" />
              {t('layout.predictions.sessionActive')}
            </Badge>
            <span className="text-muted-foreground">•</span>
            <span className="text-muted-foreground">hace 5 min</span>
          </div>

          {/* Context Summary */}
          <Card data-testid="context-summary">
            <CardHeader>
              <CardTitle className="text-lg">
                {t('layout.predictions.contextSummary')}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <FileEdit className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">
                  {t('layout.predictions.project')}
                </span>
                <span className="text-muted-foreground">
                  ur-p/apps/desktop-tauri
                </span>
              </div>
              <div className="flex items-center gap-2">
                <GitBranch className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">
                  {t('layout.predictions.branch')}
                </span>
                <span className="text-muted-foreground">
                  agent666/3-ui-layout-base
                </span>
              </div>
              <div className="flex items-center gap-2">
                <FileEdit className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">
                  {t('layout.predictions.modifiedFiles')}
                </span>
                <span className="text-muted-foreground">8 files</span>
              </div>
            </CardContent>
          </Card>

          {/* Predictions Section */}
          <section aria-labelledby="predictions-heading">
            <h2 id="predictions-heading" className="mb-4 text-2xl font-bold">
              {t('layout.predictions.title')}
            </h2>

            {/* Loading State */}
            {isLoading && (
              <div className="space-y-3">
                {[1, 2, 3].map(i => (
                  <div
                    key={i}
                    data-testid="prediction-skeleton"
                    className="space-y-2"
                  >
                    <Skeleton className="h-24 w-full" />
                  </div>
                ))}
              </div>
            )}

            {/* Error State */}
            {error && (
              <Card className="border-red-500/50 bg-red-500/10">
                <CardContent className="flex items-center justify-between py-6">
                  <div className="flex items-center gap-3">
                    <AlertCircle className="h-5 w-5 text-red-500" />
                    <div>
                      <p className="font-medium text-red-600 dark:text-red-400">
                        {t('layout.predictions.error')}
                      </p>
                      <p className="text-sm text-muted-foreground">{error}</p>
                    </div>
                  </div>
                  <Button variant="outline" size="sm">
                    {t('layout.predictions.retry')}
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Predictions List */}
            {!isLoading && !error && predictions.length === 0 && (
              <p className="text-center text-muted-foreground">
                {t('layout.predictions.empty')}
              </p>
            )}

            <div
              role="region"
              aria-label={t('layout.predictions.title')}
              className="space-y-3"
            >
              {predictions.map(prediction => (
                <Card
                  key={prediction.id}
                  data-testid="prediction-card"
                  aria-expanded={expandedPrediction === prediction.id}
                  className="hover:bg-accent/10 transition-colors cursor-pointer"
                  onClick={() =>
                    setExpandedPrediction(
                      expandedPrediction === prediction.id
                        ? null
                        : prediction.id
                    )
                  }
                >
                  <CardHeader>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3 flex-1">
                        <div className="mt-1">
                          {getTypeIcon(prediction.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge
                              variant="outline"
                              className="text-xs capitalize"
                            >
                              {t(`layout.predictions.type.${prediction.type}`)}
                            </Badge>
                            <Badge
                              data-testid="confidence-score"
                              variant="secondary"
                              className="text-xs"
                              data-tooltip={`${prediction.confidence}% confidence based on historical patterns`}
                            >
                              {t('layout.predictions.confidence', {
                                percent: prediction.confidence,
                              })}
                            </Badge>
                          </div>
                          <code className="block rounded bg-muted px-3 py-2 text-sm font-mono">
                            {prediction.command}
                          </code>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={e => {
                            e.stopPropagation()
                            copyToClipboard(prediction.command)
                          }}
                          aria-label={t('layout.predictions.copy')}
                        >
                          <Copy className="h-3 w-3" />
                        </Button>
                        <Button
                          size="sm"
                          variant="default"
                          onClick={e => e.stopPropagation()}
                          aria-label={t('layout.predictions.execute')}
                        >
                          <Play className="mr-1 h-3 w-3" />
                          {t('layout.predictions.execute')}
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  {expandedPrediction === prediction.id && (
                    <CardContent>
                      <div
                        data-testid="prediction-reasoning"
                        className="text-sm text-muted-foreground"
                      >
                        <p className="font-medium mb-1">Reasoning:</p>
                        <p>{prediction.reasoning}</p>
                      </div>
                    </CardContent>
                  )}
                </Card>
              ))}
            </div>
          </section>

          {/* What would UR-P do Section */}
          <section aria-labelledby="suggestions-heading" className="mt-8">
            <h2 id="suggestions-heading" className="mb-4 text-2xl font-bold">
              {t('layout.predictions.whatWouldUrp')}
            </h2>

            <div className="space-y-2">
              {MOCK_SUGGESTIONS.map(suggestion => (
                <div
                  key={suggestion.id}
                  data-testid="suggested-action"
                  className={cn(
                    'flex items-center justify-between rounded-lg border p-4',
                    getPriorityColor(suggestion.priority)
                  )}
                >
                  <div className="flex-1">
                    <div className="mb-1 flex items-center gap-2">
                      <Badge variant="outline" className="text-xs capitalize">
                        {t(
                          `layout.predictions.priority.${suggestion.priority}`
                        )}
                      </Badge>
                      <code className="text-sm font-mono">
                        {suggestion.action}
                      </code>
                    </div>
                    <p className="text-sm opacity-80">
                      {suggestion.description}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => copyToClipboard(suggestion.action)}
                      aria-label={t('layout.predictions.copy')}
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                    <Button
                      size="sm"
                      aria-label={t('layout.predictions.execute')}
                    >
                      <Play className="mr-1 h-3 w-3" />
                      {t('layout.predictions.execute')}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Learning Insights Section */}
          <section aria-labelledby="insights-heading" className="mt-8">
            <h2 id="insights-heading" className="mb-4 text-2xl font-bold">
              {t('layout.predictions.insights')}
            </h2>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {MOCK_INSIGHTS.map(insight => (
                <Card key={insight.id}>
                  <CardHeader>
                    <CardDescription className="text-xs">
                      Pattern
                    </CardDescription>
                    <CardTitle className="text-sm font-medium">
                      {insight.pattern}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">
                        {t('layout.predictions.usedTimes', {
                          count: insight.usageCount,
                        })}
                      </span>
                      <div data-testid="trend-indicator">
                        {insight.trend === 'up' && (
                          <TrendingUp className="h-4 w-4 text-green-500" />
                        )}
                        {insight.trend === 'down' && (
                          <TrendingDown className="h-4 w-4 text-red-500" />
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>

          {/* Prediction Status */}
          <div
            data-testid="prediction-status"
            role="status"
            aria-live="polite"
            className="sr-only"
          >
            {t('layout.predictions.analyzingActivity')}
          </div>
        </div>
      </ScrollArea>
    </main>
  )
}
