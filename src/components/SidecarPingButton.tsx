/**
 * SidecarPingButton component - Demonstrates Tauri ↔ Sidecar communication.
 * Task: 🧩 Integración Tauri ↔ Sidecar #2.3
 *
 * This component provides a button that sends a ping to the Go sidecar process
 * and displays the response.
 */

import { useState } from 'react'
import { sidecarPing } from '@/lib/sidecar/sidecar-client'
import { Button } from '@/components/ui/button'

export function SidecarPingButton() {
  const [response, setResponse] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handlePing = async () => {
    setLoading(true)
    setError(null)
    setResponse(null)

    try {
      const result = await sidecarPing()
      setResponse(result)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : String(err)
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <Button
        type="button"
        onClick={handlePing}
        disabled={loading}
        aria-label="Sidecar Ping"
      >
        {loading ? 'Pinging...' : 'Sidecar Ping'}
      </Button>

      {response && (
        <div className="rounded-md border border-green-500 bg-green-50 p-4 dark:bg-green-950">
          <p className="text-sm text-green-700 dark:text-green-300">
            Response: {response}
          </p>
        </div>
      )}

      {error && (
        <div className="rounded-md border border-red-500 bg-red-50 p-4 dark:bg-red-950">
          <p className="text-sm text-red-700 dark:text-red-300">
            Error: {error}
          </p>
        </div>
      )}
    </div>
  )
}
