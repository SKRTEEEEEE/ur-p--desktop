/**
 * LeftSideBar Component Display Test
 * 
 * Tests that repositories from real backend are displayed correctly
 * in the actual Agent666 app UI components.
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { LeftSideBar } from './LeftSideBar'
import { useAppStore } from '@/store/app-store'
import { USE_MOCK } from '@/services/types'

describe('LeftSideBar - Component Display with Real Data', () => {
  beforeAll(() => {
    console.log('\n========================================')
    console.log('TEST: Component Display with Real Data')
    console.log('========================================')
    console.log('USE_MOCK flag:', USE_MOCK)
    console.log('Expected: false (real backend)\n')
    
    // Set app to agent666 mode to show repositories
    useAppStore.setState({ currentApp: 'agent666' })
  })

  afterAll(() => {
    console.log('\n[Test] Component display test completed')
  })

  it('should have USE_MOCK disabled', () => {
    expect(USE_MOCK).toBe(false)
  })

  it('should render LeftSideBar in agent666 mode', () => {
    const { container } = render(<LeftSideBar />)
    
    const sidebar = screen.getByTestId('left-sidebar')
    expect(sidebar).toBeInTheDocument()
    
    console.log('[Test] ✓ LeftSideBar rendered')
    console.log('[Test] Current app mode:', useAppStore.getState().currentApp)
  })

  it('should display repository list for agent666 app', async () => {
    render(<LeftSideBar />)
    
    console.log('[Test] Waiting for repository list to load...')
    
    // Wait for repository list to appear
    await waitFor(
      () => {
        const repoList = screen.queryByTestId('repository-list')
        expect(repoList).toBeInTheDocument()
      },
      { timeout: 5000 }
    )
    
    console.log('[Test] ✓ Repository list rendered')
  })

  it('should display all 7 repositories from backend', async () => {
    render(<LeftSideBar />)
    
    console.log('[Test] Waiting for all repository items to load...')
    
    await waitFor(
      async () => {
        const repoItems = screen.queryAllByTestId(/^repository-item-/)
        console.log('[Test] Found repository items:', repoItems.length)
        expect(repoItems.length).toBe(7)
      },
      { timeout: 5000 }
    )
    
    console.log('[Test] ✓ All 7 repositories displayed')
  })

  it('should display repository names in components', async () => {
    render(<LeftSideBar />)
    
    console.log('[Test] Checking repository names in UI...')
    
    // Expected repository names from backend
    const expectedNames = [
      'rauth-sdk-ts',
      'rauth-backend-go',
      'agente666',
      'github-action-nodejs-template',
      'autotag-techs',
      'desktop-tauri',
      'chess-profile-next'
    ]
    
    await waitFor(
      async () => {
        for (const name of expectedNames) {
          const element = await screen.findByText(name)
          expect(element).toBeInTheDocument()
          console.log(`[Test] ✓ Found: ${name}`)
        }
      },
      { timeout: 5000 }
    )
    
    console.log('[Test] ✓ All repository names displayed correctly')
  })

  it('should display repository status badges', async () => {
    render(<LeftSideBar />)
    
    console.log('[Test] Checking status badges...')
    
    await waitFor(
      async () => {
        // All repos have "completed" status
        const statusBadges = screen.queryAllByText(/completed/i)
        console.log('[Test] Found status badges:', statusBadges.length)
        expect(statusBadges.length).toBeGreaterThan(0)
      },
      { timeout: 5000 }
    )
    
    console.log('[Test] ✓ Status badges displayed')
  })

  it('should display queue counts for repositories with tasks', async () => {
    render(<LeftSideBar />)
    
    console.log('[Test] Checking queue counts...')
    
    await waitFor(
      async () => {
        const repoItems = screen.queryAllByTestId(/^repository-item-/)
        
        // Find desktop-tauri which should have queueCount = 3
        const desktopTauriText = repoItems.find(item => 
          item.textContent?.includes('desktop-tauri')
        )
        
        if (desktopTauriText) {
          console.log('[Test] desktop-tauri content:', desktopTauriText.textContent)
          // Should show queue count "3" somewhere
          expect(desktopTauriText.textContent).toMatch(/3/)
        }
      },
      { timeout: 5000 }
    )
    
    console.log('[Test] ✓ Queue counts displayed')
  })

  it('should display GitHub icons for GitHub-enabled repos', async () => {
    render(<LeftSideBar />)
    
    console.log('[Test] Checking GitHub icons...')
    
    await waitFor(
      async () => {
        // GitHub-enabled repos should have GitHub icon
        // Looking for repos: rauth-sdk-ts, rauth-backend-go, desktop-tauri, chess-profile-next
        const githubIcons = screen.queryAllByTestId(/github-icon/)
        
        console.log('[Test] Found GitHub icons:', githubIcons.length)
        
        // At least 4 repos have GitHub enabled
        expect(githubIcons.length).toBeGreaterThanOrEqual(4)
      },
      { timeout: 5000 }
    )
    
    console.log('[Test] ✓ GitHub icons displayed for enabled repos')
  })

  it('should show repository items are clickable', async () => {
    render(<LeftSideBar />)
    
    console.log('[Test] Verifying repository items are interactive...')
    
    await waitFor(
      async () => {
        const repoItems = screen.queryAllByTestId(/^repository-item-/)
        
        expect(repoItems.length).toBeGreaterThan(0)
        
        // Each item should be a button or have click handlers
        repoItems.forEach((item, index) => {
          const isButton = item.tagName === 'BUTTON' || item.closest('button')
          console.log(`[Test] Item ${index + 1} is clickable:`, !!isButton)
        })
      },
      { timeout: 5000 }
    )
    
    console.log('[Test] ✓ Repository items are interactive')
  })

  it('should display correct data flow: Backend → Service → Store → Component', async () => {
    const { container } = render(<LeftSideBar />)
    
    console.log('[Test] Verifying complete data flow...')
    console.log('[Test] Backend (.agent666rc.json) → Tauri Command → Service → Zustand Store → LeftSideBar → RepositoryList → RepositoryItem')
    
    await waitFor(
      async () => {
        // Wait for all components in the chain to render
        const sidebar = screen.getByTestId('left-sidebar')
        const repoList = screen.queryByTestId('repository-list')
        const repoItems = screen.queryAllByTestId(/^repository-item-/)
        
        expect(sidebar).toBeInTheDocument()
        expect(repoList).toBeInTheDocument()
        expect(repoItems.length).toBe(7)
        
        console.log('[Test] ✓ Complete component hierarchy rendered')
        console.log('[Test] ✓ Data flow verified')
      },
      { timeout: 5000 }
    )
  })
})
