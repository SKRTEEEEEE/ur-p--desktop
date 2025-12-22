/**
 * Mock repository data for Agent666 Centro de Control
 *
 * Provides realistic test data for UI development and testing.
 */

import type { Repository } from '@/types/repository'

/**
 * Mock repositories with diverse states and configurations
 */
export const MOCK_REPOSITORIES: Repository[] = [
  {
    id: 'repo-1',
    name: 'agent666-core',
    path: '/home/user/projects/agent666-core',
    status: 'working',
    mode: 'auto',
    currentTask: {
      id: 'task-1',
      title: 'Refactor command parser module',
    },
    queueCount: 3,
    githubEnabled: true,
  },
  {
    id: 'repo-2',
    name: 'ur-p-desktop',
    path: '/home/user/projects/ur-p/apps/desktop-tauri',
    status: 'pending',
    mode: 'auto',
    queueCount: 5,
    githubEnabled: true,
  },
  {
    id: 'repo-3',
    name: 'personal-website',
    path: '/home/user/projects/personal-website',
    status: 'idle',
    mode: 'manual',
    queueCount: 0,
    githubEnabled: false,
  },
  {
    id: 'repo-4',
    name: 'ml-experiments',
    path: '/home/user/projects/ml-experiments',
    status: 'error',
    mode: 'auto',
    queueCount: 1,
    githubEnabled: true,
  },
  {
    id: 'repo-5',
    name: 'api-server',
    path: '/home/user/projects/api-server',
    status: 'idle',
    mode: 'auto',
    queueCount: 0,
    githubEnabled: true,
  },
  {
    id: 'repo-6',
    name: 'data-pipeline',
    path: '/home/user/projects/data-pipeline',
    status: 'pending',
    mode: 'manual',
    queueCount: 2,
    githubEnabled: false,
  },
  {
    id: 'repo-7',
    name: 'mobile-app',
    path: '/home/user/projects/mobile-app',
    status: 'working',
    mode: 'auto',
    currentTask: {
      id: 'task-2',
      title: 'Implement authentication flow with OAuth2',
    },
    queueCount: 7,
    githubEnabled: true,
  },
  {
    id: 'repo-8',
    name: 'docs-site',
    path: '/home/user/projects/docs-site',
    status: 'idle',
    mode: 'auto',
    queueCount: 0,
    githubEnabled: false,
  },
]

// Export as mockRepositories for consistency with other mock files
export const mockRepositories = MOCK_REPOSITORIES

/**
 * Get a mock repository by ID
 * @param id Repository ID
 * @returns Repository or undefined if not found
 */
export function getMockRepositoryById(id: string): Repository | undefined {
  return MOCK_REPOSITORIES.find(r => r.id === id)
}

/**
 * Get mock repositories by status
 * @param status Repository status to filter by
 * @returns Array of repositories with the given status
 */
export function getMockRepositoriesByStatus(
  status: Repository['status']
): Repository[] {
  return MOCK_REPOSITORIES.filter(r => r.status === status)
}

/**
 * Get mock repositories by mode
 * @param mode Repository mode to filter by
 * @returns Array of repositories with the given mode
 */
export function getMockRepositoriesByMode(
  mode: Repository['mode']
): Repository[] {
  return MOCK_REPOSITORIES.filter(r => r.mode === mode)
}

/**
 * Get mock repositories with GitHub enabled
 * @returns Array of repositories with GitHub integration enabled
 */
export function getMockRepositoriesWithGitHub(): Repository[] {
  return MOCK_REPOSITORIES.filter(r => r.githubEnabled)
}

/**
 * Get mock repositories with queued tasks
 * @returns Array of repositories that have tasks in queue
 */
export function getMockRepositoriesWithQueue(): Repository[] {
  return MOCK_REPOSITORIES.filter(r => r.queueCount > 0)
}
