/**
 * PingButton component for testing IPC communication with Tauri.
 * Task: 🧩 Skeleton Tauri + React #2.1
 *
 * This component demonstrates basic Tauri command invocation
 * by calling the ping command and displaying the result.
 */

import { useState, useCallback } from 'react'
import { invoke } from '@tauri-apps/api/core'
import { Button } from '@/components/ui/button'

interface PingState {
  result: string | null
  error: string | null
  loading: boolean
}

export function PingButton() {
  const [state, setState] = useState<PingState>({
    result: null,
    error: null,
    loading: false,
  })

  const handlePing = useCallback(async () => {
    setState(prev => ({ ...prev, loading: true, error: null }))

    try {
      const response = await invoke<string>('ping')
      setState({ result: response, error: null, loading: false })
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Unknown error occurred'
      setState({
        result: null,
        error: `Error: ${errorMessage}`,
        loading: false,
      })
    }
  }, [])

  return (
    <div className="flex flex-col items-center gap-2">
      <Button
        type="button"
        onClick={handlePing}
        disabled={state.loading}
        variant="default"
      >
        {state.loading ? 'Pinging...' : 'Ping'}
      </Button>
      {state.result && (
        <span className="text-sm text-green-600 dark:text-green-400">
          {state.result}
        </span>
      )}
      {state.error && (
        <span className="text-sm text-red-600 dark:text-red-400">
          {state.error}
        </span>
      )}
    </div>
  )
}
