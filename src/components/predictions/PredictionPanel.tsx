/**
 * PredictionPanel component
 *
 * Main panel displaying "What would UR-P do now?" predictions
 * with current context and sorted prediction cards.
 */

import { useState, useCallback, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { AlertCircle, Lightbulb, RefreshCw } from 'lucide-react'
import { PredictionCard } from './PredictionCard'
import type { Prediction, PredictionContext } from '@/types/prediction'
import type { AppId, AppStatus } from '@/types/app'
import { APPS } from '@/types/app'
import { sidecarPing } from '@/lib/sidecar/sidecar-client'

interface PredictionPanelProps {
  predictions?: Prediction[]
  context?: PredictionContext
  isLoading?: boolean
  error?: string
  onRefresh?: () => void
  onFeedback?: (
    predictionId: string,
    feedback: { isCorrect?: boolean; score?: number }
  ) => void
  onSendToAgent?: (predictionId: string) => void
  className?: string
  children?: React.ReactNode
  currentApp?: AppId
  onAppChange?: (appId: AppId) => void
}

/**
 * PredictionPanel component
 */
export function PredictionPanel({
  predictions = [],
  context,
  isLoading = false,
  error,
  onRefresh,
  onFeedback,
  onSendToAgent,
  className,
  children,
  currentApp = 'ur-p',
  onAppChange,
}: PredictionPanelProps) {
  const [showLowConfidence, setShowLowConfidence] = useState(false)
  const [sidecarConnected, setSidecarConnected] = useState<boolean | null>(null)
  const [lastSidecarMessage, setLastSidecarMessage] = useState<string>('')

  // Test sidecar connection periodically and update last message
  useEffect(() => {
    const testSidecarConnection = async () => {
      try {
        const response = await sidecarPing()
        setSidecarConnected(true)
        const truncatedResponse = response.length > 10 ? response.substring(0, 10) : response;
        setLastSidecarMessage(`last -> ${truncatedResponse}`)
      } catch (error) {
        setSidecarConnected(false)
        setLastSidecarMessage('last -> error')
      }
    }

    // Test immediately
    testSidecarConnection()

    // Then test every 5 seconds
    const interval = setInterval(testSidecarConnection, 5000)

    return () => clearInterval(interval)
  }, [])

  // Mock app statuses (will be replaced with real data from store)
  const getAppStatus = (appId: AppId): AppStatus => {
    if (appId === currentApp) return 'current'
    if (appId === 'ur-p') return 'enabled'
    if (appId === 'agent666') return 'available' // Available but not running
    if (appId === 'cli-proxy-api') return 'available' // Available
    return 'disabled'
  }

  const getAppBorderColor = (status: AppStatus): string => {
    switch (status) {
      case 'current':
        return 'border-gray-400' // 🩶 Actual
      case 'available':
        return 'border-yellow-500' // 🟡 Disponible pero apagado
      case 'enabled':
        return 'border-green-500' // 🟢 Encendido
      case 'disabled':
        return 'border-red-500' // 🔴 No disponible
    }
  }

  // Sort predictions by confidence (highest first)
  const sortedPredictions = [...predictions].sort(
    (a, b) => b.confidence - a.confidence
  )

  // Split into high and low confidence
  const highConfidencePredictions = sortedPredictions.filter(
    p => p.confidence >= 30
  )
  const lowConfidencePredictions = sortedPredictions.filter(
    p => p.confidence < 30
  )

  const handleRefresh = useCallback(() => {
    onRefresh?.()
  }, [onRefresh])

  // Custom children render
  if (children) {
    return (
      <div
        data-testid="prediction-panel"
        className={cn('flex h-full flex-col', className)}
      >
        {children}
      </div>
    )
  }

  return (
    <div
      data-testid="prediction-panel"
      className={cn(
        'flex h-full flex-col overflow-hidden bg-background',
        className
      )}
    >
      {/* Header */}
      <div className="shrink-0 border-b p-4" data-testid="panel-header">
        <div className="mb-2 flex items-center justify-between">
          <h2 className={cn(
            'text-2xl font-bold',
            currentApp === 'ur-p' && sidecarConnected === true ? 'text-green-600 dark:text-green-400' :
            currentApp === 'ur-p' && sidecarConnected === false ? 'text-red-600 dark:text-red-400' :
            'text-foreground'
          )}>
            {currentApp === 'agent666'
              ? 'Dashboard'
              : currentApp === 'cli-proxy-api'
                ? 'Token Usage'
                : 'Predictions'}
          </h2>
          {onRefresh && currentApp === 'ur-p' && (
            <Button
              size="sm"
              variant="outline"
              onClick={handleRefresh}
              disabled={isLoading}
              aria-label="Refresh predictions"
              data-testid="refresh-button"
            >
              <RefreshCw
                className={cn('h-4 w-4', isLoading && 'animate-spin')}
              />
            </Button>
          )}
        </div>

        {/* Current Context */}
        {context && (
          <div
            className="space-y-1 text-sm text-muted-foreground"
            data-testid="current-context"
          >
            <div className="flex items-center gap-2">
              <span className="font-medium">Proyecto:</span>
              <span>{context.project}</span>
            </div>
            {context.branch && (
              <div className="flex items-center gap-2">
                <span className="font-medium">Branch:</span>
                <span className="font-mono text-xs">{context.branch}</span>
              </div>
            )}
            {context.lastMessage && (
              <div className="flex items-center gap-2">
                <span className="font-medium">Último mensaje:</span>
                <span className="truncate">{context.lastMessage}</span>
              </div>
            )}
            {context.modifiedFiles !== undefined && (
              <div className="flex items-center gap-2">
                <span className="font-medium">Archivos modificados:</span>
                <span>{context.modifiedFiles}</span>
              </div>
            )}
            {/* Sidecar Status */}
            <div className="flex items-center gap-2 pt-2">
              <span className="font-medium">Sidecar:</span>
              <span className={cn(
                'font-medium',
                sidecarConnected === true ? 'text-green-600 dark:text-green-400' : 
                sidecarConnected === false ? 'text-red-600 dark:text-red-400' : 
                'text-yellow-600 dark:text-yellow-400'
              )}>
                {sidecarConnected === true ? 'Conectado' : 
                 sidecarConnected === false ? 'Desconectado' : 
                 'Verificando...'}
              </span>
              <span className="text-xs bg-muted px-2 py-0.5 rounded ml-2">
                {lastSidecarMessage || 'last -> ...'}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="min-h-0 flex-1">
        <ScrollArea className="h-full" data-testid="predictions-scroll">
          <div className="p-4 space-y-3">
            {/* Agent666 Content */}
            {currentApp === 'agent666' && (
              <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
                <h1 className="text-4xl font-bold mb-4">¡Hola Mundo!</h1>
                <p className="text-muted-foreground">
                  Bienvenido a Agent666 - Contenido próximamente
                </p>
              </div>
            )}

            {/* CLI Proxy API Content */}
            {currentApp === 'cli-proxy-api' && (
              <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
                <h1 className="text-4xl font-bold mb-4">CLI Proxy API</h1>
                <p className="text-muted-foreground">
                  Interfaz de proxy CLI - En desarrollo
                </p>
              </div>
            )}

            {/* UR-P Predictions Content (original) */}
            {currentApp === 'ur-p' && (
              <>
                {/* Loading State */}
                {isLoading && (
                  <div className="space-y-3" data-testid="loading-skeletons">
                    {[1, 2, 3].map(i => (
                      <div key={i} className="space-y-2">
                        <Skeleton className="h-32 w-full" />
                      </div>
                    ))}
                  </div>
                )}

                {/* Error State */}
                {error && !isLoading && (
                  <div
                    className="flex flex-col items-center justify-center gap-4 rounded-lg border border-red-500/50 bg-red-500/10 p-8 text-center"
                    data-testid="error-state"
                  >
                    <AlertCircle className="h-12 w-12 text-red-500" />
                    <div>
                      <p className="mb-1 font-medium text-red-600 dark:text-red-400">
                        Error al cargar predicciones
                      </p>
                      <p className="text-sm text-muted-foreground">{error}</p>
                    </div>
                    {onRefresh && (
                      <Button variant="outline" onClick={handleRefresh}>
                        Reintentar
                      </Button>
                    )}
                  </div>
                )}

                {/* Empty State */}
                {!isLoading && !error && predictions.length === 0 && (
                  <div
                    className="flex flex-col items-center justify-center gap-4 p-12 text-center"
                    data-testid="empty-state"
                  >
                    <Lightbulb className="h-16 w-16 text-muted-foreground" />
                    <div>
                      <p className="mb-1 text-lg font-medium">
                        No hay predicciones disponibles
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Selecciona una sesión o espera a que UR-P analice el
                        contexto
                      </p>
                    </div>
                  </div>
                )}

                {/* High Confidence Predictions */}
                {!isLoading &&
                  !error &&
                  highConfidencePredictions.length > 0 && (
                    <div
                      className="space-y-3"
                      data-testid="high-confidence-predictions"
                    >
                      {highConfidencePredictions.map((prediction, index) => (
                        <div
                          key={prediction.id}
                          style={{
                            animationDelay: `${index * 100}ms`,
                          }}
                        >
                          <PredictionCard
                            prediction={prediction}
                            isTop={index === 0}
                            onFeedback={onFeedback}
                            onSendToAgent={onSendToAgent}
                          />
                        </div>
                      ))}
                    </div>
                  )}

                {/* Low Confidence Predictions (Collapsible) */}
                {!isLoading &&
                  !error &&
                  lowConfidencePredictions.length > 0 && (
                    <div className="mt-6" data-testid="low-confidence-section">
                      <Button
                        variant="ghost"
                        onClick={() => setShowLowConfidence(!showLowConfidence)}
                        className="mb-3 w-full"
                        data-testid="toggle-low-confidence"
                      >
                        {showLowConfidence ? 'Ocultar' : 'Mostrar'} predicciones
                        de baja confianza ({lowConfidencePredictions.length})
                      </Button>

                      {showLowConfidence && (
                        <div className="space-y-3">
                          {lowConfidencePredictions.map(prediction => (
                            <PredictionCard
                              key={prediction.id}
                              prediction={prediction}
                              onFeedback={onFeedback}
                              onSendToAgent={onSendToAgent}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  )}
              </>
            )}
          </div>
        </ScrollArea>
      </div>
    </div>
  )
}
