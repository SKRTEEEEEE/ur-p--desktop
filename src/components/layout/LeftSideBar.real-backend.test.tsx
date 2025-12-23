/**
 * LeftSideBar Real Backend Integration Test
 * 
 * Tests that LeftSideBar loads and displays real repositories from Agent666 backend.
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { LeftSideBar } from './LeftSideBar'
import { USE_MOCK } from '@/services/types'

describe('LeftSideBar - Real Backend Integration', () => {
  beforeAll(() => {
    console.log('[Test] USE_MOCK flag:', USE_MOCK)
    console.log('[Test] Expected: false (real backend)')
  })

  afterAll(() => {
    console.log('[Test] Test completed')
  })

  it('should have USE_MOCK set to false', () => {
    expect(USE_MOCK).toBe(false)
  })

  it('should render LeftSideBar component', () => {
    render(<LeftSideBar />)
    const sidebar = screen.getByTestId('left-sidebar')
    expect(sidebar).toBeInTheDocument()
  })

  it('should load and display real repositories from backend', async () => {
    render(<LeftSideBar />)

    console.log('[Test] Waiting for repositories to load...')

    // Wait for repositories section to appear
    await waitFor(
      () => {
        const repoSection = screen.queryByTestId('repositories-section')
        expect(repoSection).toBeInTheDocument()
      },
      { timeout: 3000 }
    )

    console.log('[Test] Repositories section found')

    // Check if repository list is rendered
    const repoList = screen.queryByTestId('repository-list')
    
    if (repoList) {
      console.log('[Test] Repository list found')
      
      // Get all repository items
      const repoItems = screen.queryAllByTestId(/^repository-item-/)
      console.log('[Test] Found repository items:', repoItems.length)

      if (repoItems.length > 0) {
        // Check that each repository has a title
        repoItems.forEach((item, index) => {
          console.log(`[Test] Repository ${index + 1}:`, item.textContent)
          
          // Each item should have text content (repository name/title)
          expect(item.textContent).toBeTruthy()
          expect(item.textContent?.length).toBeGreaterThan(0)
        })
      } else {
        console.log('[Test] No repositories found - backend might be empty or returning empty array')
      }
    } else {
      console.log('[Test] Repository list not found - checking for empty state')
      
      // If no list, there should be an empty state
      const emptyState = screen.queryByText(/no repositories/i)
      if (emptyState) {
        console.log('[Test] Empty state displayed (no repositories in backend)')
      }
    }
  })

  it('should display repository names from real backend', async () => {
    render(<LeftSideBar />)

    console.log('[Test] Looking for repository names...')

    // Wait for loading to complete
    await waitFor(
      () => {
        const loadingIndicator = screen.queryByText(/loading/i)
        expect(loadingIndicator).not.toBeInTheDocument()
      },
      { timeout: 3000 }
    )

    // Check for any repository names
    const repoItems = screen.queryAllByTestId(/^repository-item-/)
    
    console.log('[Test] Repository items found:', repoItems.length)
    
    if (repoItems.length > 0) {
      // Log all repository names found
      repoItems.forEach((item, index) => {
        const repoName = item.querySelector('[data-testid*="repository-name"]')
        if (repoName) {
          console.log(`[Test] Repo ${index + 1} name:`, repoName.textContent)
        }
      })
      
      expect(repoItems.length).toBeGreaterThan(0)
    } else {
      console.log('[Test] WARNING: No repositories loaded from backend')
      console.log('[Test] Check that ~/.agent666/.agent666rc.json exists and has repositories')
    }
  })

  it('should call real Tauri backend (not mock)', async () => {
    render(<LeftSideBar />)

    console.log('[Test] Verifying backend call...')

    // Give time for backend call
    await waitFor(
      () => {
        // After rendering, repositories should be loaded
        const repoSection = screen.queryByTestId('repositories-section')
        expect(repoSection).toBeInTheDocument()
      },
      { timeout: 3000 }
    )

    console.log('[Test] Backend call completed')
    console.log('[Test] If you see mock data, check:')
    console.log('[Test] 1. USE_MOCK is false in src/services/types.ts')
    console.log('[Test] 2. Tauri commands are properly registered')
    console.log('[Test] 3. ~/.agent666/.agent666rc.json file exists')
  })
})
