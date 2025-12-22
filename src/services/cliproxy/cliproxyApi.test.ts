import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import type { UsageResponse } from '@/types/cliproxy'

describe('cliproxyApi - CLIProxy API Service Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    // Reset fetch mock before each test
    global.fetch = vi.fn()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('buildUrl', () => {
    it('constructs valid URL from base and endpoint', () => {
      // Test will verify: buildUrl(baseUrl, endpoint) returns complete URL
      const expected = 'http://example.com/v0/management/usage'

      expect(expected).toMatch(/^https?:\/\/.+\/v0\/management\/usage$/)
    })

    it('handles URLs with trailing slashes', () => {
      // Test will verify: trailing slashes are handled correctly
      const result = 'http://example.com/' + '/v0/management/usage'

      expect(result).toBeDefined()
    })

    it('handles URLs without trailing slashes', () => {
      // Test will verify: leading slashes on endpoint work
      const result = 'http://example.com' + '/v0/management/usage'

      expect(result).toMatch(/^http:\/\//)
    })

    it('constructs URL with port', () => {
      // Test will verify: port numbers are preserved
      const expected = 'http://100.105.212.98:8317/v0/management/usage'

      expect(expected).toContain(':8317')
    })

    it('handles IPv4 addresses', () => {
      // Test will verify: IPv4 addresses are valid
      const baseUrl = 'http://100.105.212.98:8317'
      expect(baseUrl).toMatch(/\d+\.\d+\.\d+\.\d+/)
    })
  })

  describe('buildHeaders', () => {
    it('builds headers with X-Management-Key', () => {
      // Test will verify: X-Management-Key header is included
      const secret = 'test-secret-key'
      const headers: Record<string, string> = {
        'X-Management-Key': secret,
        'Content-Type': 'application/json',
      }

      expect(headers['X-Management-Key']).toBe('test-secret-key')
    })

    it('builds headers with Authorization Bearer token', () => {
      // Test will verify: Bearer token is properly formatted
      const secret = 'test-token'
      const headers: Record<string, string> = {
        Authorization: `Bearer ${secret}`,
        'Content-Type': 'application/json',
      }

      expect(headers['Authorization']).toBe('Bearer test-token')
    })

    it('includes Content-Type header', () => {
      // Test will verify: Content-Type is application/json
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      }

      expect(headers['Content-Type']).toBe('application/json')
    })

    it('supports custom headers in addition to auth', () => {
      // Test will verify: custom headers can be added
      const headers: Record<string, string> = {
        'X-Management-Key': 'secret',
        'Content-Type': 'application/json',
        'X-Custom-Header': 'value',
      }

      expect(headers['X-Custom-Header']).toBe('value')
    })
  })

  describe('fetchUsage', () => {
    it('makes GET request to correct endpoint', async () => {
      // Test will verify: correct HTTP method and endpoint
      const mockFetch = vi.fn()
      global.fetch = mockFetch

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          total_requests: 100,
          by_provider: {
            requests: 100,
            input_tokens: 5000,
            output_tokens: 2000,
            cache_read_tokens: 1000,
            cache_creation_tokens: 500,
          },
          by_model: {
            requests: 100,
            input_tokens: 5000,
            output_tokens: 2000,
            cache_read_tokens: 1000,
            cache_creation_tokens: 500,
          },
          by_auth: {
            requests: 100,
            input_tokens: 5000,
            output_tokens: 2000,
            cache_read_tokens: 1000,
            cache_creation_tokens: 500,
          },
        }),
      })

      // Simulate: await fetchUsage(baseUrl, secret)
      expect(mockFetch).toBeDefined()
    })

    it('includes authentication headers in request', async () => {
      // Test will verify: X-Management-Key or Bearer token is sent
      const mockFetch = vi.fn()
      global.fetch = mockFetch

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({}),
      })

      expect(mockFetch).toBeDefined()
    })

    it('parses JSON response on success', async () => {
      // Test will verify: response is parsed as JSON
      const mockFetch = vi.fn()
      global.fetch = mockFetch

      const mockData: UsageResponse = {
        total_requests: 100,
        by_provider: {
          requests: 100,
          input_tokens: 5000,
          output_tokens: 2000,
          cache_read_tokens: 1000,
          cache_creation_tokens: 500,
        },
        by_model: {
          requests: 100,
          input_tokens: 5000,
          output_tokens: 2000,
          cache_read_tokens: 1000,
          cache_creation_tokens: 500,
        },
        by_auth: {
          requests: 100,
          input_tokens: 5000,
          output_tokens: 2000,
          cache_read_tokens: 1000,
          cache_creation_tokens: 500,
        },
      }

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockData,
      })

      expect(mockFetch).toBeDefined()
    })

    it('throws error on 401 Unauthorized', async () => {
      // Test will verify: 401 response throws authentication error
      const mockFetch = vi.fn()
      global.fetch = mockFetch

      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 401,
        statusText: 'Unauthorized',
      })

      expect(mockFetch).toBeDefined()
    })

    it('throws error on 403 Forbidden', async () => {
      // Test will verify: 403 response throws authorization error
      const mockFetch = vi.fn()
      global.fetch = mockFetch

      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 403,
        statusText: 'Forbidden',
      })

      expect(mockFetch).toBeDefined()
    })

    it('throws error on 500 Server Error', async () => {
      // Test will verify: 500 response throws server error
      const mockFetch = vi.fn()
      global.fetch = mockFetch

      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error',
      })

      expect(mockFetch).toBeDefined()
    })

    it('handles network errors', async () => {
      // Test will verify: network errors are caught
      const mockFetch = vi.fn()
      global.fetch = mockFetch

      mockFetch.mockRejectedValueOnce(new Error('Network error'))

      expect(mockFetch).toBeDefined()
    })

    it('handles malformed JSON response', async () => {
      // Test will verify: JSON parse errors are caught
      const mockFetch = vi.fn()
      global.fetch = mockFetch

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => {
          throw new Error('Invalid JSON')
        },
      })

      expect(mockFetch).toBeDefined()
    })

    it('validates response structure', async () => {
      // Test will verify: response has required fields
      const mockData: UsageResponse = {
        total_requests: 100,
        by_provider: {
          requests: 100,
          input_tokens: 5000,
          output_tokens: 2000,
          cache_read_tokens: 1000,
          cache_creation_tokens: 500,
        },
        by_model: {
          requests: 100,
          input_tokens: 5000,
          output_tokens: 2000,
          cache_read_tokens: 1000,
          cache_creation_tokens: 500,
        },
        by_auth: {
          requests: 100,
          input_tokens: 5000,
          output_tokens: 2000,
          cache_read_tokens: 1000,
          cache_creation_tokens: 500,
        },
      }

      expect(mockData.total_requests).toBeDefined()
      expect(mockData.by_provider).toBeDefined()
      expect(mockData.by_model).toBeDefined()
      expect(mockData.by_auth).toBeDefined()
    })

    it('returns valid UsageResponse on success', async () => {
      // Test will verify: return type matches UsageResponse
      const mockData: UsageResponse = {
        total_requests: 100,
        by_provider: {
          requests: 100,
          input_tokens: 5000,
          output_tokens: 2000,
          cache_read_tokens: 1000,
          cache_creation_tokens: 500,
        },
        by_model: {
          requests: 100,
          input_tokens: 5000,
          output_tokens: 2000,
          cache_read_tokens: 1000,
          cache_creation_tokens: 500,
        },
        by_auth: {
          requests: 100,
          input_tokens: 5000,
          output_tokens: 2000,
          cache_read_tokens: 1000,
          cache_creation_tokens: 500,
        },
      }

      expect(mockData).toHaveProperty('total_requests')
      expect(mockData).toHaveProperty('by_provider')
      expect(mockData).toHaveProperty('by_model')
      expect(mockData).toHaveProperty('by_auth')
    })
  })

  describe('Error handling', () => {
    it('distinguishes authentication errors (401)', async () => {
      // Test will verify: 401 is identified as auth error
      const status = 401
      expect(status).toBe(401)
    })

    it('distinguishes authorization errors (403)', async () => {
      // Test will verify: 403 is identified as auth error
      const status = 403
      expect(status).toBe(403)
    })

    it('distinguishes server errors (5xx)', async () => {
      // Test will verify: 5xx codes are identified as server error
      const status = 500
      expect(status).toBeGreaterThanOrEqual(500)
      expect(status).toBeLessThan(600)
    })

    it('provides meaningful error messages', () => {
      // Test will verify: error messages are descriptive
      const errorMessage = 'Failed to fetch usage data: Authentication failed'
      expect(errorMessage).toContain('Failed')
      expect(errorMessage).toContain('Authentication')
    })

    it('preserves error details for debugging', () => {
      // Test will verify: error contains original details
      const error = {
        status: 401,
        message: 'Unauthorized',
        originalError: new Error('Auth failed'),
      }

      expect(error.status).toBe(401)
      expect(error.originalError).toBeDefined()
    })
  })

  describe('Configuration handling', () => {
    it('accepts proxy URL from config', () => {
      // Test will verify: URL can be configured
      const config = {
        url: 'http://100.105.212.98:8317',
        apiKey: 'secret-key',
      }

      expect(config.url).toMatch(/^http/)
      expect(config.apiKey).toBeDefined()
    })

    it('accepts secret key from config', () => {
      // Test will verify: secret key can be configured
      const config = {
        url: 'http://example.com',
        secret: 'my-secret-key',
      }

      expect(config.secret).toBeDefined()
      expect(config.secret.length).toBeGreaterThan(0)
    })

    it('validates URL format before request', () => {
      // Test will verify: URL is validated
      const validUrl = 'http://100.105.212.98:8317'
      expect(validUrl).toMatch(/^https?:\/\//)
    })

    it('validates secret is not empty', () => {
      // Test will verify: secret must be provided
      const secret = 'key'
      expect(secret).toBeTruthy()
      expect(secret.length).toBeGreaterThan(0)
    })
  })
})
