import { describe, it, expect } from 'vitest'
import type { UsageResponse, UsageBreakdown } from './cliproxy'

describe('cliproxy types - CLIProxy Types Tests', () => {
  describe('UsageBreakdown structure', () => {
    it('has required breakdown fields', () => {
      const breakdown: UsageBreakdown = {
        requests: 100,
        input_tokens: 5000,
        output_tokens: 2000,
        cache_read_tokens: 1000,
        cache_creation_tokens: 500,
      }

      expect(breakdown.requests).toBe(100)
      expect(breakdown.input_tokens).toBe(5000)
      expect(breakdown.output_tokens).toBe(2000)
      expect(breakdown.cache_read_tokens).toBe(1000)
      expect(breakdown.cache_creation_tokens).toBe(500)
    })

    it('supports zero values', () => {
      const breakdown: UsageBreakdown = {
        requests: 0,
        input_tokens: 0,
        output_tokens: 0,
        cache_read_tokens: 0,
        cache_creation_tokens: 0,
      }

      expect(breakdown.requests).toBe(0)
    })

    it('supports large numbers', () => {
      const breakdown: UsageBreakdown = {
        requests: 1000000,
        input_tokens: 50000000,
        output_tokens: 20000000,
        cache_read_tokens: 10000000,
        cache_creation_tokens: 5000000,
      }

      expect(breakdown.requests).toBe(1000000)
      expect(breakdown.input_tokens).toBeGreaterThan(0)
    })
  })

  describe('UsageResponse structure', () => {
    it('has required top-level fields', () => {
      const response: UsageResponse = {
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

      expect(response.total_requests).toBe(100)
      expect(response.by_provider).toBeDefined()
      expect(response.by_model).toBeDefined()
      expect(response.by_auth).toBeDefined()
    })

    it('supports multiple breakdown entries', () => {
      const response: UsageResponse & {
        by_provider: Record<string, number> & UsageBreakdown
        by_model: Record<string, number> & UsageBreakdown
        by_auth: Record<string, number> & UsageBreakdown
      } = {
        total_requests: 300,
        by_provider: {
          requests: 100,
          input_tokens: 5000,
          output_tokens: 2000,
          cache_read_tokens: 1000,
          cache_creation_tokens: 500,
          openai: 100,
          anthropic: 100,
          google: 100,
        },
        by_model: {
          requests: 100,
          input_tokens: 5000,
          output_tokens: 2000,
          cache_read_tokens: 1000,
          cache_creation_tokens: 500,
          'gpt-4': 50,
          'claude-3': 50,
        },
        by_auth: {
          requests: 100,
          input_tokens: 5000,
          output_tokens: 2000,
          cache_read_tokens: 1000,
          cache_creation_tokens: 500,
          user1: 100,
        },
      }

      expect(response.total_requests).toBe(300)
      expect(response.by_provider.requests).toBe(100)
    })

    it('supports minimal response', () => {
      const response: UsageResponse = {
        total_requests: 0,
        by_provider: {
          requests: 0,
          input_tokens: 0,
          output_tokens: 0,
          cache_read_tokens: 0,
          cache_creation_tokens: 0,
        },
        by_model: {
          requests: 0,
          input_tokens: 0,
          output_tokens: 0,
          cache_read_tokens: 0,
          cache_creation_tokens: 0,
        },
        by_auth: {
          requests: 0,
          input_tokens: 0,
          output_tokens: 0,
          cache_read_tokens: 0,
          cache_creation_tokens: 0,
        },
      }

      expect(response).toBeDefined()
      expect(response.total_requests).toBe(0)
    })
  })

  describe('Type constraints', () => {
    it('prevents missing required fields in UsageBreakdown', () => {
      // This test documents the type requirement
      const breakdown: UsageBreakdown = {
        requests: 100,
        input_tokens: 5000,
        output_tokens: 2000,
        cache_read_tokens: 1000,
        cache_creation_tokens: 500,
      }

      expect(Object.keys(breakdown).length).toBe(5)
    })

    it('prevents missing required fields in UsageResponse', () => {
      // This test documents the type requirement
      const response: UsageResponse = {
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

      expect(Object.keys(response).length).toBe(4)
    })
  })

  describe('Real-world scenarios', () => {
    it('represents a typical usage response', () => {
      const response: UsageResponse = {
        total_requests: 1250,
        by_provider: {
          requests: 1250,
          input_tokens: 62500,
          output_tokens: 25000,
          cache_read_tokens: 12500,
          cache_creation_tokens: 6250,
        },
        by_model: {
          requests: 1250,
          input_tokens: 62500,
          output_tokens: 25000,
          cache_read_tokens: 12500,
          cache_creation_tokens: 6250,
        },
        by_auth: {
          requests: 1250,
          input_tokens: 62500,
          output_tokens: 25000,
          cache_read_tokens: 12500,
          cache_creation_tokens: 6250,
        },
      }

      expect(response.total_requests).toBe(1250)
      expect(response.by_provider.input_tokens).toBe(62500)
      expect(response.by_model.output_tokens).toBe(25000)
      expect(response.by_auth.cache_read_tokens).toBe(12500)
    })

    it('represents usage with distribution across providers', () => {
      const response: UsageResponse & {
        by_provider: Record<string, number> & UsageBreakdown
        by_model: Record<string, number> & UsageBreakdown
        by_auth: Record<string, number> & UsageBreakdown
      } = {
        total_requests: 1000,
        by_provider: {
          requests: 1000,
          input_tokens: 50000,
          output_tokens: 20000,
          cache_read_tokens: 10000,
          cache_creation_tokens: 5000,
          openai: 600,
          anthropic: 300,
          google: 100,
        },
        by_model: {
          requests: 1000,
          input_tokens: 50000,
          output_tokens: 20000,
          cache_read_tokens: 10000,
          cache_creation_tokens: 5000,
          'gpt-4': 400,
          'gpt-3.5-turbo': 200,
          'claude-3-opus': 300,
          'claude-3-sonnet': 100,
        },
        by_auth: {
          requests: 1000,
          input_tokens: 50000,
          output_tokens: 20000,
          cache_read_tokens: 10000,
          cache_creation_tokens: 5000,
          'api-key-1': 600,
          'api-key-2': 400,
        },
      }

      expect(response.total_requests).toBe(1000)
      expect(response.by_provider.openai).toBe(600)
      expect(response.by_model['gpt-4']).toBe(400)
    })
  })
})
