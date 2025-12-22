import type { SystemStats } from '@/types/system-status'
import { ExternalLink } from 'lucide-react'

interface StatusBarProps {
  stats: SystemStats
  version: string
  docsUrl?: string
}

export function StatusBar({ stats, version, docsUrl = '#/docs' }: StatusBarProps) {
  const formatSessionsLabel = (count: number) => {
    return `${count} sesiones observadas`
  }

  const formatPredictionsLabel = (count: number) => {
    return `${count} predicciones hoy`
  }

  const formatAccuracyLabel = (percent: number) => {
    return `${percent}% precisión`
  }

  return (
    <footer
      data-testid="status-bar"
      role="contentinfo"
      className="flex h-8 flex-wrap items-center border-t bg-background px-4 py-1 md:px-6"
    >
      {/* Left Section: Statistics */}
      <div data-testid="status-bar-left" className="flex gap-4 text-sm text-muted-foreground md:flex">
        <span>{formatSessionsLabel(stats.sessionsObserved)}</span>
        <span aria-hidden="true">•</span>
        <span>{formatPredictionsLabel(stats.predictionsToday)}</span>
        <span aria-hidden="true">•</span>
        <span>{formatAccuracyLabel(stats.accuracyPercent)}</span>
      </div>

      {/* Right Section: Version + Docs Link */}
      <div data-testid="status-bar-right" className="ml-auto flex items-center gap-2">
        <span className="text-xs text-muted-foreground">
          v{version}
        </span>
        <a
          href={docsUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Ayuda"
          className="flex items-center gap-1 text-xs text-muted-foreground underline hover:text-foreground"
        >
          Ayuda
          <ExternalLink data-testid="help-icon" className="h-3 w-3" />
        </a>
      </div>
    </footer>
  )
}
