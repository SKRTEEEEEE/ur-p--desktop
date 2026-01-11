/**
 * Repository Service
 *
 * Handles repository data retrieval and management.
 * Provides mock data when USE_MOCK is true, otherwise calls real Tauri backend.
 */

import type { Repository, RepositoryStatus } from '@/types/repository'
import { commands, type FrontendRepository } from '@/lib/bindings'

/**
 * Maps FrontendRepository from backend to Repository for UI
 */
function mapFrontendToRepository(frontend: FrontendRepository): Repository {
  return {
    id: frontend.id,
    name: frontend.name,
    path: frontend.path,
    status: frontend.status as RepositoryStatus,
    mode: frontend.mode as 'auto' | 'manual',
    queueCount: frontend.queueCount,
    githubEnabled: frontend.githubEnabled,
    currentTask: frontend.currentTask || undefined,
  }
}

/**
 * Maps Repository from UI to FrontendRepository for backend
 */
function mapRepositoryToFrontend(repo: Repository): FrontendRepository {
  return {
    id: repo.id,
    name: repo.name,
    path: repo.path,
    status: repo.status,
    mode: repo.mode,
    queueCount: repo.queueCount,
    githubEnabled: repo.githubEnabled,
    currentTask: repo.currentTask || null,
  }
}

/**
 * Get all repositories
 *
 * @returns Promise resolving to array of repositories
 * @example
 * ```typescript
 * const repos = await getRepositories()
 * console.log(`Found ${repos.length} repositories`)
 * ```
 */
export async function getRepositories(): Promise<Repository[]> {
  console.log('[repositoryService] Loading repositories from Tauri backend...')
  
  // Load from real Tauri backend
  const result = await commands.loadRepositories()
  
  console.log('[repositoryService] Tauri command result:', result)
  
  if (result.status === 'error') {
    console.error('[repositoryService] Failed to load repositories:', result.error)
    return []
  }
  
  console.log('[repositoryService] Loaded', result.data.length, 'repositories from backend')
  const mapped = result.data.map(mapFrontendToRepository)
  console.log('[repositoryService] Mapped repositories:', mapped)
  
  return mapped
}

/**
 * Get repository by ID
 *
 * @param id - Repository ID
 * @returns Promise resolving to repository or null if not found
 * @example
 * ```typescript
 * const repo = await getRepositoryById('repo-1')
 * if (repo) {
 *   console.log(`Found: ${repo.name}`)
 * }
 * ```
 */
export async function getRepositoryById(
  id: string
): Promise<Repository | null> {
  const repositories = await getRepositories();
  return repositories.find(r => r.id === id) || null;
}

/**
 * Get currently working repository
 *
 * @returns Promise resolving to working repository or null if none working
 * @example
 * ```typescript
 * const working = await getWorkingRepository()
 * if (working) {
 *   console.log(`Working: ${working.name}`)
 * }
 * ```
 */
export async function getWorkingRepository(): Promise<Repository | null> {
  const repositories = await getRepositories();
  return repositories.find(r => r.status === 'working') || null;
}

/**
 * Get repositories by status
 *
 * @param status - Repository status to filter by
 * @returns Promise resolving to array of repositories with given status
 * @example
 * ```typescript
 * const pendingRepos = await getRepositoriesByStatus('pending')
 * console.log(`${pendingRepos.length} pending repositories`)
 * ```
 */
export async function getRepositoriesByStatus(
  status: RepositoryStatus
): Promise<Repository[]> {
  const repositories = await getRepositories();
  return repositories.filter(r => r.status === status);
}

/**
 * Select a repository by ID
 *
 * @param repositoryId - ID of the repository to select
 * @returns Promise resolving to the selected repository or null if not found
 * @example
 * ```typescript
 * const repo = await selectRepository('repo-1')
 * if (repo) {
 *   console.log(`Selected: ${repo.name}`)
 * } else {
 *   console.error('Repository not found')
 * }
 * ```
 */
export async function selectRepository(
  repositoryId: string
): Promise<Repository | null> {
  // Call real Tauri backend
  const result = await commands.selectRepository(repositoryId)
  
  if (result.status === 'error') {
    console.error('Failed to select repository:', result.error)
    return null
  }
  
  // Find and return the selected repository
  const repos = await getRepositories()
  return repos.find(r => r.id === repositoryId) || null
}



/**
 * Update repository status
 *
 * @param id - Repository ID
 * @param status - New status
 * @returns Promise resolving to updated repository or null if not found
 * @example
 * ```typescript
 * const updated = await updateRepositoryStatus('repo-1', 'working')
 * if (updated) {
 *   console.log(`Updated ${updated.name} to ${updated.status}`)
 * }
 * ```
 */
export async function updateRepositoryStatus(
  id: string,
  status: RepositoryStatus
): Promise<Repository | null> {
  // Get all repositories
  const allRepos = await getRepositories();
  const repoToUpdate = allRepos.find(r => r.id === id);
  
  if (!repoToUpdate) {
    return null;
  }
  
  // Create updated repository object
  const updatedRepo = { ...repoToUpdate, status };
  
  // Update the repository list by replacing the specific repository
  const updatedRepos = allRepos.map(repo => 
    repo.id === id ? { ...repo, status } : repo
  );
  
  // Save the updated repositories back to the backend
  try {
    await commands.saveRepositories(updatedRepos.map(repo => ({
      id: repo.id,
      name: repo.name,
      path: repo.path,
      status: repo.status,
      mode: repo.mode,
      queueCount: repo.queueCount,
      githubEnabled: repo.githubEnabled,
      currentTask: repo.currentTask || null
    })));
    
    return updatedRepo;
  } catch (error) {
    console.error('Failed to update repository status:', error);
    return null;
  }
}
