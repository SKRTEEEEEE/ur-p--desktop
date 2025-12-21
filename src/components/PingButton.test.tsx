/**
 * Tests for the PingButton component.
 * Task: 🧩 Skeleton Tauri + React #2.1
 *
 * Key requirement from task:
 * - React: Button that calls `invoke("ping")` and shows result
 *
 * TDD Green Phase: These tests validate the implemented PingButton component.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@/test/test-utils'
import { invoke } from '@tauri-apps/api/core'

// Mock the Tauri core invoke
vi.mock('@tauri-apps/api/core', () => ({
  invoke: vi.fn(),
}))

// TDD Green: PingButton component is now implemented

describe('PingButton Component', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(invoke).mockResolvedValue('pong')
  })

  it('should render a button with "Ping" text', async () => {
    const { PingButton } = await import('./PingButton')

    render(<PingButton />)

    const button = screen.getByRole('button', { name: /ping/i })
    expect(button).toBeInTheDocument()
  })

  it('should display "pong" after clicking the button', async () => {
    const mockInvoke = vi.mocked(invoke)
    mockInvoke.mockResolvedValue('pong')

    const { PingButton } = await import('./PingButton')

    render(<PingButton />)

    const button = screen.getByRole('button', { name: /ping/i })
    fireEvent.click(button)

    await waitFor(() => {
      expect(screen.getByText('pong')).toBeInTheDocument()
    })
  })

  it('should call invoke("ping") when button is clicked', async () => {
    const mockInvoke = vi.mocked(invoke)
    mockInvoke.mockResolvedValue('pong')

    const { PingButton } = await import('./PingButton')

    render(<PingButton />)

    const button = screen.getByRole('button', { name: /ping/i })
    fireEvent.click(button)

    await waitFor(() => {
      expect(mockInvoke).toHaveBeenCalledWith('ping')
    })
  })

  it('should handle errors gracefully and display error message', async () => {
    const mockInvoke = vi.mocked(invoke)
    mockInvoke.mockRejectedValue(new Error('Connection failed'))

    const { PingButton } = await import('./PingButton')

    render(<PingButton />)

    const button = screen.getByRole('button', { name: /ping/i })
    fireEvent.click(button)

    await waitFor(() => {
      expect(screen.getByText(/error/i)).toBeInTheDocument()
    })
  })

  it('should show loading state while waiting for response', async () => {
    const mockInvoke = vi.mocked(invoke)
    // Create a deferred promise that we can resolve manually
    const deferred = {
      // eslint-disable-next-line @typescript-eslint/no-empty-function
      resolve: (_value: string) => {},
    }
    const promise = new Promise<string>(resolve => {
      deferred.resolve = resolve
    })
    mockInvoke.mockReturnValue(promise)

    // TDD Green: PingButton is now implemented
    const { PingButton } = await import('./PingButton')

    render(<PingButton />)

    const button = screen.getByRole('button', { name: /ping/i })
    fireEvent.click(button)

    // Button should be disabled or show loading state
    await waitFor(() => {
      expect(button).toBeDisabled()
    })

    // Resolve the promise
    deferred.resolve('pong')

    // Button should be enabled again
    await waitFor(() => {
      expect(button).not.toBeDisabled()
    })
  })
})

describe('PingButton accessibility', () => {
  it('should have proper aria attributes', async () => {
    vi.mocked(invoke).mockResolvedValue('pong')

    const { PingButton } = await import('./PingButton')

    render(<PingButton />)

    const button = screen.getByRole('button', { name: /ping/i })
    expect(button).toHaveAttribute('type', 'button')
  })
})
