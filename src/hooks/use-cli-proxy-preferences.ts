/**
 * Custom hook for managing CLI Proxy API preferences
 */

import { useState, useEffect } from 'react'
import { commands, unwrapResult } from '@/lib/tauri-bindings'
import { logger } from '@/lib/logger'
import { useCLIProxyStore } from '@/store/cli-proxy-store'

interface CLIProxyPreferences {
  enabled: boolean
  url: string
  key: string
}

export function useCLIProxyPreferences() {
  const setStoreConfig = useCLIProxyStore(state => state.setConfig)
  
  const [preferences, setPreferences] = useState<CLIProxyPreferences>({
    enabled: false,
    url: '',
    key: '',
  })
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  // Load preferences on mount
  useEffect(() => {
    const loadPreferences = async () => {
      try {
        const result = await commands.loadPreferences()
        if (result.status === 'ok') {
          const config = {
            enabled: result.data.cli_proxy_enabled,
            url: result.data.cli_proxy_url || '',
            key: result.data.cli_proxy_key || '',
          }
          setPreferences(config)
          // Update global store
          setStoreConfig(config)
        }
      } catch (error) {
        logger.error('Failed to load CLI Proxy preferences', { error })
      } finally {
        setIsLoading(false)
      }
    }

    loadPreferences()
  }, [setStoreConfig])

  // Save preferences
  const savePreferences = async (
    newPrefs: Partial<CLIProxyPreferences>
  ): Promise<boolean> => {
    console.log('[useCLIProxyPreferences] Saving preferences:', newPrefs)
    setIsSaving(true)
    try {
      // Load current preferences first
      const currentResult = await commands.loadPreferences()
      if (currentResult.status === 'error') {
        logger.error('Failed to load current preferences', {
          error: currentResult.error,
        })
        console.error('[useCLIProxyPreferences] Load error:', currentResult.error)
        return false
      }
      
      console.log('[useCLIProxyPreferences] Current prefs loaded:', currentResult.data)

      // Merge with new CLI Proxy preferences
      const updated = {
        ...currentResult.data,
        cli_proxy_enabled: newPrefs.enabled ?? preferences.enabled,
        cli_proxy_url:
          newPrefs.url !== undefined ? newPrefs.url || null : preferences.url || null,
        cli_proxy_key:
          newPrefs.key !== undefined ? newPrefs.key || null : preferences.key || null,
      }
      
      console.log('[useCLIProxyPreferences] Updated prefs to save:', updated)

      // Save to disk
      const saveResult = await commands.savePreferences(updated)
      console.log('[useCLIProxyPreferences] Save result:', saveResult)
      
      if (saveResult.status === 'ok') {
        const config = {
          enabled: updated.cli_proxy_enabled,
          url: updated.cli_proxy_url || '',
          key: updated.cli_proxy_key || '',
        }
        console.log('[useCLIProxyPreferences] Updating local state and store:', config)
        setPreferences(config)
        // Update global store
        setStoreConfig(config)
        logger.info('CLI Proxy preferences saved successfully')
        return true
      } else {
        logger.error('Failed to save CLI Proxy preferences', {
          error: saveResult.error,
        })
        console.error('[useCLIProxyPreferences] Save error:', saveResult.error)
        return false
      }
    } catch (error) {
      logger.error('Error saving CLI Proxy preferences', { error })
      return false
    } finally {
      setIsSaving(false)
    }
  }

  return {
    preferences,
    isLoading,
    isSaving,
    savePreferences,
  }
}
