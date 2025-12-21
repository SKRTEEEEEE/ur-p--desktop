import { describe, it, expect } from 'vitest'
import type { SystemStatus, AppInfo, SystemStats } from '@/types/system-status'

describe('System Status Types', () => {
  describe('SystemStatus interface', () => {
    it('has required fields', () => {
      const status: SystemStatus = {
        sidecarConnection: 'connected',
        observedAgentCLI: 'agent-1',
        availableApps: [],
        timestamp: new Date(),
      }

      expect(status.sidecarConnection).toBe('connected')
      expect(status.observedAgentCLI).toBe('agent-1')
      expect(status.availableApps).toEqual([])
      expect(status.timestamp).toBeInstanceOf(Date)
    })
  })

  describe('SidecarConnectionStatus type', () => {
    it('supports connected status', () => {
      const status: SidecarConnectionStatus = 'connected'
      expect(status).toBe('connected')
    })

    it('supports disconnected status', () => {
      const status: SidecarConnectionStatus = 'disconnected'
      expect(status).toBe('disconnected')
    })

    it('supports connecting status', () => {
      const status: SidecarConnectionStatus = 'connecting'
      expect(status).toBe('connecting')
    })
  })

  describe('AppStatus type', () => {
    it('supports active app status', () => {
      const status: AppStatus = 'active'
      expect(status).toBe('active')
    })

    it('supports enabled app status', () => {
      const status: AppStatus = 'enabled'
      expect(status).toBe('enabled')
    })

    it('supports disabled app status', () => {
      const status: AppStatus = 'disabled'
      expect(status).toBe('disabled')
    })
  })

  describe('AppInfo interface', () => {
    it('has required properties', () => {
      const app: AppInfo = {
        id: 'app-1',
        name: 'Editor',
        status: 'active',
        borderColor: '#22c55e',
      }

      expect(app.id).toBe('app-1')
      expect(app.name).toBe('Editor')
      expect(app.status).toBe('active')
      expect(app.borderColor).toBe('#22c55e')
    })
  })

  describe('SystemStats interface', () => {
    it('has statistics fields', () => {
      const stats: SystemStats = {
        sessionsObserved: 42,
        predictionsToday: 156,
        accuracyPercent: 87.5,
      }

      expect(stats.sessionsObserved).toBe(42)
      expect(stats.predictionsToday).toBe(156)
      expect(stats.accuracyPercent).toBe(87.5)
    })
  })

  describe('Connection status values', () => {
    it('represents connected state', () => {
      const status: SystemStatus = {
        sidecarConnection: 'connected',
        observedAgentCLI: 'agent-1',
        availableApps: [],
        timestamp: new Date(),
      }

      expect(status.sidecarConnection).toBe('connected')
    })

    it('represents disconnected state', () => {
      const status: SystemStatus = {
        sidecarConnection: 'disconnected',
        observedAgentCLI: 'agent-1',
        availableApps: [],
        timestamp: new Date(),
      }

      expect(status.sidecarConnection).toBe('disconnected')
    })

    it('represents connecting state', () => {
      const status: SystemStatus = {
        sidecarConnection: 'connecting',
        observedAgentCLI: 'agent-1',
        availableApps: [],
        timestamp: new Date(),
      }

      expect(status.sidecarConnection).toBe('connecting')
    })
  })

  describe('App collection', () => {
    it('holds multiple apps', () => {
      const status: SystemStatus = {
        sidecarConnection: 'connected',
        observedAgentCLI: 'agent-1',
        availableApps: [
          { id: 'app-1', name: 'Editor', status: 'active', borderColor: '#888' },
          { id: 'app-2', name: 'Terminal', status: 'enabled', borderColor: '#22c55e' },
        ],
        timestamp: new Date(),
      }

      expect(status.availableApps).toHaveLength(2)
      expect(status.availableApps[0].name).toBe('Editor')
    })
  })

  describe('Statistics fields', () => {
    it('tracks sessions observed', () => {
      const stats: SystemStats = {
        sessionsObserved: 42,
        predictionsToday: 0,
        accuracyPercent: 0,
      }

      expect(stats.sessionsObserved).toBe(42)
    })

    it('tracks predictions made today', () => {
      const stats: SystemStats = {
        sessionsObserved: 0,
        predictionsToday: 156,
        accuracyPercent: 0,
      }

      expect(stats.predictionsToday).toBe(156)
    })

    it('tracks accuracy percentage', () => {
      const stats: SystemStats = {
        sessionsObserved: 0,
        predictionsToday: 0,
        accuracyPercent: 87.5,
      }

      expect(stats.accuracyPercent).toBe(87.5)
    })
  })
})
