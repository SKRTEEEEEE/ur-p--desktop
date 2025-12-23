/**
 * Repository Service - Backend Data Integration Test
 * 
 * Tests that real data arrives from Agent666 backend via Tauri commands.
 * This test verifies the data layer (service → Tauri → backend).
 */

import { describe, it, expect, beforeAll } from 'vitest'
import { getRepositories } from './repositoryService'
import { USE_MOCK } from './types'

describe('Repository Service - Backend Data Arrival', () => {
  beforeAll(() => {
    console.log('\n========================================')
    console.log('TEST: Repository Backend Data Arrival')
    console.log('========================================')
    console.log('USE_MOCK flag:', USE_MOCK)
    console.log('Expected: false (real backend)\n')
  })

  it('should have USE_MOCK disabled', () => {
    expect(USE_MOCK).toBe(false)
  })

  it('should load repositories from real Agent666 backend', async () => {
    console.log('[Test] Calling getRepositories()...')
    
    const repos = await getRepositories()
    
    console.log('[Test] Received repositories:', repos.length)
    console.log('[Test] Repository data:')
    repos.forEach((repo, index) => {
      console.log(`\n  [${index + 1}] ${repo.name}`)
      console.log(`      ID: ${repo.id}`)
      console.log(`      Path: ${repo.path}`)
      console.log(`      Status: ${repo.status}`)
      console.log(`      Mode: ${repo.mode}`)
      console.log(`      Queue Count: ${repo.queueCount}`)
      console.log(`      GitHub Enabled: ${repo.githubEnabled}`)
      if (repo.currentTask) {
        console.log(`      Current Task: ${repo.currentTask.title}`)
      }
    })

    // Backend has 7 repositories according to .agent666rc.json
    expect(repos).toBeDefined()
    expect(Array.isArray(repos)).toBe(true)
    expect(repos.length).toBe(7)
  })

  it('should return correct repository structure', async () => {
    const repos = await getRepositories()
    
    expect(repos.length).toBeGreaterThan(0)
    
    const firstRepo = repos[0]
    
    // Verify structure
    expect(firstRepo).toHaveProperty('id')
    expect(firstRepo).toHaveProperty('name')
    expect(firstRepo).toHaveProperty('path')
    expect(firstRepo).toHaveProperty('status')
    expect(firstRepo).toHaveProperty('mode')
    expect(firstRepo).toHaveProperty('queueCount')
    expect(firstRepo).toHaveProperty('githubEnabled')
    
    // Verify types
    expect(typeof firstRepo.id).toBe('string')
    expect(typeof firstRepo.name).toBe('string')
    expect(typeof firstRepo.path).toBe('string')
    expect(typeof firstRepo.status).toBe('string')
    expect(typeof firstRepo.mode).toBe('string')
    expect(typeof firstRepo.queueCount).toBe('number')
    expect(typeof firstRepo.githubEnabled).toBe('boolean')
    
    console.log('\n[Test] ✓ Repository structure is correct')
  })

  it('should load specific repositories from backend', async () => {
    const repos = await getRepositories()
    
    // Expected repositories from .agent666rc.json
    const expectedNames = [
      'rauth-sdk-ts',
      'rauth-backend-go',
      'agente666',
      'github-action-nodejs-template',
      'autotag-techs',
      'desktop-tauri',
      'chess-profile-next'
    ]
    
    const repoNames = repos.map(r => r.name)
    
    console.log('\n[Test] Expected repositories:', expectedNames)
    console.log('[Test] Received repositories:', repoNames)
    
    expectedNames.forEach(name => {
      expect(repoNames).toContain(name)
    })
    
    console.log('[Test] ✓ All expected repositories are present')
  })

  it('should have correct queue counts from backend', async () => {
    const repos = await getRepositories()
    
    // Find repositories with queues according to .agent666rc.json
    const rauthBackend = repos.find(r => r.name === 'rauth-backend-go')
    const agente666 = repos.find(r => r.name === 'agente666')
    const desktopTauri = repos.find(r => r.name === 'desktop-tauri')
    
    if (rauthBackend) {
      console.log('\n[Test] rauth-backend-go queue count:', rauthBackend.queueCount)
      expect(rauthBackend.queueCount).toBe(1) // 1 in manualQueue
    }
    
    if (agente666) {
      console.log('[Test] agente666 queue count:', agente666.queueCount)
      expect(agente666.queueCount).toBe(1) // 1 in checkoutQueue
    }
    
    if (desktopTauri) {
      console.log('[Test] desktop-tauri queue count:', desktopTauri.queueCount)
      expect(desktopTauri.queueCount).toBe(3) // 3 in manualQueue
    }
    
    console.log('[Test] ✓ Queue counts match backend data')
  })

  it('should have all repositories with completed status', async () => {
    const repos = await getRepositories()
    
    repos.forEach(repo => {
      console.log(`[Test] ${repo.name} status: ${repo.status}`)
      expect(repo.status).toBe('completed')
    })
    
    console.log('[Test] ✓ All repositories have completed status')
  })

  it('should have all repositories in auto mode', async () => {
    const repos = await getRepositories()
    
    repos.forEach(repo => {
      console.log(`[Test] ${repo.name} mode: ${repo.mode}`)
      expect(repo.mode).toBe('auto')
    })
    
    console.log('[Test] ✓ All repositories are in auto mode')
  })

  it('should map GitHub enabled flag correctly', async () => {
    const repos = await getRepositories()
    
    // According to .agent666rc.json:
    // - rauth-sdk-ts: githubEnabled = true
    // - desktop-tauri: githubEnabled = true
    // - chess-profile-next: githubEnabled = true
    // - agente666: githubEnabled = false
    
    const rauthSdk = repos.find(r => r.name === 'rauth-sdk-ts')
    const desktopTauri = repos.find(r => r.name === 'desktop-tauri')
    const agente666 = repos.find(r => r.name === 'agente666')
    
    if (rauthSdk) {
      console.log(`\n[Test] ${rauthSdk.name} GitHub enabled:`, rauthSdk.githubEnabled)
      expect(rauthSdk.githubEnabled).toBe(true)
    }
    
    if (desktopTauri) {
      console.log(`[Test] ${desktopTauri.name} GitHub enabled:`, desktopTauri.githubEnabled)
      expect(desktopTauri.githubEnabled).toBe(true)
    }
    
    if (agente666) {
      console.log(`[Test] ${agente666.name} GitHub enabled:`, agente666.githubEnabled)
      expect(agente666.githubEnabled).toBe(false)
    }
    
    console.log('[Test] ✓ GitHub enabled flags mapped correctly')
  })
})
