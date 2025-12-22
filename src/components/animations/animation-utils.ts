/**
 * Animation Utilities
 *
 * Utility functions and helpers for animations,
 * including performance monitoring and accessibility features.
 */

/**
 * Detect if user prefers reduced motion
 *
 * @returns true if user has enabled reduced motion in system settings
 */
export const prefersReducedMotion = (): boolean => {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * Get animation duration based on user preferences
 *
 * Returns 0 if user prefers reduced motion, otherwise returns the base duration.
 *
 * @param baseDuration - Base animation duration in milliseconds
 * @returns Adjusted duration (0 if reduced motion preferred)
 */
export const getAnimationDuration = (baseDuration: number): number => {
  return prefersReducedMotion() ? 0 : baseDuration
}

/**
 * Check if animations should use GPU acceleration
 *
 * Transform and opacity are GPU-accelerated properties for smooth 60fps animations.
 *
 * @returns true (always use GPU acceleration for transform/opacity)
 */
export const shouldUseGPUAcceleration = (): boolean => {
  return true
}

/**
 * Create staggered animation delays for lists
 *
 * Generates an array of delays for staggered animations in lists or grids.
 *
 * @param count - Number of items
 * @param baseDelay - Base delay between items in milliseconds (default: 50ms)
 * @returns Array of delays for each item
 *
 * @example
 * ```typescript
 * const delays = createStaggeredDelays(5, 100)
 * // => [0, 100, 200, 300, 400]
 * ```
 */
export const createStaggeredDelays = (
  count: number,
  baseDelay: number = 50
): number[] => {
  return Array.from({ length: count }, (_, i) => i * baseDelay)
}

/**
 * Easing functions for animations
 *
 * Standard CSS easing curves for different animation feels.
 */
export const easing = {
  ease: 'cubic-bezier(0.25, 0.1, 0.25, 1)',
  easeInOut: 'cubic-bezier(0.42, 0, 0.58, 1)',
  easeIn: 'cubic-bezier(0.42, 0, 1, 1)',
  easeOut: 'cubic-bezier(0, 0, 0.58, 1)',
  linear: 'linear',
  elastic: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
} as const

/**
 * Animation presets for common use cases
 */
export const animationPresets = {
  fast: 150,
  normal: 300,
  slow: 500,
  verySlow: 1000,
} as const

/**
 * Check if animation performance is acceptable
 *
 * Monitors frame time to ensure smooth 60fps (16ms per frame)
 *
 * @param frameTime - Time taken to render a frame in milliseconds
 * @returns true if performance is acceptable (< 16ms)
 */
export const isPerformanceAcceptable = (frameTime: number): boolean => {
  return frameTime < 16
}

export default {
  prefersReducedMotion,
  getAnimationDuration,
  shouldUseGPUAcceleration,
  createStaggeredDelays,
  easing,
  animationPresets,
  isPerformanceAcceptable,
}
