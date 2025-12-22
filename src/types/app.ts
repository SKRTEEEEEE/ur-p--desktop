/**
 * Application types for multi-app navigation
 */

export type AppId = 'ur-p' | 'agent666' | 'cli-proxy-api'

export type AppStatus = 'current' | 'available' | 'enabled' | 'disabled'

export interface App {
  id: AppId
  name: string
  description: string
  status: AppStatus
}

export const APPS: Record<AppId, Omit<App, 'status'>> = {
  'ur-p': {
    id: 'ur-p',
    name: 'UR-P',
    description: 'Main application - Predictions and sessions',
  },
  'agent666': {
    id: 'agent666',
    name: 'Agent666',
    description: 'Optional plugin for enhanced automation',
  },
  'cli-proxy-api': {
    id: 'cli-proxy-api',
    name: 'CLI Proxy API',
    description: 'Optional API proxy interface',
  },
}
