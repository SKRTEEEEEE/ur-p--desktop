/**
 * LeftSideBar Agent666 Mode - Display Test
 * 
 * Tests that the 7 real repositories are displayed when app is in agent666 mode.
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { LeftSideBar } from './LeftSideBar'
import { useAppStore } from '@/store/app-store'
import { useRepositoryStore } from '@/store/repository-store'
import * as repositoryService from '@/services/repositoryService'
import type { Repository } from '@/types/repository'

// Mock i18n
vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'en' }
  })
}))

describe('LeftSideBar - Agent666 Mode Display', () => {
  const mockRepositories: Repository[] = [
    { id: '1', name: 'rauth-sdk-ts', path: '/path/1', status: 'completed', mode: 'auto', queueCount: 0, githubEnabled: true },
    { id: '2', name: 'rauth-backend-go', path: '/path/2', status: 'completed', mode: 'auto', queueCount: 1, githubEnabled: true },
    { id: '3', name: 'agente666', path: '/path/3', status: 'completed', mode: 'auto', queueCount: 1, githubEnabled: false },
    { id: '4', name: 'github-action-nodejs-template', path: '/path/4', status: 'completed', mode: 'auto', queueCount: 0, githubEnabled: false },
    { id: '5', name: 'autotag-techs', path: '/path/5', status: 'completed', mode: 'auto', queueCount: 1, githubEnabled: false },
    { id: '6', name: 'desktop-tauri', path: '/path/6', status: 'completed', mode: 'auto', queueCount: 3, githubEnabled: true },
    { id: '7', name: 'chess-profile-next', path: '/path/7', status: 'completed', mode: 'auto', queueCount: 1, githubEnabled: true },
  ]

  beforeEach(() => {
    // Reset stores
    useAppStore.setState({ currentApp: 'agent666' })
    useRepositoryStore.setState({ 
      repositories: [],
      selectedRepoId: null,
      filter: 'all',
      sortBy: 'activity'
    })

    // Mock the service to return our test data
    vi.spyOn(repositoryService, 'getRepositories').mockResolvedValue(mockRepositories)
  })

  it('should set app to agent666 mode', () => {
    const state = useAppStore.getState()
    expect(state.currentApp).toBe('agent666')
  })

  it('should render LeftSideBar', () => {
    render(<LeftSideBar />)
    const sidebar = screen.getByTestId('left-sidebar')
    expect(sidebar).toBeInTheDocument()
  })

  it('should call getRepositories when in agent666 mode', async () => {
    const spy = vi.spyOn(repositoryService, 'getRepositories')
    
    render(<LeftSideBar />)
    
    await waitFor(() => {
      expect(spy).toHaveBeenCalled()
    })
  })

  it('should load 7 repositories into store', async () => {
    render(<LeftSideBar />)
    
    await waitFor(() => {
      const repos = useRepositoryStore.getState().repositories
      expect(repos).toHaveLength(7)
    })
  })

  it('should display RepositoryList component', async () => {
    render(<LeftSideBar />)
    
    await waitFor(() => {
      const repoList = screen.queryByTestId('repository-list')
      expect(repoList).toBeInTheDocument()
    })
  })

  it('should display all 7 repository names', async () => {
    render(<LeftSideBar />)
    
    await waitFor(() => {
      expect(screen.getByText('rauth-sdk-ts')).toBeInTheDocument()
      expect(screen.getByText('rauth-backend-go')).toBeInTheDocument()
      expect(screen.getByText('agente666')).toBeInTheDocument()
      expect(screen.getByText('github-action-nodejs-template')).toBeInTheDocument()
      expect(screen.getByText('autotag-techs')).toBeInTheDocument()
      expect(screen.getByText('desktop-tauri')).toBeInTheDocument()
      expect(screen.getByText('chess-profile-next')).toBeInTheDocument()
    }, { timeout: 5000 })
  })

  it('should NOT show empty state', async () => {
    render(<LeftSideBar />)
    
    await waitFor(() => {
      const emptyState = screen.queryByTestId('empty-state')
      expect(emptyState).not.toBeInTheDocument()
    }, { timeout: 5000 })
  })

  it('should show repository count as 7', async () => {
    render(<LeftSideBar />)
    
    await waitFor(() => {
      const count = screen.getByTestId('repository-count')
      expect(count).toHaveTextContent('7 repositories')
    }, { timeout: 5000 })
  })

  it('should render 7 repository items', async () => {
    render(<LeftSideBar />)
    
    await waitFor(() => {
      const items = screen.getAllByTestId(/^repository-item-/)
      expect(items).toHaveLength(7)
    }, { timeout: 5000 })
  })

  it('should auto-select first repository', async () => {
    render(<LeftSideBar />)
    
    await waitFor(() => {
      const selectedId = useRepositoryStore.getState().selectedRepoId
      expect(selectedId).toBe('1') // First repo
    }, { timeout: 5000 })
  })

  it('DEBUGGING: Check store state after load', async () => {
    render(<LeftSideBar />)
    
    await waitFor(() => {
      const state = useRepositoryStore.getState()
      console.log('[TEST DEBUG] Store state:', {
        repoCount: state.repositories.length,
        repos: state.repositories.map(r => r.name),
        filter: state.filter,
        sortBy: state.sortBy,
        selectedId: state.selectedRepoId
      })
      
      expect(state.repositories.length).toBe(7)
    }, { timeout: 5000 })
  })

  it('DEBUGGING: Check if RepositoryList receives data', async () => {
    const { container } = render(<LeftSideBar />)
    
    await waitFor(() => {
      const repoList = container.querySelector('[data-testid="repository-list"]')
      const repoItems = container.querySelectorAll('[data-testid^="repository-item-"]')
      
      console.log('[TEST DEBUG] RepositoryList found:', !!repoList)
      console.log('[TEST DEBUG] Repository items count:', repoItems.length)
      
      if (repoItems.length === 0) {
        const emptyState = container.querySelector('[data-testid="empty-state"]')
        console.log('[TEST DEBUG] Empty state shown:', !!emptyState)
        
        if (emptyState) {
          console.log('[TEST DEBUG] Empty state content:', emptyState.textContent)
        }
      }
      
      expect(repoItems.length).toBe(7)
    }, { timeout: 5000 })
  })
})
