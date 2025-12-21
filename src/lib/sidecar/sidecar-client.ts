/**
 * Sidecar client utility for communicating with the Go sidecar process.
 * Task: 🧩 Integración Tauri ↔ Sidecar #2.3
 *
 * This module provides a type-safe wrapper around the sidecar_ping Tauri command.
 */

import { commands } from '@/lib/tauri-bindings'

/**
 * Sends a ping to the sidecar process and waits for a pong response.
 *
 * @returns Promise<string> - "pong" if sidecar responds successfully
 * @throws Error if sidecar is not available or fails to respond
 *
 * @example
 * ```typescript
 * try {
 *   const response = await sidecarPing()
 *   console.log(response) // "pong"
 * } catch (error) {
 *   console.error('Sidecar error:', error)
 * }
 * ```
 */
export async function sidecarPing(): Promise<string> {
  const result = await commands.sidecarPing()

  if (result.status === 'error') {
    throw new Error(result.error)
  }

  return result.data
}

/**
 * Type guard to check if a result is an error.
 *
 * @param result - The result from sidecarPing
 * @returns true if the result is an error
 */
export function isSidecarError(result: unknown): result is Error {
  return result instanceof Error
}
