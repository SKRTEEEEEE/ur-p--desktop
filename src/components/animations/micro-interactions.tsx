/**
 * Micro-Interactions Components
 *
 * Provides animated numbers, tooltips, and toasts
 * for enhanced user experience.
 */

import { useState, useEffect, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

export interface AnimatedNumberProps {
  value: number
  duration?: number
  decimals?: number
  dataTestId?: string
}

export interface AnimatedTooltipProps {
  content: string
  children: ReactNode
  delay?: number
  dataTestId?: string
}

export interface ToastProps {
  message: string
  type?: 'success' | 'error' | 'info' | 'warning'
  visible?: boolean
  onClose?: () => void
  duration?: number
  dataTestId?: string
}

/**
 * AnimatedNumber - Smoothly increments/decrements to target value
 *
 * @param value - Target number value
 * @param duration - Animation duration in ms (default: 500)
 * @param decimals - Number of decimal places (default: 0)
 * @param dataTestId - Test ID
 */
export const AnimatedNumber = ({
  value,
  duration = 500,
  decimals = 0,
  dataTestId = 'animated-number',
}: AnimatedNumberProps) => {
  const [displayValue, setDisplayValue] = useState(value)

  useEffect(() => {
    const startValue = displayValue
    const difference = value - startValue
    const startTime = Date.now()

    const animate = () => {
      const now = Date.now()
      const progress = Math.min((now - startTime) / duration, 1)

      const currentValue = startValue + difference * progress
      setDisplayValue(currentValue)

      if (progress < 1) {
        requestAnimationFrame(animate)
      }
    }

    requestAnimationFrame(animate)
  }, [value, duration])

  return (
    <span
      data-testid={dataTestId}
      data-value={value}
      className="tabular-nums"
    >
      {displayValue.toFixed(decimals)}
    </span>
  )
}

/**
 * AnimatedTooltip - Tooltip with fade-in delay
 *
 * @param content - Tooltip text
 * @param children - Trigger element
 * @param delay - Hover delay before showing (default: 500ms)
 * @param dataTestId - Test ID
 */
export const AnimatedTooltip = ({
  content,
  children,
  delay = 500,
  dataTestId = 'animated-tooltip',
}: AnimatedTooltipProps) => {
  const [visible, setVisible] = useState(false)
  const [hoverTimer, setHoverTimer] = useState<NodeJS.Timeout | null>(null)

  const handleMouseEnter = () => {
    const timer = setTimeout(() => setVisible(true), delay)
    setHoverTimer(timer)
  }

  const handleMouseLeave = () => {
    if (hoverTimer) clearTimeout(hoverTimer)
    setVisible(false)
  }

  return (
    <div
      className="relative inline-block"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      data-testid={dataTestId}
    >
      {children}
      {visible && (
        <div
          className="absolute bottom-full left-1/2 mb-2 -translate-x-1/2 animate-in fade-in slide-in-from-bottom-2 whitespace-nowrap rounded bg-popover px-2 py-1 text-xs text-popover-foreground shadow-md"
          data-testid="tooltip-content"
          role="tooltip"
        >
          {content}
          <div className="absolute left-1/2 top-full h-0 w-0 -translate-x-1/2 border-4 border-transparent border-t-popover" />
        </div>
      )}
    </div>
  )
}

/**
 * Toast - Notification with smooth entrance/exit
 *
 * @param message - Toast message
 * @param type - Toast type for styling (default: 'info')
 * @param visible - Whether toast is visible (default: true)
 * @param onClose - Close callback
 * @param duration - Auto-close duration in ms (default: 3000, 0 = no auto-close)
 * @param dataTestId - Test ID
 */
export const Toast = ({
  message,
  type = 'info',
  visible = true,
  onClose,
  duration = 3000,
  dataTestId = 'toast',
}: ToastProps) => {
  useEffect(() => {
    if (visible && duration > 0) {
      const timer = setTimeout(() => {
        onClose?.()
      }, duration)

      return () => clearTimeout(timer)
    }
  }, [visible, duration, onClose])

  if (!visible) return null

  const typeColors = {
    success: 'bg-green-500 text-white',
    error: 'bg-red-500 text-white',
    warning: 'bg-yellow-500 text-black',
    info: 'bg-blue-500 text-white',
  }

  return (
    <div
      data-testid={dataTestId}
      data-type={type}
      data-visible={visible}
      className={cn(
        'fixed bottom-4 right-4 animate-in slide-in-from-bottom-5 fade-in rounded-lg px-4 py-3 shadow-lg',
        typeColors[type]
      )}
      role="alert"
    >
      <div className="flex items-center gap-2">
        <span>{message}</span>
        {onClose && (
          <button
            onClick={onClose}
            className="ml-2 hover:opacity-80"
            aria-label="Close"
          >
            ✕
          </button>
        )}
      </div>
    </div>
  )
}

export default {
  AnimatedNumber,
  AnimatedTooltip,
  Toast,
}
