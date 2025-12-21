/**
 * Mock session data for testing and development
 */

import type { Session, SessionStatus } from '@/types/session'

/**
 * Realistic CLI command titles
 */
const CLI_COMMANDS = [
  'npm install @radix-ui/react-dialog',
  'git commit -m "feat: add session panel"',
  'npm run test -- --coverage',
  'cargo build --release',
  'npm run tauri dev',
  'git push origin main',
  'npm run lint:fix',
  'git status',
  'npm run build',
  'cargo clippy -- -D warnings',
  'git diff HEAD~1',
  'npm run format',
  'cargo test --all-features',
  'git log --oneline -10',
  'npm run typecheck',
]

/**
 * Generate mock sessions
 * @param count Number of sessions to generate
 * @param options Generation options
 * @returns Array of mock sessions
 */
export function generateMockSessions(
  count: number = 10,
  options: {
    includeActive?: boolean
    seed?: number
  } = {}
): Session[] {
  const { includeActive = true, seed } = options
  const sessions: Session[] = []
  const now = new Date()

  // Use seed for reproducible data
  let randomIndex = seed || 0

  const getRandomCommand = () => {
    const cmd = CLI_COMMANDS[randomIndex % CLI_COMMANDS.length]
    randomIndex++
    return cmd
  }

  const getRandomStatus = (index: number): SessionStatus => {
    if (includeActive && index === 0) return 'active'

    const statuses: SessionStatus[] = [
      'completed',
      'evaluated',
      'pending',
      'error',
    ]
    return statuses[randomIndex++ % statuses.length]
  }

  const getRandomDuration = (): number => {
    // Random duration between 5 seconds and 10 minutes
    return Math.floor(Math.random() * (600000 - 5000) + 5000)
  }

  const getRandomTimeAgo = (index: number): Date => {
    // Newer sessions first
    const minutesAgo = index * 15 + Math.floor(Math.random() * 10)
    return new Date(now.getTime() - minutesAgo * 60000)
  }

  for (let i = 0; i < count; i++) {
    const status = getRandomStatus(i)
    const startTime = getRandomTimeAgo(i)
    const duration = getRandomDuration()
    const hasAgent666Config = i % 3 === 0 // Every 3rd session has Agent666

    const session: Session = {
      id: `session-${i + 1}`,
      title: getRandomCommand(),
      status,
      startTime,
      hasAgent666Config,
    }

    // Add endTime and duration for completed sessions
    if (status !== 'active' && status !== 'pending') {
      session.endTime = new Date(startTime.getTime() + duration)
      session.duration = duration
    }

    sessions.push(session)
  }

  return sessions
}

/**
 * Default mock sessions (5-10 sessions)
 */
export const mockSessions: Session[] = generateMockSessions(7, {
  includeActive: true,
})

/**
 * Single active session for testing
 */
export const mockActiveSession: Session = {
  id: 'session-active-1',
  title: 'npm run tauri dev',
  status: 'active',
  startTime: new Date(Date.now() - 120000), // 2 minutes ago
  hasAgent666Config: true,
}

/**
 * Completed sessions only
 */
export const mockCompletedSessions: Session[] = mockSessions.filter(
  s => s.status === 'completed' || s.status === 'evaluated'
)

/**
 * Single error session
 */
export const mockErrorSession: Session = {
  id: 'session-error-1',
  title: 'npm run build',
  status: 'error',
  startTime: new Date(Date.now() - 300000), // 5 minutes ago
  endTime: new Date(Date.now() - 240000), // Ended 4 minutes ago
  duration: 60000, // 1 minute duration
  hasAgent666Config: false,
}

/**
 * Single pending session
 */
export const mockPendingSession: Session = {
  id: 'session-pending-1',
  title: 'cargo build --release',
  status: 'pending',
  startTime: new Date(), // Now
  hasAgent666Config: true,
}

/**
 * Agent666 configured sessions only
 */
export const mockAgent666Sessions: Session[] = mockSessions.filter(
  s => s.hasAgent666Config
)

/**
 * Get mock session by ID
 */
export function getMockSessionById(id: string): Session | undefined {
  return mockSessions.find(s => s.id === id)
}

/**
 * Get mock sessions by status
 */
export function getMockSessionsByStatus(status: SessionStatus): Session[] {
  return mockSessions.filter(s => s.status === status)
}
