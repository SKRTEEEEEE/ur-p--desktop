/**
 * CLI Proxy Store
 *
 * Global state for CLI Proxy API configuration and status
 */

import { create } from 'zustand'
import { devtools } from 'zustand/middleware'

interface CLIProxyStore {
  // Configuration
  enabled: boolean
  url: string
  key: string
  
  // Connection status
  isConnected: boolean
  isError: boolean
  
  // Actions
  setConfig: (config: { enabled: boolean; url: string; key: string }) => void
  setConnectionStatus: (status: { isConnected: boolean; isError: boolean }) => void
}

export const useCLIProxyStore = create<CLIProxyStore>()(
  devtools(
    set => ({
      // Initial state
      enabled: false,
      url: '',
      key: '',
      isConnected: false,
      isError: false,
      
      // Actions
      setConfig: config =>
        set(config, undefined, 'setConfig'),
      
      setConnectionStatus: status =>
        set(status, undefined, 'setConnectionStatus'),
    }),
    {
      name: 'cli-proxy-store',
    }
  )
)
