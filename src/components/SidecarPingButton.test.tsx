/**
 * Tests for the SidecarPingButton component.
 * Task: 🧩 Integración Tauri ↔ Sidecar #2.3
 *
 * Key requirement from task:
 * - React: Button "Sidecar Ping" that calls `invoke("sidecar_ping")` and shows result from Go sidecar
 *
 * TDD Red Phase: These tests define expected behavior before implementation.
 * The SidecarPingButton component does NOT exist yet.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@/test/test-utils'
import { commands } from '@/lib/tauri-bindings'

// TDD Red: SidecarPingButton component does not exist yet
// This import will fail until the component is implemented
// import { SidecarPingButton } from './SidecarPingButton'

describe('SidecarPingButton Component - TDD Red', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should render a button with "Sidecar Ping" text', async () => {
    // TDD Red: This will fail because SidecarPingButton doesn't exist
    const { SidecarPingButton } = await import('./SidecarPingButton')

    render(<SidecarPingButton />)

    const button = screen.getByRole('button', { name: /sidecar ping/i })
    expect(button).toBeInTheDocument()
  })

  it('should call sidecar_ping command when button is clicked', async () => {
    const mockCommands = vi.mocked(commands)
    mockCommands.sidecarPing = vi
      .fn()
      .mockResolvedValue({ status: 'ok', data: 'pong' })

    // TDD Red: This will fail because SidecarPingButton doesn't exist
    const { SidecarPingButton } = await import('./SidecarPingButton')

    render(<SidecarPingButton />)

    const button = screen.getByRole('button', { name: /sidecar ping/i })
    fireEvent.click(button)

    await waitFor(() => {
      expect(mockCommands.sidecarPing).toHaveBeenCalledWith()
    })
  })

  it('should display "pong" response from sidecar after clicking button', async () => {
    const mockCommands = vi.mocked(commands)
    mockCommands.sidecarPing = vi
      .fn()
      .mockResolvedValue({ status: 'ok', data: 'pong' })

    // TDD Red: This will fail because SidecarPingButton doesn't exist
    const { SidecarPingButton } = await import('./SidecarPingButton')

    render(<SidecarPingButton />)

    const button = screen.getByRole('button', { name: /sidecar ping/i })
    fireEvent.click(button)

    await waitFor(() => {
      expect(screen.getByText(/pong/i)).toBeInTheDocument()
    })
  })

  it('should handle sidecar not available error gracefully', async () => {
    const mockCommands = vi.mocked(commands)
    mockCommands.sidecarPing = vi
      .fn()
      .mockResolvedValue({ status: 'error', error: 'Sidecar not available' })

    // TDD Red: This will fail because SidecarPingButton doesn't exist
    const { SidecarPingButton } = await import('./SidecarPingButton')

    render(<SidecarPingButton />)

    const button = screen.getByRole('button', { name: /sidecar ping/i })
    fireEvent.click(button)

    await waitFor(() => {
      expect(
        screen.getByText(/sidecar not available|error/i)
      ).toBeInTheDocument()
    })
  })

  it('should handle JSON-RPC error responses from sidecar', async () => {
    const mockCommands = vi.mocked(commands)
    mockCommands.sidecarPing = vi.fn().mockResolvedValue({
      status: 'error',
      error: 'JSON-RPC error: Method not found',
    })

    // TDD Red: This will fail because SidecarPingButton doesn't exist
    const { SidecarPingButton } = await import('./SidecarPingButton')

    render(<SidecarPingButton />)

    const button = screen.getByRole('button', { name: /sidecar ping/i })
    fireEvent.click(button)

    await waitFor(() => {
      expect(screen.getByText(/error/i)).toBeInTheDocument()
    })
  })

  it('should show loading state while waiting for sidecar response', async () => {
    const mockCommands = vi.mocked(commands)

    // Create a deferred promise that we can resolve manually
    const deferred = {
      // eslint-disable-next-line @typescript-eslint/no-empty-function
      resolve: (_value: { status: string; data: string }) => {},
    }
    const promise = new Promise<{ status: string; data: string }>(resolve => {
      deferred.resolve = resolve
    })
    mockCommands.sidecarPing = vi.fn().mockReturnValue(promise)

    // TDD Red: This will fail because SidecarPingButton doesn't exist
    const { SidecarPingButton } = await import('./SidecarPingButton')

    render(<SidecarPingButton />)

    const button = screen.getByRole('button', { name: /sidecar ping/i })
    fireEvent.click(button)

    // Button should be disabled or show loading state
    await waitFor(() => {
      expect(button).toBeDisabled()
    })

    // Resolve the promise
    deferred.resolve({ status: 'ok', data: 'pong' })

    // Button should be enabled again
    await waitFor(() => {
      expect(button).not.toBeDisabled()
    })
  })

  it('should handle timeout when sidecar does not respond', async () => {
    const mockCommands = vi.mocked(commands)
    mockCommands.sidecarPing = vi.fn().mockResolvedValue({
      status: 'error',
      error: 'Timeout waiting for sidecar response',
    })

    // TDD Red: This will fail because SidecarPingButton doesn't exist
    const { SidecarPingButton } = await import('./SidecarPingButton')

    render(<SidecarPingButton />)

    const button = screen.getByRole('button', { name: /sidecar ping/i })
    fireEvent.click(button)

    await waitFor(() => {
      expect(screen.getByText(/timeout|error/i)).toBeInTheDocument()
    })
  })
})

describe('SidecarPingButton accessibility - TDD Red', () => {
  it('should have proper aria attributes', async () => {
    const mockCommands = vi.mocked(commands)
    mockCommands.sidecarPing = vi
      .fn()
      .mockResolvedValue({ status: 'ok', data: 'pong' })

    // TDD Red: This will fail because SidecarPingButton doesn't exist
    const { SidecarPingButton } = await import('./SidecarPingButton')

    render(<SidecarPingButton />)

    const button = screen.getByRole('button', { name: /sidecar ping/i })
    expect(button).toHaveAttribute('type', 'button')
  })

  it('should be keyboard accessible', async () => {
    const mockCommands = vi.mocked(commands)
    mockCommands.sidecarPing = vi
      .fn()
      .mockResolvedValue({ status: 'ok', data: 'pong' })

    // TDD Red: This will fail because SidecarPingButton doesn't exist
    const { SidecarPingButton } = await import('./SidecarPingButton')

    render(<SidecarPingButton />)

    const button = screen.getByRole('button', { name: /sidecar ping/i })

    // Should be focusable
    button.focus()
    expect(button).toHaveFocus()
  })
})
