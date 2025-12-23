/**
 * RepositoryList Display Test
 * 
 * Tests that repositories are actually rendered in the DOM.
 */

import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { RepositoryList } from './RepositoryList'
import { useRepositoryStore } from '@/store/repository-store'
import type { Repository } from '@/types/repository'

describe('RepositoryList - Display Test', () => {
  const mockRepositories: Repository[] = [
    {
      id: '1',
      name: 'test-repo-1',
      path: '/path/to/repo1',
      status: 'completed',
      mode: 'auto',
      queueCount: 0,
      githubEnabled: true,
    },
    {
      id: '2',
      name: 'test-repo-2',
      path: '/path/to/repo2',
      status: 'working',
      mode: 'manual',
      queueCount: 3,
      githubEnabled: false,
    },
  ]

  beforeEach(() => {
    // Clear store and set test data
    useRepositoryStore.setState({
      repositories: mockRepositories,
      selectedRepoId: null,
      filter: 'all',
      sortBy: 'activity',
    })
  })

  it('should render the repository list container', () => {
    render(<RepositoryList />)
    
    const list = screen.getByTestId('repository-list')
    expect(list).toBeInTheDocument()
  })

  it('should display repository count', () => {
    render(<RepositoryList />)
    
    const count = screen.getByTestId('repository-count')
    expect(count).toHaveTextContent('2 repositories')
  })

  it('should NOT show empty state when repositories exist', () => {
    render(<RepositoryList />)
    
    const emptyState = screen.queryByTestId('empty-state')
    expect(emptyState).not.toBeInTheDocument()
  })

  it('should render repository items', () => {
    render(<RepositoryList />)
    
    const repo1 = screen.getByText('test-repo-1')
    const repo2 = screen.getByText('test-repo-2')
    
    expect(repo1).toBeInTheDocument()
    expect(repo2).toBeInTheDocument()
  })

  it('should render correct number of repository items', () => {
    render(<RepositoryList />)
    
    const items = screen.getAllByTestId(/^repository-item-/)
    expect(items).toHaveLength(2)
  })

  it('should show empty state when no repositories', () => {
    useRepositoryStore.setState({ repositories: [] })
    
    render(<RepositoryList />)
    
    const emptyState = screen.getByTestId('empty-state')
    expect(emptyState).toBeInTheDocument()
    expect(emptyState).toHaveTextContent('No repositories')
  })

  it('should apply filters correctly', () => {
    useRepositoryStore.setState({
      repositories: mockRepositories,
      filter: 'working',
    })
    
    render(<RepositoryList />)
    
    // Should only show working repos (1 out of 2)
    const repo1 = screen.queryByText('test-repo-1') // completed - should NOT appear
    const repo2 = screen.queryByText('test-repo-2') // working - SHOULD appear
    
    expect(repo1).not.toBeInTheDocument()
    expect(repo2).toBeInTheDocument()
  })

  it('should display all 7 real repositories from backend', () => {
    const realRepos: Repository[] = [
      { id: '1', name: 'rauth-sdk-ts', path: '/path/1', status: 'completed', mode: 'auto', queueCount: 0, githubEnabled: true },
      { id: '2', name: 'rauth-backend-go', path: '/path/2', status: 'completed', mode: 'auto', queueCount: 1, githubEnabled: true },
      { id: '3', name: 'agente666', path: '/path/3', status: 'completed', mode: 'auto', queueCount: 1, githubEnabled: false },
      { id: '4', name: 'github-action-nodejs-template', path: '/path/4', status: 'completed', mode: 'auto', queueCount: 0, githubEnabled: false },
      { id: '5', name: 'autotag-techs', path: '/path/5', status: 'completed', mode: 'auto', queueCount: 1, githubEnabled: false },
      { id: '6', name: 'desktop-tauri', path: '/path/6', status: 'completed', mode: 'auto', queueCount: 3, githubEnabled: true },
      { id: '7', name: 'chess-profile-next', path: '/path/7', status: 'completed', mode: 'auto', queueCount: 1, githubEnabled: true },
    ]
    
    useRepositoryStore.setState({ repositories: realRepos })
    
    render(<RepositoryList />)
    
    const count = screen.getByTestId('repository-count')
    expect(count).toHaveTextContent('7 repositories')
    
    // Check each repo is displayed
    expect(screen.getByText('rauth-sdk-ts')).toBeInTheDocument()
    expect(screen.getByText('rauth-backend-go')).toBeInTheDocument()
    expect(screen.getByText('agente666')).toBeInTheDocument()
    expect(screen.getByText('github-action-nodejs-template')).toBeInTheDocument()
    expect(screen.getByText('autotag-techs')).toBeInTheDocument()
    expect(screen.getByText('desktop-tauri')).toBeInTheDocument()
    expect(screen.getByText('chess-profile-next')).toBeInTheDocument()
  })
})
