/**
 * Number Formatting Utilities
 *
 * Helper functions for formatting large numbers and currency values.
 */

/**
 * Format number with thousand separators
 *
 * @param value - Number to format
 * @param locale - Locale for formatting (default: 'en-US')
 * @returns Formatted string
 *
 * @example
 * ```typescript
 * formatNumber(1250) // "1,250"
 * formatNumber(1000000) // "1,000,000"
 * ```
 */
export function formatNumber(value: number, locale = 'en-US'): string {
  return value.toLocaleString(locale)
}

/**
 * Format large numbers with K/M suffixes
 *
 * @param value - Number to format
 * @param decimals - Number of decimal places (default: 1)
 * @returns Formatted string with suffix
 *
 * @example
 * ```typescript
 * formatNumberCompact(1500) // "1.5K"
 * formatNumberCompact(1500000) // "1.5M"
 * formatNumberCompact(999) // "999"
 * ```
 */
export function formatNumberCompact(value: number, decimals = 1): string {
  if (value < 1000) {
    return value.toString()
  }

  if (value < 1000000) {
    return `${(value / 1000).toFixed(decimals)}K`
  }

  return `${(value / 1000000).toFixed(decimals)}M`
}

/**
 * Calculate estimated cost for CLIProxy token usage
 *
 * Based on Claude Sonnet 4 pricing:
 * - Input tokens: $0.000003 per token
 * - Output tokens: $0.000015 per token
 * - Cache write tokens: $0.00000375 per token
 * - Cache read tokens: $0.00000030 per token
 *
 * @param inputTokens - Number of input tokens
 * @param outputTokens - Number of output tokens
 * @param cacheWriteTokens - Number of cache creation tokens
 * @param cacheReadTokens - Number of cache read tokens
 * @returns Estimated cost in USD
 *
 * @example
 * ```typescript
 * const cost = calculateCost(1000, 500, 100, 200)
 * console.log(`$${cost.toFixed(2)}`) // "$0.01"
 * ```
 */
export function calculateCost(
  inputTokens: number,
  outputTokens: number,
  cacheWriteTokens: number,
  cacheReadTokens: number
): number {
  const inputCost = inputTokens * 0.000003
  const outputCost = outputTokens * 0.000015
  const cacheWriteCost = cacheWriteTokens * 0.00000375
  const cacheReadCost = cacheReadTokens * 0.0000003

  return inputCost + outputCost + cacheWriteCost + cacheReadCost
}

/**
 * Format currency value
 *
 * @param value - Amount in USD
 * @param locale - Locale for formatting (default: 'en-US')
 * @returns Formatted currency string
 *
 * @example
 * ```typescript
 * formatCurrency(0.1234) // "$0.12"
 * formatCurrency(123.45) // "$123.45"
 * ```
 */
export function formatCurrency(value: number, locale = 'en-US'): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)
}
