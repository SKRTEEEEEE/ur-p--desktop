/**
 * Mock data and utilities for SystemStatus
 *
 * Provides test data for UI development and testing.
 */

import type {
  SystemStatus,
  AppStatus,
  SidecarConnectionStatus,
  AppInfo,
} from '@/types/system-status'

/**
 * Create system status with optional overrides
 */
export function createSystemStatus(
  overrides?: Partial<SystemStatus>
): SystemStatus {
  const defaultStatus: SystemStatus = {
    sidecarConnection: 'connected',
    observedAgentCLI: 'droid',
    availableApps: [
      {
        id: 'ur-p',
        name: 'UR-P',
        status: 'active',
        borderColor: '#8b5cf6', // purple-500
      },
      {
        id: 'agent666',
        name: 'Agent666',
        status: 'enabled',
        borderColor: '#eab308', // yellow-500
      },
      {
        id: 'cli-proxy-api',
        name: 'CLI Proxy API',
        status: 'enabled',
        borderColor: '#22c55e', // green-500
      },
    ],
    timestamp: new Date(),
  }

  return {
    ...defaultStatus,
    ...overrides,
  }
}

/**
 * Get Tailwind color class for connection status
 */
export function getConnectionStatusColor(
  status: SidecarConnectionStatus
): string {
  switch (status) {
    case 'connected':
      return 'bg-green-500'
    case 'connecting':
      return 'bg-yellow-500'
    case 'disconnected':
      return 'bg-red-500'
    default:
      return 'bg-gray-500'
  }
}

/**
 * Get border color for app status
 */
export function getAppStatusColor(status: AppStatus): string {
  switch (status) {
    case 'active':
      return '#8b5cf6' // purple-500
    case 'enabled':
      return '#eab308' // yellow-500
    case 'disabled':
      return '#ef4444' // red-500
    default:
      return '#6b7280' // gray-500
  }
}

/**
 * Get Spanish label for connection status
 */
export function getConnectionStatusLabel(
  status: SidecarConnectionStatus
): string {
  switch (status) {
    case 'connected':
      return 'Conectado'
    case 'connecting':
      return 'Conectando...'
    case 'disconnected':
      return 'Desconectado'
    default:
      return status
  }
}

/**
 * Filter apps by status
 */
export function filterAppsByStatus(
  apps: AppInfo[],
  status: AppStatus
): AppInfo[] {
  return apps.filter(app => app.status === status)
}

/**
 * Check if app is available (active or enabled)
 */
export function isAppAvailable(app: AppInfo): boolean {
  return app.status === 'active' || app.status === 'enabled'
}
