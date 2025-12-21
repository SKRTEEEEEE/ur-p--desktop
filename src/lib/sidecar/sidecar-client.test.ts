/**
 * Tests for the sidecar client utility.
 * Task: 🧩 Integración Tauri ↔ Sidecar #2.3
 *
 * Key requirements from task:
 * - TypeScript utility to call sidecar_ping command
 * - Handle JSON-RPC responses from Go sidecar
 * - Type-safe error handling
 *
 * TDD Red Phase: These tests define expected behavior before implementation.
 * The sidecar client utility does NOT exist yet.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { commands } from '@/lib/tauri-bindings'

// TDD Red: sidecar-client module does not exist yet
// This import will fail until the module is implemented
// import { sidecarPing, type SidecarResponse } from './sidecar-client'

describe('Sidecar Client - TDD Red', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('sidecarPing', () => {
    it('should call the sidecar_ping command and return pong', async () => {
      const mockCommands = vi.mocked(commands)
      mockCommands.sidecarPing = vi
        .fn()
        .mockResolvedValue({ status: 'ok', data: 'pong' })

      // TDD Red: This will fail because sidecarPing doesn't exist
      const { sidecarPing } = await import('./sidecar-client')

      const result = await sidecarPing()

      expect(mockCommands.sidecarPing).toHaveBeenCalledWith()
      expect(result).toBe('pong')
    })

    it('should throw error when sidecar is not available', async () => {
      const mockCommands = vi.mocked(commands)
      mockCommands.sidecarPing = vi.fn().mockResolvedValue({
        status: 'error',
        error: 'Sidecar process not running',
      })

      // TDD Red: This will fail because sidecarPing doesn't exist
      const { sidecarPing } = await import('./sidecar-client')

      await expect(sidecarPing()).rejects.toThrow('Sidecar process not running')
    })

    it('should throw error when JSON-RPC returns error response', async () => {
      const mockCommands = vi.mocked(commands)
      mockCommands.sidecarPing = vi.fn().mockResolvedValue({
        status: 'error',
        error: 'JSON-RPC error: Internal error',
      })

      // TDD Red: This will fail because sidecarPing doesn't exist
      const { sidecarPing } = await import('./sidecar-client')

      await expect(sidecarPing()).rejects.toThrow('JSON-RPC error')
    })

    it('should throw error when sidecar times out', async () => {
      const mockCommands = vi.mocked(commands)
      mockCommands.sidecarPing = vi.fn().mockResolvedValue({
        status: 'error',
        error: 'Timeout waiting for sidecar response',
      })

      // TDD Red: This will fail because sidecarPing doesn't exist
      const { sidecarPing } = await import('./sidecar-client')

      await expect(sidecarPing()).rejects.toThrow('Timeout')
    })
  })

  describe('Type Guards', () => {
    it('should provide type-safe response checking', async () => {
      const mockCommands = vi.mocked(commands)
      mockCommands.sidecarPing = vi
        .fn()
        .mockResolvedValue({ status: 'ok', data: 'pong' })

      // TDD Red: This will fail because isSidecarError doesn't exist
      const { sidecarPing, isSidecarError } = await import('./sidecar-client')

      const result = await sidecarPing()

      expect(isSidecarError(result)).toBe(false)
      expect(typeof result).toBe('string')
    })
  })
})
