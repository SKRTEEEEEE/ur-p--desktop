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
  const [showScoreInput, setShowScoreInput] = useState(false)
  const [scoreValue, setScoreValue] = useState('')
  const [feedbackGiven, setFeedbackGiven] = useState(
    prediction.feedback !== undefined
  )

  const shouldCollapse = shouldCollapsePrediction(prediction.confidence)
  const borderColor = getPredictionTypeColor(prediction.type)
  const bgColor = getPredictionTypeBg(prediction.type)
  const confidenceColor = getConfidenceColor(prediction.confidence)
  const typeLabel = getPredictionTypeLabel(prediction.type)

  const handleThumbsUp = () => {
    onFeedback?.(prediction.id, { isCorrect: true })
    setFeedbackGiven(true)
  }

  const handleThumbsDown = () => {
    onFeedback?.(prediction.id, { isCorrect: false })
    setFeedbackGiven(true)
  }

  const handleScoreSubmit = () => {
    const score = parseInt(scoreValue, 10)
    if (!isNaN(score) && score >= 0 && score <= 100) {
      onFeedback?.(prediction.id, { score })
      setFeedbackGiven(true)
      setShowScoreInput(false)
      setScoreValue('')
    }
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
        {isExpanded && (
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
                aria-label="Correct prediction"
                data-testid="thumbs-up-button"
                className="h-8 w-8 p-0"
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
                aria-label="Incorrect prediction"
                data-testid="thumbs-down-button"
                className="h-8 w-8 p-0"
              >
                <ThumbsDown className="h-3.5 w-3.5" />
              </Button>
            </div>

            {/* Score input toggle */}
            {!showScoreInput && !feedbackGiven && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowScoreInput(true)}
                data-testid="show-score-button"
                className="text-xs"
              >
                0-100
              </Button>
            )}

            {/* Score input */}
            {showScoreInput && (
              <div
                className="flex items-center gap-1"
                data-testid="score-input-container"
              >
                <Input
                  type="number"
                  min="0"
                  max="100"
                  value={scoreValue}
                  onChange={e => setScoreValue(e.target.value)}
                  placeholder="0-100"
                  className="h-8 w-20 text-xs"
                  data-testid="score-input"
                  aria-label="Prediction score 0-100"
                />
                <Button
                  size="sm"
                  onClick={handleScoreSubmit}
                  disabled={!scoreValue}
                  data-testid="score-submit-button"
                  className="h-8"
                >
                  ✓
                </Button>
              </div>
            )}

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
