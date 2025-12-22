/**
 * CLIProxy API Types
 *
 * TypeScript types for the CLIProxy management API response structure.
 * Endpoint: GET /v0/management/usage
 */

/**
 * Breakdown of usage metrics
 *
 * Contains request counts and token usage statistics
 */
export interface UsageBreakdown {
  /** Total number of requests */
  requests: number
  /** Total input tokens consumed */
  input_tokens: number
  /** Total output tokens generated */
  output_tokens: number
  /** Total cache read tokens */
  cache_read_tokens: number
  /** Total cache creation tokens */
  cache_creation_tokens: number
}

/**
 * Complete usage response from CLIProxy
 *
 * Includes global totals and breakdowns by provider, model, and authentication
 */
export interface UsageResponse {
  /** Total number of requests across all providers */
  total_requests: number
  /** Usage breakdown by provider (e.g., openai, anthropic, google) */
  by_provider: UsageBreakdown & Record<string, number>
  /** Usage breakdown by model (e.g., gpt-4, claude-3) */
  by_model: UsageBreakdown & Record<string, number>
  /** Usage breakdown by authentication key */
  by_auth: UsageBreakdown & Record<string, number>
}
