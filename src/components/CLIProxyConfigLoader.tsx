/**
 * CLIProxyConfigLoader Component
 *
 * Invisible component that loads CLI Proxy preferences on app startup
 * and keeps the global store in sync.
 */

import { useCLIProxyPreferences } from '@/hooks/use-cli-proxy-preferences'

/**
 * Load CLI Proxy configuration from preferences and sync to store
 * 
 * This component has no UI - it just executes the hook to load preferences
 * on app startup and keeps them synced.
 */
export function CLIProxyConfigLoader() {
  useCLIProxyPreferences()
  return null
}
