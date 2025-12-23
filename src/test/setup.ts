import '@testing-library/jest-dom'
import { vi } from 'vitest'

// Mock matchMedia for tests
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(), // deprecated
    removeListener: vi.fn(), // deprecated
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
})

// Mock ResizeObserver for tests (used by resizable panels and command palette)
global.ResizeObserver = class ResizeObserver {
  observe() {
    // Mock implementation
  }
  unobserve() {
    // Mock implementation
  }
  disconnect() {
    // Mock implementation
  }
}

// Mock Tauri APIs for tests
vi.mock('@tauri-apps/api/event', () => ({
  listen: vi.fn().mockResolvedValue(() => {
    // Mock unlisten function
  }),
}))

vi.mock('@tauri-apps/plugin-updater', () => ({
  check: vi.fn().mockResolvedValue(null),
}))

// Mock typed Tauri bindings (tauri-specta generated)
vi.mock('@/lib/tauri-bindings', () => ({
  commands: {
    greet: vi.fn().mockResolvedValue('Hello, test!'),
    // TDD Green: ping command is now implemented in Rust
    ping: vi.fn().mockResolvedValue({ status: 'ok', data: 'pong' }),
    // TDD Red: sidecar_ping command is NOT implemented yet
    // This mock defines the expected behavior for when it IS implemented
    sidecarPing: vi.fn().mockResolvedValue({ status: 'ok', data: 'pong' }),
    loadPreferences: vi
      .fn()
      .mockResolvedValue({ status: 'ok', data: { theme: 'system' } }),
    savePreferences: vi.fn().mockResolvedValue({ status: 'ok', data: null }),
    sendNativeNotification: vi
      .fn()
      .mockResolvedValue({ status: 'ok', data: null }),
    saveEmergencyData: vi.fn().mockResolvedValue({ status: 'ok', data: null }),
    loadEmergencyData: vi.fn().mockResolvedValue({ status: 'ok', data: null }),
    cleanupOldRecoveryFiles: vi
      .fn()
      .mockResolvedValue({ status: 'ok', data: 0 }),
    // TDD Red: Repository backend commands (task 6.3)
    // These mocks define expected behavior for Tauri commands that will be implemented in Rust
    loadRepositories: vi
      .fn()
      .mockResolvedValue({ status: 'ok', data: [] }),
    saveRepositories: vi
      .fn()
      .mockResolvedValue({ status: 'ok', data: null }),
    selectRepository: vi
      .fn()
      .mockResolvedValue({ status: 'error', data: null }),
    getRepositoryConfig: vi
      .fn()
      .mockResolvedValue({ status: 'error', data: null }),
    watchRepositories: vi
      .fn()
      .mockImplementation(() => () => {}),
  },
  unwrapResult: vi.fn((result: { status: string; data?: unknown }) => {
    if (result.status === 'ok') return result.data
    throw result
  }),
}))
