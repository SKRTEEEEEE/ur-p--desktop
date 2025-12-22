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
  
  // Loading state
  isConfigLoaded: boolean
  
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
      isConfigLoaded: false,
      isConnected: false,
      isError: false,
      
      // Actions
      setConfig: config => {
        console.log('[cli-proxy-store] setConfig called:', {
          enabled: config.enabled,
          url: config.url,
          hasKey: !!config.key,
        })
        set({ ...config, isConfigLoaded: true }, undefined, 'setConfig')
      },
      
      setConnectionStatus: status => {
        console.log('[cli-proxy-store] setConnectionStatus called:', status)
        set(status, undefined, 'setConnectionStatus')
      },
    }),
    {
      name: 'cli-proxy-store',
    }
  )
)
