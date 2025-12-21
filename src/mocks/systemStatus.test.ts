import { describe, it, expect } from 'vitest'
import {
  createSystemStatus,
  getConnectionStatusColor,
  getAppStatusColor,
  getConnectionStatusLabel,
  filterAppsByStatus,
  isAppAvailable,
} from '@/mocks/systemStatus'
import type { SystemStatus, AppStatus, SidecarConnectionStatus, AppInfo } from '@/types/system-status'

describe('SystemStatus Mocks - TDD Red: System Status Mock Data Utilities', () => {
  describe('createSystemStatus Factory', () => {
    it('creates default system status', () => {
      const status = createSystemStatus()

      expect(status).toBeDefined()
      expect(status.sidecarConnection).toBeDefined()
      expect(status.observedAgentCLI).toBeDefined()
      expect(status.availableApps).toBeInstanceOf(Array)
      expect(status.timestamp).toBeInstanceOf(Date)
    })

    it('creates status with custom connection state', () => {
      const status = createSystemStatus({ sidecarConnection: 'connected' })

      expect(status.sidecarConnection).toBe('connected')
    })

    it('creates status with custom observed agent name', () => {
      const status = createSystemStatus({ observedAgentCLI: 'custom-agent' })

      expect(status.observedAgentCLI).toBe('custom-agent')
    })

    it('creates status with custom apps list', () => {
      const customApps = [
        {
          id: 'custom-app',
          name: 'Custom App',
          status: 'active' as const,
          borderColor: '#ffffff',
        },
      ]

      const status = createSystemStatus({ availableApps: customApps })

      expect(status.availableApps).toEqual(customApps)
    })

    it('creates status with all fields customized', () => {
      const customStatus = createSystemStatus({
        sidecarConnection: 'disconnected',
        observedAgentCLI: 'test-agent',
        availableApps: [],
      })

      expect(customStatus.sidecarConnection).toBe('disconnected')
      expect(customStatus.observedAgentCLI).toBe('test-agent')
      expect(customStatus.availableApps).toHaveLength(0)
    })

    it('sets current timestamp when created', () => {
      const beforeCreation = new Date()
      const status = createSystemStatus()
      const afterCreation = new Date()

      expect(status.timestamp.getTime()).toBeGreaterThanOrEqual(
        beforeCreation.getTime()
      )
      expect(status.timestamp.getTime()).toBeLessThanOrEqual(
        afterCreation.getTime()
      )
    })

    it('creates status with valid ur-p app by default', () => {
      const status = createSystemStatus()

      const urpApp = status.availableApps.find(app => app.id === 'ur-p')
      expect(urpApp).toBeDefined()
      expect(urpApp?.name).toBe('UR-P')
      expect(urpApp?.status).toBe('active')
    })

    it('includes agent666 app when available', () => {
      const status = createSystemStatus({
        availableApps: [
          {
            id: 'ur-p',
            name: 'UR-P',
            status: 'active',
            borderColor: '#8b5cf6',
          },
          {
            id: 'agent666',
            name: 'Agent666',
            status: 'enabled',
            borderColor: '#eab308',
          },
        ],
      })

      const agent666 = status.availableApps.find(app => app.id === 'agent666')
      expect(agent666).toBeDefined()
      expect(agent666?.status).toBe('enabled')
    })

    it('handles connecting state with apps', () => {
      const status = createSystemStatus({
        sidecarConnection: 'connecting',
      })

      expect(status.sidecarConnection).toBe('connecting')
      expect(status.availableApps.length).toBeGreaterThanOrEqual(0)
    })

    it('handles disconnected state correctly', () => {
      const status = createSystemStatus({
        sidecarConnection: 'disconnected',
      })

      expect(status.sidecarConnection).toBe('disconnected')
    })
  })

  describe('getConnectionStatusColor Function', () => {
    it('returns green for connected status', () => {
      const color = getConnectionStatusColor('connected')

      expect(color).toMatch(/green|#22c55e|rgb.*0.*255.*0/i)
    })

    it('returns yellow for connecting status', () => {
      const color = getConnectionStatusColor('connecting')

      expect(color).toMatch(/yellow|#eab308|rgb.*255.*200.*0/i)
    })

    it('returns red for disconnected status', () => {
      const color = getConnectionStatusColor('disconnected')

      expect(color).toMatch(/red|#ef4444|rgb.*255.*0.*0/i)
    })

    it('returns consistent colors for same status', () => {
      const color1 = getConnectionStatusColor('connected')
      const color2 = getConnectionStatusColor('connected')

      expect(color1).toBe(color2)
    })

    it('returns Tailwind color class names', () => {
      const color = getConnectionStatusColor('connected')

      expect(color).toMatch(/(bg-|text-)?green|yellow|red/i)
    })
  })

  describe('getAppStatusColor Function', () => {
    it('returns color for active app status', () => {
      const color = getAppStatusColor('active')

      expect(color).toBeDefined()
      expect(typeof color).toBe('string')
    })

    it('returns color for enabled app status', () => {
      const color = getAppStatusColor('enabled')

      expect(color).toBeDefined()
      expect(typeof color).toBe('string')
    })

    it('returns color for disabled app status', () => {
      const color = getAppStatusColor('disabled')

      expect(color).toBeDefined()
      expect(typeof color).toBe('string')
    })

    it('returns different colors for different statuses', () => {
      const activeColor = getAppStatusColor('active')
      const enabledColor = getAppStatusColor('enabled')
      const disabledColor = getAppStatusColor('disabled')

      const colors = [activeColor, enabledColor, disabledColor]
      const uniqueColors = new Set(colors)
      expect(uniqueColors.size).toBe(3)
    })

    it('returns consistent colors', () => {
      const color1 = getAppStatusColor('active')
      const color2 = getAppStatusColor('active')

      expect(color1).toBe(color2)
    })
  })

  describe('getConnectionStatusLabel Function', () => {
    it('returns Spanish label for connected status', () => {
      const label = getConnectionStatusLabel('connected')

      expect(label).toMatch(/conectado/i)
    })

    it('returns Spanish label for connecting status', () => {
      const label = getConnectionStatusLabel('connecting')

      expect(label).toMatch(/conectando/i)
    })

    it('returns Spanish label for disconnected status', () => {
      const label = getConnectionStatusLabel('disconnected')

      expect(label).toMatch(/desconectado/i)
    })

    it('returns human-readable text', () => {
      const labels = [
        getConnectionStatusLabel('connected'),
        getConnectionStatusLabel('connecting'),
        getConnectionStatusLabel('disconnected'),
      ]

      labels.forEach(label => {
        expect(typeof label).toBe('string')
        expect(label.length).toBeGreaterThan(0)
      })
    })

    it('returns consistent labels', () => {
      const label1 = getConnectionStatusLabel('connected')
      const label2 = getConnectionStatusLabel('connected')

      expect(label1).toBe(label2)
    })
  })

  describe('filterAppsByStatus Function', () => {
    it('filters apps by active status', () => {
      const status = createSystemStatus({
        availableApps: [
          {
            id: 'ur-p',
            name: 'UR-P',
            status: 'active',
            borderColor: '#8b5cf6',
          },
          {
            id: 'agent666',
            name: 'Agent666',
            status: 'enabled',
            borderColor: '#eab308',
          },
        ],
      })

      const activeApps = filterAppsByStatus(status.availableApps, 'active')

      expect(activeApps).toHaveLength(1)
      expect(activeApps[0].id).toBe('ur-p')
    })

    it('filters apps by enabled status', () => {
      const status = createSystemStatus({
        availableApps: [
          {
            id: 'ur-p',
            name: 'UR-P',
            status: 'active',
            borderColor: '#8b5cf6',
          },
          {
            id: 'agent666',
            name: 'Agent666',
            status: 'enabled',
            borderColor: '#eab308',
          },
        ],
      })

      const enabledApps = filterAppsByStatus(status.availableApps, 'enabled')

      expect(enabledApps).toHaveLength(1)
      expect(enabledApps[0].id).toBe('agent666')
    })

    it('filters apps by disabled status', () => {
      const status = createSystemStatus({
        availableApps: [
          {
            id: 'ur-p',
            name: 'UR-P',
            status: 'active',
            borderColor: '#8b5cf6',
          },
          {
            id: 'cli-proxy',
            name: 'CLI Proxy',
            status: 'disabled',
            borderColor: '#ef4444',
          },
        ],
      })

      const disabledApps = filterAppsByStatus(status.availableApps, 'disabled')

      expect(disabledApps).toHaveLength(1)
      expect(disabledApps[0].id).toBe('cli-proxy')
    })

    it('returns empty array when no apps match status', () => {
      const status = createSystemStatus({
        availableApps: [
          {
            id: 'ur-p',
            name: 'UR-P',
            status: 'active',
            borderColor: '#8b5cf6',
          },
        ],
      })

      const disabledApps = filterAppsByStatus(status.availableApps, 'disabled')

      expect(disabledApps).toHaveLength(0)
    })

    it('returns all matching apps when multiple exist', () => {
      const status = createSystemStatus({
        availableApps: [
          {
            id: 'app1',
            name: 'App 1',
            status: 'enabled',
            borderColor: '#eab308',
          },
          {
            id: 'app2',
            name: 'App 2',
            status: 'enabled',
            borderColor: '#eab308',
          },
          {
            id: 'app3',
            name: 'App 3',
            status: 'disabled',
            borderColor: '#ef4444',
          },
        ],
      })

      const enabledApps = filterAppsByStatus(status.availableApps, 'enabled')

      expect(enabledApps).toHaveLength(2)
    })

    it('handles empty app list gracefully', () => {
      const emptyList = filterAppsByStatus([], 'active')

      expect(emptyList).toHaveLength(0)
    })
  })

  describe('isAppAvailable Function', () => {
    it('returns true for active apps', () => {
      const app = {
        id: 'ur-p',
        name: 'UR-P',
        status: 'active' as const,
        borderColor: '#8b5cf6',
      }

      const available = isAppAvailable(app)

      expect(available).toBe(true)
    })

    it('returns true for enabled apps', () => {
      const app = {
        id: 'agent666',
        name: 'Agent666',
        status: 'enabled' as const,
        borderColor: '#eab308',
      }

      const available = isAppAvailable(app)

      expect(available).toBe(true)
    })

    it('returns false for disabled apps', () => {
      const app = {
        id: 'cli-proxy',
        name: 'CLI Proxy',
        status: 'disabled' as const,
        borderColor: '#ef4444',
      }

      const available = isAppAvailable(app)

      expect(available).toBe(false)
    })

    it('correctly identifies all available apps', () => {
      const status = createSystemStatus({
        availableApps: [
          {
            id: 'ur-p',
            name: 'UR-P',
            status: 'active',
            borderColor: '#8b5cf6',
          },
          {
            id: 'agent666',
            name: 'Agent666',
            status: 'enabled',
            borderColor: '#eab308',
          },
          {
            id: 'cli-proxy',
            name: 'CLI Proxy',
            status: 'disabled',
            borderColor: '#ef4444',
          },
        ],
      })

      const availableApps = status.availableApps.filter(isAppAvailable)

      expect(availableApps).toHaveLength(2)
      expect(availableApps.map(a => a.id)).toEqual(['ur-p', 'agent666'])
    })

    it('returns false for unavailable apps', () => {
      const status = createSystemStatus()
      const unavailableApps = status.availableApps.filter(
        app => !isAppAvailable(app)
      )

      expect(unavailableApps.every(app => app.status === 'disabled')).toBe(true)
    })
  })

  describe('Mock Data Consistency', () => {
    it('creates consistent default system status', () => {
      const status1 = createSystemStatus()
      const status2 = createSystemStatus()

      expect(status1.sidecarConnection).toBe(status2.sidecarConnection)
      expect(status1.observedAgentCLI).toBe(status2.observedAgentCLI)
      expect(status1.availableApps).toEqual(status2.availableApps)
    })

    it('all apps have valid IDs', () => {
      const status = createSystemStatus()

      status.availableApps.forEach(app => {
        expect(app.id).toBeDefined()
        expect(app.id.length).toBeGreaterThan(0)
      })
    })

    it('all apps have valid names', () => {
      const status = createSystemStatus()

      status.availableApps.forEach(app => {
        expect(app.name).toBeDefined()
        expect(app.name.length).toBeGreaterThan(0)
      })
    })

    it('all apps have valid status', () => {
      const status = createSystemStatus()

      status.availableApps.forEach(app => {
        expect(['active', 'enabled', 'disabled']).toContain(app.status)
      })
    })

    it('all apps have valid border colors', () => {
      const status = createSystemStatus()

      status.availableApps.forEach(app => {
        expect(app.borderColor).toMatch(/^#[0-9a-f]{6}$/i)
      })
    })

    it('exactly one app is active', () => {
      const status = createSystemStatus()

      const activeApps = status.availableApps.filter(app => app.status === 'active')
      expect(activeApps).toHaveLength(1)
    })

    it('connection status is valid', () => {
      const status = createSystemStatus()

      expect(['connected', 'connecting', 'disconnected']).toContain(
        status.sidecarConnection
      )
    })

    it('observed agent CLI name is valid string', () => {
      const status = createSystemStatus()

      expect(typeof status.observedAgentCLI).toBe('string')
      expect(status.observedAgentCLI.length).toBeGreaterThan(0)
    })
  })

  describe('Mock States for UI Testing', () => {
    it('provides connected state for testing', () => {
      const status = createSystemStatus({
        sidecarConnection: 'connected',
      })

      expect(status.sidecarConnection).toBe('connected')
    })

    it('provides connecting state for testing', () => {
      const status = createSystemStatus({
        sidecarConnection: 'connecting',
      })

      expect(status.sidecarConnection).toBe('connecting')
    })

    it('provides disconnected state for testing', () => {
      const status = createSystemStatus({
        sidecarConnection: 'disconnected',
      })

      expect(status.sidecarConnection).toBe('disconnected')
    })

    it('provides state with all apps available', () => {
      const status = createSystemStatus({
        availableApps: [
          {
            id: 'ur-p',
            name: 'UR-P',
            status: 'active',
            borderColor: '#8b5cf6',
          },
          {
            id: 'agent666',
            name: 'Agent666',
            status: 'enabled',
            borderColor: '#eab308',
          },
          {
            id: 'cli-proxy',
            name: 'CLI Proxy API',
            status: 'enabled',
            borderColor: '#22c55e',
          },
        ],
      })

      expect(status.availableApps).toHaveLength(3)
      expect(filterAppsByStatus(status.availableApps, 'disabled')).toHaveLength(0)
    })

    it('provides state with some apps unavailable', () => {
      const status = createSystemStatus({
        availableApps: [
          {
            id: 'ur-p',
            name: 'UR-P',
            status: 'active',
            borderColor: '#8b5cf6',
          },
          {
            id: 'agent666',
            name: 'Agent666',
            status: 'disabled',
            borderColor: '#ef4444',
          },
        ],
      })

      expect(filterAppsByStatus(status.availableApps, 'disabled')).toHaveLength(1)
    })

    it('provides state with no apps', () => {
      const status = createSystemStatus({
        availableApps: [],
      })

      expect(status.availableApps).toHaveLength(0)
    })

    it('supports rapid status transitions', () => {
      let status = createSystemStatus({
        sidecarConnection: 'disconnected',
      })

      expect(status.sidecarConnection).toBe('disconnected')

      status = createSystemStatus({
        ...status,
        sidecarConnection: 'connecting',
      })

      expect(status.sidecarConnection).toBe('connecting')

      status = createSystemStatus({
        ...status,
        sidecarConnection: 'connected',
      })

      expect(status.sidecarConnection).toBe('connected')
    })
  })

  describe('Integration with Real Scenarios', () => {
    it('simulates app startup scenario', () => {
      // App starts disconnected
      let status = createSystemStatus({
        sidecarConnection: 'disconnected',
        availableApps: [
          {
            id: 'ur-p',
            name: 'UR-P',
            status: 'active',
            borderColor: '#8b5cf6',
          },
        ],
      })

      expect(status.sidecarConnection).toBe('disconnected')

      // App connects
      status = createSystemStatus({
        sidecarConnection: 'connecting',
      })

      expect(status.sidecarConnection).toBe('connecting')

      // Connection established
      status = createSystemStatus({
        sidecarConnection: 'connected',
      })

      expect(status.sidecarConnection).toBe('connected')
    })

    it('simulates app discovery scenario', () => {
      // Initial state with only ur-p
      let status = createSystemStatus({
        availableApps: [
          {
            id: 'ur-p',
            name: 'UR-P',
            status: 'active',
            borderColor: '#8b5cf6',
          },
        ],
      })

      expect(status.availableApps).toHaveLength(1)

      // Agent666 discovered
      status = createSystemStatus({
        availableApps: [
          {
            id: 'ur-p',
            name: 'UR-P',
            status: 'active',
            borderColor: '#8b5cf6',
          },
          {
            id: 'agent666',
            name: 'Agent666',
            status: 'enabled',
            borderColor: '#eab308',
          },
        ],
      })

      expect(status.availableApps).toHaveLength(2)
    })

    it('simulates agent CLI change scenario', () => {
      let status = createSystemStatus({
        observedAgentCLI: 'droid-1',
      })

      expect(status.observedAgentCLI).toBe('droid-1')

      // User switches to different agent
      status = createSystemStatus({
        ...status,
        observedAgentCLI: 'analyzer',
      })

      expect(status.observedAgentCLI).toBe('analyzer')
    })
  })
})
