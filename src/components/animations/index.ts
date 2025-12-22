/**
 * Animation Components and Utilities
 *
 * Centralized exports for all animation-related components and utilities.
 */

// Entrance animations
export {
  PanelWithEntranceAnimation,
  type PanelWithEntranceAnimationProps,
} from './entrance-animations'

// Interaction animations
export {
  InteractiveCardComponent,
  type InteractiveComponentProps,
} from './interaction-animations'

// Status indicators
export {
  PulsingIndicator,
  LoadingSpinner,
  ProgressBar,
  type PulsingIndicatorProps,
  type LoadingSpinnerProps,
  type ProgressBarProps,
} from './status-indicators'

// Micro-interactions
export {
  AnimatedNumber,
  AnimatedTooltip,
  Toast,
  type AnimatedNumberProps,
  type AnimatedTooltipProps,
  type ToastProps,
} from './micro-interactions'

// Layout integration
export {
  AnimatedPanelLayout,
  type AnimatedPanelLayoutProps,
} from './animation-integration'

// Utilities
export {
  prefersReducedMotion,
  getAnimationDuration,
  shouldUseGPUAcceleration,
  createStaggeredDelays,
  easing,
  animationPresets,
  isPerformanceAcceptable,
} from './animation-utils'
