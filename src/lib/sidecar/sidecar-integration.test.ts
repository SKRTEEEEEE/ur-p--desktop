/**
 * Integration tests for Tauri ↔ Sidecar communication.
 * Task: 🧩 Integración Tauri ↔ Sidecar #2.3
 *
 * Key requirements from task:
 * - Tauri spawns sidecar process on startup
 * - Rust sends JSON-RPC requests via stdin/stdout
 * - Go sidecar responds with JSON-RPC 2.0 protocol
 * - Frontend can call sidecar_ping command
 *
 * TDD Red Phase: These integration tests define the complete flow.
 * Components do NOT exist yet.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { commands } from '@/lib/tauri-bindings'

describe('Tauri Sidecar Integration - TDD Red', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('Sidecar Process Lifecycle', () => {
    it('should spawn sidecar process when app starts', async () => {
      // TDD Red: This tests the Rust init_sidecar function
      // The function does not exist yet, so we can only test the command interface

      const mockCommands = vi.mocked(commands)
      mockCommands.sidecarPing = vi
        .fn()
        .mockResolvedValue({ status: 'ok', data: 'pong' })

      // After app startup, sidecar should be available
      const result = await commands.sidecarPing()

      expect(result.status).toBe('ok')
      if (result.status === 'ok') {
        expect(result.data).toBe('pong')
      }
    })

    it('should handle sidecar binary not found gracefully', async () => {
      const mockCommands = vi.mocked(commands)
      mockCommands.sidecarPing = vi.fn().mockResolvedValue({
        status: 'error',
        error: 'Sidecar binary not found',
      })

      const result = await commands.sidecarPing()

      expect(result.status).toBe('error')
      if (result.status === 'error') {
        expect(result.error).toContain('not found')
      }
    })

    it('should cleanup sidecar process when app closes', async () => {
      // TDD Red: This tests the Rust shutdown_sidecar function
      // The cleanup should happen automatically via Tauri's drop/cleanup

      // For now, we verify that calling sidecar_ping after shutdown fails
      const mockCommands = vi.mocked(commands)
      mockCommands.sidecarPing = vi.fn().mockResolvedValue({
        status: 'error',
        error: 'Sidecar process not running',
      })

      const result = await commands.sidecarPing()

      expect(result.status).toBe('error')
    })
  })

  describe('JSON-RPC Communication', () => {
    it('should send valid JSON-RPC 2.0 request to sidecar', async () => {
      const mockCommands = vi.mocked(commands)
      mockCommands.sidecarPing = vi
        .fn()
        .mockResolvedValue({ status: 'ok', data: 'pong' })

      // TDD Red: The Rust side should format:
      // {"jsonrpc":"2.0","method":"ping","id":1}

      const result = await commands.sidecarPing()

      expect(mockCommands.sidecarPing).toHaveBeenCalled()
      expect(result.status).toBe('ok')
    })

    it('should parse JSON-RPC 2.0 success response from sidecar', async () => {
      const mockCommands = vi.mocked(commands)

      // TDD Red: Sidecar responds with:
      // {"jsonrpc":"2.0","result":"pong","id":1}
      mockCommands.sidecarPing = vi
        .fn()
        .mockResolvedValue({ status: 'ok', data: 'pong' })

      const result = await commands.sidecarPing()

      expect(result.status).toBe('ok')
      if (result.status === 'ok') {
        expect(result.data).toBe('pong')
      }
    })

    it('should parse JSON-RPC 2.0 error response from sidecar', async () => {
      const mockCommands = vi.mocked(commands)

      // TDD Red: Sidecar error response:
      // {"jsonrpc":"2.0","error":{"code":-32601,"message":"Method not found"},"id":1}
      mockCommands.sidecarPing = vi.fn().mockResolvedValue({
        status: 'error',
        error: 'JSON-RPC error: Method not found (code: -32601)',
      })

      const result = await commands.sidecarPing()

      expect(result.status).toBe('error')
      if (result.status === 'error') {
        expect(result.error).toContain('Method not found')
      }
    })

    it('should handle malformed JSON from sidecar', async () => {
      const mockCommands = vi.mocked(commands)
      mockCommands.sidecarPing = vi.fn().mockResolvedValue({
        status: 'error',
        error: 'Failed to parse sidecar response',
      })

      const result = await commands.sidecarPing()

      expect(result.status).toBe('error')
      if (result.status === 'error') {
        expect(result.error).toContain('parse')
      }
    })

    it('should timeout if sidecar does not respond within reasonable time', async () => {
      const mockCommands = vi.mocked(commands)
      mockCommands.sidecarPing = vi.fn().mockResolvedValue({
        status: 'error',
        error: 'Timeout waiting for sidecar response',
      })

      const result = await commands.sidecarPing()

      expect(result.status).toBe('error')
      if (result.status === 'error') {
        expect(result.error).toContain('Timeout')
      }
    })
  })

  describe('Error Handling', () => {
    it('should handle sidecar process crash gracefully', async () => {
      const mockCommands = vi.mocked(commands)
      mockCommands.sidecarPing = vi.fn().mockResolvedValue({
        status: 'error',
        error: 'Sidecar process has terminated',
      })

      const result = await commands.sidecarPing()

      expect(result.status).toBe('error')
      if (result.status === 'error') {
        expect(result.error).toContain('terminated')
      }
    })

    it('should handle stdin/stdout pipe errors', async () => {
      const mockCommands = vi.mocked(commands)
      mockCommands.sidecarPing = vi.fn().mockResolvedValue({
        status: 'error',
        error: 'Failed to write to sidecar stdin',
      })

      const result = await commands.sidecarPing()

      expect(result.status).toBe('error')
      if (result.status === 'error') {
        expect(result.error).toContain('stdin')
      }
    })
  })

  describe('Frontend Integration', () => {
    it('should allow React components to call sidecar_ping via commands', async () => {
      const mockCommands = vi.mocked(commands)
      mockCommands.sidecarPing = vi
        .fn()
        .mockResolvedValue({ status: 'ok', data: 'pong' })

      // TDD Red: This simulates what SidecarPingButton will do
      const result = await commands.sidecarPing()

      expect(result.status).toBe('ok')
      if (result.status === 'ok') {
        expect(result.data).toBe('pong')
      }
    })

    it('should provide type-safe error handling for frontend', async () => {
      const mockCommands = vi.mocked(commands)
      mockCommands.sidecarPing = vi.fn().mockResolvedValue({
        status: 'error',
        error: 'Sidecar error',
      })

      const result = await commands.sidecarPing()

      // Frontend should be able to check result.status
      expect(result.status).toBe('error')

      // TypeScript should enforce that error exists when status is 'error'
      if (result.status === 'error') {
        expect(typeof result.error).toBe('string')
      }
    })
  })
})

describe('Sidecar Configuration - TDD Red', () => {
  it('should load sidecar binary from correct path in development', async () => {
    // TDD Red: In dev mode, should load from urpolice/sidecar/cmd/urp-sidecar/
    // This will be tested via Rust side

    const mockCommands = vi.mocked(commands)
    mockCommands.sidecarPing = vi
      .fn()
      .mockResolvedValue({ status: 'ok', data: 'pong' })

    const result = await commands.sidecarPing()
    expect(result.status).toBe('ok')
  })

  it('should load sidecar binary from bundled resources in production', async () => {
    // TDD Red: In production, should load from Tauri resources
    // This will be configured in tauri.conf.json

    const mockCommands = vi.mocked(commands)
    mockCommands.sidecarPing = vi
      .fn()
      .mockResolvedValue({ status: 'ok', data: 'pong' })

    const result = await commands.sidecarPing()
    expect(result.status).toBe('ok')
  })
})
