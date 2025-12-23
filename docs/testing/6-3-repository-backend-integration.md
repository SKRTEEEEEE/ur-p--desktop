# Repository Backend Integration Testing (Task 6.3)

## Overview

This document describes the test suite for integrating the desktop app's repository UI with the real Agent666 backend, replacing mock data with real Tauri commands.

## Test Files Generated (TDD Red Pattern)

All tests follow the **TDD Red** pattern - they FAIL until the corresponding implementation is completed in the Rust backend and service layer.

### 1. `src/services/repositoryService.tauri.test.ts`
**Purpose**: Tests for Tauri command integration at the service boundary

**Test Categories**:
- **Load Repositories from Tauri Backend**: Validates that `commands.loadRepositories()` correctly reads from `~/.agent666/.agent666rc.json`
- **Save Repositories**: Tests `commands.saveRepositories()` for persisting changes back to config
- **Select Repository**: Tests `commands.selectRepository()` for updating selection state
- **Get Repository Config**: Tests `commands.getRepositoryConfig()` for reading per-repo settings
- **Watch Repositories**: Tests file watching for real-time updates when config changes externally
- **Error Handling**: Tests timeout, permission, and concurrent access scenarios
- **Performance and Caching**: Tests cache invalidation and performance requirements

**Key Tests**: 27 tests

### 2. `src/services/repositoryService.integration.test.ts`
**Purpose**: Tests for how the repository service integrates with the UI and store layer

**Test Categories**:
- **Service Initialization**: Tests that service loads from real backend on startup
- **Real Backend Data**: Tests that real config file data is correctly loaded and used
- **Real-time Synchronization**: Tests that external changes (from CLI) are reflected in UI
- **Data Persistence**: Tests that selections and status changes persist across app restarts
- **Error Recovery**: Tests fallback behavior when config is missing or corrupted
- **UI Consistency**: Tests that data is consistent across components
- **Debouncing**: Tests that rapid changes don't cause cascading updates

**Key Tests**: 21 tests

### 3. `src/services/repositoryService.tauri-commands.test.ts`
**Purpose**: Tests that define the expected Rust command interface (to be implemented in `src-tauri/src/lib.rs`)

**Test Categories**:
- **load_repositories Command**: Defines what this Rust command should do
- **save_repositories Command**: Tests atomic writes and validation
- **select_repository Command**: Tests persistence of selection
- **get_repository_config Command**: Tests per-repo config reading
- **watch_repositories Event**: Tests file system event emission
- **Error Handling**: Tests edge cases (symlinks, large lists, Unicode, concurrent access)
- **Type Safety**: Tests that Rust validates enum values
- **Performance**: Tests response time requirements

**Key Tests**: 42 tests

## Data Structure Mapping

The tests validate correct mapping between backend and frontend data structures:

### Backend Schema (from `~/.agent666/.agent666rc.json`)
```typescript
{
  version: string
  agentCommand: string
  repositories: [
    {
      id: string
      path: string
      name: string
      status: 'idle' | 'working' | 'pending' | 'error'
      workMode: 'auto' | 'manual'
      githubEnabled: boolean
      checkoutQueue: string[]
      manualQueue: string[]
      currentIssue?: { id: string; title: string }
    }
  ]
}
```

### Frontend Interface (Repository type)
```typescript
{
  id: string
  name: string
  path: string
  status: 'idle' | 'working' | 'pending' | 'error'
  mode: 'auto' | 'manual'
  queueCount: number
  githubEnabled: boolean
  currentTask?: { id: string; title: string }
}
```

### Required Mappings
- `workMode` → `mode`
- `checkoutQueue.length + manualQueue.length` → `queueCount`
- `currentIssue` → `currentTask`

## Running the Tests

```bash
# Run all tests
npm run test

# Run only repository-related tests
npm run test -- repository

# Run with coverage
npm run test:coverage

# Watch mode
npm run test -- --watch
```

## Test Execution Order

When running `npm run check:all`, these tests are executed as part of the test suite:

1. Type checking: `npm run typecheck`
2. Linting: `npm run lint`
3. **Repository tests**: `npm run test:run` (includes these tests)
4. Rust tests: `npm run rust:test`

## Mocks Setup

All Tauri commands are mocked in `src/test/setup.ts`:

```typescript
vi.mock('@/lib/tauri-bindings', () => ({
  commands: {
    // ... existing mocks ...
    loadRepositories: vi.fn(),
    saveRepositories: vi.fn(),
    selectRepository: vi.fn(),
    getRepositoryConfig: vi.fn(),
    watchRepositories: vi.fn(),
  },
}))
```

Each test file can customize these mocks for specific test scenarios:

```typescript
const mockCommands = vi.mocked(commands)
mockCommands.loadRepositories.mockResolvedValue({
  status: 'ok',
  data: [/* test data */]
})
```

## Implementation Roadmap

### Phase 1: Rust Backend Commands (src-tauri/src/lib.rs)
- [ ] `load_repositories()` - read from `~/.agent666/.agent666rc.json`
- [ ] `save_repositories(repos)` - write to config file atomically
- [ ] `select_repository(id)` - update selected repo in config
- [ ] `get_repository_config(path)` - read repo's `agent666.json`
- [ ] `watch_repositories()` - emit events when config changes
- [ ] Logging: `info!()`, `warn!()`, `error!()` macros

### Phase 2: TypeScript Service (src/services/repositoryService.ts)
- [ ] Replace mock data with `commands.loadRepositories()`
- [ ] Implement error handling for file I/O
- [ ] Add file watcher via `watchRepositories()`
- [ ] Implement data transformation/mapping
- [ ] Add debouncing for rapid updates
- [ ] Add cache management

### Phase 3: Component Integration
- [ ] Update UI stores to use real data
- [ ] Handle loading and error states
- [ ] Real-time updates from file watcher
- [ ] Selection persistence

## Key Design Decisions

1. **Atomic Writes**: Save commands should use temp file + rename pattern to prevent corruption

2. **Debouncing**: File watch events should be debounced to avoid cascading updates in UI

3. **Error Messages**: All errors should be descriptive and logged with context for debugging

4. **Backward Compatibility**: Frontend interface remains unchanged, only backend changes

5. **Persistence**: All state changes (selection, status) are persisted to disk immediately

6. **Last-Write-Wins**: Concurrent modifications use "last write wins" strategy (documented limitation)

## Troubleshooting

### Tests Failing for Wrong Reason
If tests fail, verify:
1. Mock setup in `src/test/setup.ts` is correct
2. Test is checking the right thing (use `console.log` to debug)
3. Async/await is properly handled

### Command Mocks Not Working
Ensure you're using `vi.mocked(commands)` for type-safe mock access:

```typescript
const mockCommands = vi.mocked(commands)
mockCommands.loadRepositories.mockResolvedValue(...)
```

### Watch Tests Not Working
File watching is async; use proper timing:

```typescript
mockCommands.watchRepositories.mockImplementation((callback) => {
  setTimeout(() => callback([...]), 0)
  return () => {}
})
```

## Coverage Goals

| Category | Target |
| -------- | ------ |
| Lines    | 60%+   |
| Functions| 60%+   |
| Branches | 60%+   |

Current test suite provides:
- **90 total tests** across 3 files
- **Full coverage** of data transformation logic
- **Complete error scenario** testing
- **Edge case** coverage (Unicode, large lists, concurrent access)

## Related Documentation

- Task Spec: `docs/task/6-3-integracion-backend-repositorios.md`
- Architecture: `docs/developer/architecture-guide.md`
- Testing Guide: `docs/developer/testing.md`
- Tauri Commands: `docs/developer/tauri-commands.md`
- State Management: `docs/developer/state-management.md`
