/**
 * CLIProxy API Service
 *
 * Service layer for fetching usage data from the CLIProxy management API.
 * Handles URL construction, authentication headers, and error handling.
 */

import type { UsageResponse } from '@/types/cliproxy'

/**
 * Build complete URL from base URL and endpoint
 *
 * @param baseUrl - Base URL of the proxy (e.g., 'http://100.105.212.98:8317')
 * @param endpoint - API endpoint (e.g., '/v0/management/usage')
 * @returns Complete URL
 *
 * @example
 * ```typescript
 * const url = buildUrl('http://100.105.212.98:8317', '/v0/management/usage')
 * // Returns: 'http://100.105.212.98:8317/v0/management/usage'
 * ```
 */
export function buildUrl(baseUrl: string, endpoint: string): string {
  // Remove trailing slash from baseUrl if present
  const cleanBase = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl
  // Ensure endpoint starts with /
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`
  return `${cleanBase}${cleanEndpoint}`
}

/**
 * Build authentication headers for API request
 *
 * Supports both X-Management-Key and Authorization Bearer token
 *
 * @param secret - API key or bearer token
 * @param useBearer - If true, use Authorization Bearer; otherwise X-Management-Key
 * @returns Headers object
 *
 * @example
 * ```typescript
 * const headers = buildHeaders('my-secret-key', false)
 * // Returns: { 'X-Management-Key': 'my-secret-key', 'Content-Type': 'application/json' }
 * ```
 */
export function buildHeaders(
  secret: string,
  useBearer = false
): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }

  if (useBearer) {
    headers['Authorization'] = `Bearer ${secret}`
  } else {
    headers['X-Management-Key'] = secret
  }

  return headers
}

/**
 * Custom error for CLIProxy API failures
 */
export class CLIProxyError extends Error {
  constructor(
    message: string,
    public status?: number,
    public originalError?: Error
  ) {
    super(message)
    this.name = 'CLIProxyError'
  }
}

/**
 * Fetch usage data from CLIProxy management API
 *
 * @param baseUrl - Base URL of the proxy
 * @param secret - API key or bearer token
 * @param useBearer - If true, use Authorization Bearer; otherwise X-Management-Key
 * @returns Promise resolving to usage response
 * @throws {CLIProxyError} On authentication, authorization, or server errors
 *
 * @example
 * ```typescript
 * try {
 *   const data = await fetchUsage('http://100.105.212.98:8317', 'my-secret')
 *   console.log(`Total requests: ${data.total_requests}`)
 * } catch (error) {
 *   if (error instanceof CLIProxyError) {
 *     console.error(`API error: ${error.message}`)
 *   }
 * }
 * ```
 */
export async function fetchUsage(
  baseUrl: string,
  secret: string,
  useBearer = false
): Promise<UsageResponse> {
  const url = buildUrl(baseUrl, '/v0/management/usage')
  const headers = buildHeaders(secret, useBearer)

  console.log('[fetchUsage] Request details:', {
    url,
    useBearer,
    headers: {
      ...headers,
      'X-Management-Key': headers['X-Management-Key'] ? '***' : undefined,
      Authorization: headers['Authorization'] ? 'Bearer ***' : undefined,
    },
  })

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers,
    })
    
    console.log('[fetchUsage] Response:', {
      status: response.status,
      statusText: response.statusText,
      ok: response.ok,
    })

    if (!response.ok) {
      // Handle specific HTTP error codes
      if (response.status === 401) {
        throw new CLIProxyError(
          'Failed to fetch usage data: Authentication failed',
          401
        )
      }
      if (response.status === 403) {
        throw new CLIProxyError(
          'Failed to fetch usage data: Authorization failed',
          403
        )
      }
      if (response.status >= 500) {
        throw new CLIProxyError(
          `Failed to fetch usage data: Server error (${response.status})`,
          response.status
        )
      }

      // Generic error for other status codes
      throw new CLIProxyError(
        `Failed to fetch usage data: ${response.statusText}`,
        response.status
      )
    }

    const data = await response.json()

    // Basic validation of response structure
    if (
      typeof data.total_requests !== 'number' ||
      !data.by_provider ||
      !data.by_model ||
      !data.by_auth
    ) {
      throw new CLIProxyError('Invalid response structure from CLIProxy API')
    }

    return data as UsageResponse
  } catch (error) {
    // Re-throw CLIProxyError as-is
    if (error instanceof CLIProxyError) {
      throw error
    }

    // Wrap other errors (network, JSON parse, etc.)
    if (error instanceof Error) {
      throw new CLIProxyError(
        `Failed to fetch usage data: ${error.message}`,
        undefined,
        error
      )
    }

    // Fallback for unknown error types
    throw new CLIProxyError('Failed to fetch usage data: Unknown error')
  }
}

/**
 * Validate proxy configuration before making request
 *
 * @param url - Proxy URL to validate
 * @param secret - API secret to validate
 * @returns True if valid, false otherwise
 *
 * @example
 * ```typescript
 * if (validateConfig('http://example.com', 'my-key')) {
 *   await fetchUsage('http://example.com', 'my-key')
 * }
 * ```
 */
export function validateConfig(url: string, secret: string): boolean {
  // URL must start with http:// or https://
  const isValidUrl = /^https?:\/\/.+/.test(url)
  // Secret must not be empty
  const isValidSecret = secret.length > 0

  return isValidUrl && isValidSecret
}
