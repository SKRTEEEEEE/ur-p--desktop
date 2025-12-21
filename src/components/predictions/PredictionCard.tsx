/**
 * PredictionCard component
 *
 * Displays a single UR-P prediction with confidence bar, feedback buttons,
 * and send-to-agent functionality.
 */

import { memo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
  ThumbsUp,
  ThumbsDown,
  Send,
  ChevronDown,
  ChevronUp,
} from 'lucide-react'
import type { Prediction } from '@/types/prediction'
import {
  formatConfidence,
  getPredictionTypeColor,
  getPredictionTypeLabel,
  getPredictionTypeBg,
  getConfidenceColor,
  shouldCollapsePrediction,
} from '@/types/prediction'

interface PredictionCardProps {
  prediction: Prediction
  isTop?: boolean // Is this the top/featured prediction
  onFeedback?: (
    predictionId: string,
    feedback: { isCorrect?: boolean; score?: number }
  ) => void
  onSendToAgent?: (predictionId: string) => void
  className?: string
}

/**
 * PredictionCard component (memoized for performance)
 */
export const PredictionCard = memo(function PredictionCard({
  prediction,
  isTop = false,
  onFeedback,
  onSendToAgent,
  className,
}: PredictionCardProps) {
  const [isExpanded, setIsExpanded] = useState(
    !shouldCollapsePrediction(prediction.confidence)
  )
  const [showScoreUI, setShowScoreUI] = useState(false)
  const [scoreValue, setScoreValue] = useState(50)
  const [feedbackGiven, setFeedbackGiven] = useState(
    prediction.feedback !== undefined
  )
  const [feedbackType, setFeedbackType] = useState<'up' | 'down' | null>(null)

  const shouldCollapse = shouldCollapsePrediction(prediction.confidence)
  const borderColor = getPredictionTypeColor(prediction.type)
  const bgColor = getPredictionTypeBg(prediction.type)
  const confidenceColor = getConfidenceColor(prediction.confidence)
  const typeLabel = getPredictionTypeLabel(prediction.type)

  const handleThumbsUp = () => {
    setFeedbackType('up')
    // Suggest high score (70-90) for thumbs up
    const suggestedScore = Math.floor(70 + Math.random() * 20)
    setScoreValue(suggestedScore)
    // Call callback immediately with suggested score
    onFeedback?.(prediction.id, { isCorrect: true, score: suggestedScore })
    setFeedbackGiven(true)
    setShowScoreUI(true)
  }

  const handleThumbsDown = () => {
    setFeedbackType('down')
    // Suggest low score (10-30) for thumbs down
    const suggestedScore = Math.floor(10 + Math.random() * 20)
    setScoreValue(suggestedScore)
    // Call callback immediately with suggested score
    onFeedback?.(prediction.id, { isCorrect: false, score: suggestedScore })
    setFeedbackGiven(true)
    setShowScoreUI(true)
  }

  const handleScoreBarClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - rect.left
    const percentage = Math.round((x / rect.width) * 100)
    const clampedScore = Math.max(0, Math.min(100, percentage))
    setScoreValue(clampedScore)
  }

  const handleConfirmFeedback = () => {
    const isCorrect = feedbackType === 'up'
    onFeedback?.(prediction.id, { isCorrect, score: scoreValue })
    setFeedbackGiven(true)
    setShowScoreUI(false)
  }

  const handleCancelFeedback = () => {
    setShowScoreUI(false)
    setFeedbackType(null)
  }

  const handleSendToAgent = () => {
    onSendToAgent?.(prediction.id)
  }

  return (
    <div
      data-testid="prediction-card"
      data-prediction-id={prediction.id}
      data-prediction-type={prediction.type}
      data-is-top={isTop}
      data-is-collapsed={shouldCollapse && !isExpanded}
      className={cn(
        'group relative overflow-hidden rounded-lg border-2 bg-card transition-all',
        borderColor,
        bgColor,
        isTop && 'ring-2 ring-primary ring-offset-2',
        shouldCollapse && !isExpanded && 'opacity-60',
        'hover:shadow-md',
        'animate-in fade-in slide-in-from-bottom-2 duration-300',
        className
      )}
    >
      {/* Type Badge */}
      <div className="absolute right-2 top-2">
        <Badge
          variant="outline"
          className={cn('text-xs', borderColor)}
          data-testid="type-badge"
        >
          {typeLabel}
        </Badge>
      </div>

      {/* Main Content */}
      <div className="p-4">
        {/* Prediction Text */}
        <div className="mb-3 pr-24">
          <p
            className="text-sm font-medium leading-relaxed"
            data-testid="prediction-text"
          >
            {prediction.text}
          </p>
        </div>

        {/* Confidence Bar */}
        <div className="mb-3" data-testid="confidence-container">
          <div className="mb-1 flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Confianza</span>
            <span className="font-medium" data-testid="confidence-percentage">
              {formatConfidence(prediction.confidence)}
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-muted">
            <div
              className={cn(
                'h-full transition-all duration-500 ease-out',
                confidenceColor
              )}
              style={{ width: `${prediction.confidence}%` }}
              data-testid="confidence-bar"
              aria-label={`Confidence: ${prediction.confidence}%`}
            />
          </div>
        </div>

        {/* Reasoning (if exists and expanded) */}
        {prediction.reasoning && isExpanded && (
          <div
            className="mb-3 rounded-md bg-muted/50 p-2 text-xs text-muted-foreground"
            data-testid="prediction-reasoning"
          >
            <span className="font-medium">Razonamiento: </span>
            {prediction.reasoning}
          </div>
        )}

        {/* Feedback Buttons */}
        {isExpanded && !showScoreUI && (
          <div
            className="flex items-center gap-2"
            data-testid="feedback-buttons"
          >
            {/* Thumbs buttons */}
            <div className="flex gap-1">
              <Button
                size="sm"
                variant={
                  prediction.feedback?.isCorrect === true
                    ? 'default'
                    : 'outline'
                }
                onClick={handleThumbsUp}
                disabled={feedbackGiven}
                aria-label="👍"
                data-testid="thumbs-up-button"
                className={cn(
                  'h-8 w-8 p-0',
                  prediction.feedback?.isCorrect === true && 'opacity-100'
                )}
              >
                <ThumbsUp className="h-3.5 w-3.5" />
              </Button>
              <Button
                size="sm"
                variant={
                  prediction.feedback?.isCorrect === false
                    ? 'default'
                    : 'outline'
                }
                onClick={handleThumbsDown}
                disabled={feedbackGiven}
                aria-label="👎"
                data-testid="thumbs-down-button"
                className={cn(
                  'h-8 w-8 p-0',
                  prediction.feedback?.isCorrect === false && 'opacity-100'
                )}
              >
                <ThumbsDown className="h-3.5 w-3.5" />
              </Button>
            </div>

            {/* Score display */}
            {prediction.feedback?.score !== undefined && (
              <span
                className="text-xs text-muted-foreground"
                data-testid="score-display"
              >
                Puntuación: {prediction.feedback.score}
              </span>
            )}

            {/* Send to Agent button (future feature) */}
            <div className="ml-auto">
              <Button
                size="sm"
                variant="ghost"
                onClick={handleSendToAgent}
                disabled // Future feature
                aria-label="Send to Agent CLI"
                data-testid="send-to-agent-button"
                className="h-8 w-8 p-0"
                title="Próximamente: Enviar al AgentCLI"
              >
                <Send className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        )}

        {/* Score Selection UI */}
        {isExpanded && showScoreUI && (
          <div className="space-y-3" data-testid="score-selection-ui">
            <div className="text-sm text-muted-foreground">
              {feedbackType === 'up'
                ? 'Feedback positivo - Ajusta la puntuación:'
                : 'Feedback negativo - Ajusta la puntuación:'}
            </div>

            {/* Score Bar - Click to select */}
            <div
              className="relative h-10 cursor-pointer rounded-lg border-2 border-muted bg-gradient-to-r from-red-500 via-yellow-500 to-green-500"
              onClick={handleScoreBarClick}
              data-testid="score-bar"
              role="slider"
              aria-label="Score selection bar"
              aria-valuenow={scoreValue}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              {/* Score indicator */}
              <div
                className="absolute top-0 h-full w-1 bg-white shadow-lg transition-all"
                style={{ left: `${scoreValue}%` }}
                data-testid="score-indicator"
              />
            </div>

            {/* Current score display */}
            <div
              className="text-center text-2xl font-bold"
              data-testid="score-value"
            >
              {scoreValue}
            </div>

            {/* Confirm/Cancel buttons */}
            <div
              className="flex items-center gap-2"
              data-testid="score-actions"
            >
              <Button
                size="sm"
                variant="outline"
                onClick={handleCancelFeedback}
                className="flex-1"
                data-testid="cancel-button"
              >
                Cancelar
              </Button>
              <Button
                size="sm"
                onClick={handleConfirmFeedback}
                className="flex-1"
                data-testid="confirm-button"
              >
                Confirmar Feedback
              </Button>
            </div>
          </div>
        )}

        {/* Collapse toggle for low confidence */}
        {shouldCollapse && (
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setIsExpanded(!isExpanded)}
            className="mt-2 w-full"
            data-testid="collapse-toggle"
            aria-label={
              isExpanded ? 'Collapse prediction' : 'Expand prediction'
            }
          >
            {isExpanded ? (
              <>
                <ChevronUp className="mr-1 h-3 w-3" />
                Colapsar
              </>
            ) : (
              <>
                <ChevronDown className="mr-1 h-3 w-3" />
                Mostrar predicción (baja confianza)
              </>
            )}
          </Button>
        )}
      </div>

      {/* Top prediction indicator */}
      {isTop && (
        <div
          className="absolute left-0 top-0 h-full w-1 bg-primary"
          data-testid="top-indicator"
          aria-label="Top prediction"
        />
      )}
    </div>
  )
})
