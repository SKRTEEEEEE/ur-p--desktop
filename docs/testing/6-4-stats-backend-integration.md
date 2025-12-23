# Stats Backend Integration - Testing Documentation

## Overview

This document covers testing for the Agent666 statistics backend integration (Task 6.4).
The implementation connects the Dashboard component to real task statistics from `~/.agent666/tasks/`.

## Implementation Summary

### Rust Backend Commands

**File**: `src-tauri/src/commands/stats.rs`

Three Tauri commands implemented:

1. **`load_global_stats()`**
   - Loads global statistics from `~/.agent666/tasks/index.json`
   - Returns `GlobalStats` struct with all-time metrics
   - MVP: Returns default empty stats (TODO: actual parsing)

2. **`load_today_stats()`**
   - Filters task files by current date (UTC)
   - Returns `TodayStats` struct with today's metrics
   - MVP: Returns empty stats (TODO: date filtering)

3. **`watch_tasks_folder()`**
   - Watches `~/.agent666/tasks/` for file changes
   - Emits 'task-completed' events
   - MVP: No-op (TODO: implement file watching)

### Data Structures

**Rust**:
```rust
pub struct TodayStats {
    pub tasks: u32,
    pub success: u32,
    pub errors: u32,
    #[serde(rename = "totalTimeMs")]
    pub total_time_ms: u64,
}

pub struct GlobalStats {
    #[serde(rename = "totalTasks")]
    pub total_tasks: u32,
    pub completed: u32,
    pub errors: u32,
    #[serde(rename = "avgDurationMs")]
    pub avg_duration_ms: u32,
    #[serde(rename = "tokenEstimate")]
    pub token_estimate: u64,
    #[serde(rename = "sessionReuseRate")]
    pub session_reuse_rate: f32,
    #[serde(rename = "mostActiveRepo")]
    pub most_active_repo: String,
    #[serde(rename = "todayStats")]
    pub today_stats: TodayStats,
}
```

**TypeScript** (exported in `bindings.ts`):
```typescript
export type TodayStats = {
  tasks: number;
  success: number;
  errors: number;
  totalTimeMs: number;
}

export type GlobalStats = {
  totalTasks: number;
  completed: number;
  errors: number;
  avgDurationMs: number;
  tokenEstimate: number;
  sessionReuseRate: number;
  mostActiveRepo: string;
  todayStats: TodayStats;
}
```

### TypeScript Service

**File**: `src/services/statsService.ts`

Three service functions:

1. **`getGlobalStats()`**
   - Calls `commands.loadGlobalStats()`
   - Returns `GlobalStats | null`
   - Uses mock data when `USE_MOCK = true`

2. **`getTodayStats()`**
   - Calls `commands.loadTodayStats()`
   - Returns `TodayStats | null`
   - Uses mock data when `USE_MOCK = true`

3. **`watchTasksFolder()`**
   - Calls `commands.watchTasksFolder()`
   - Returns `Promise<void>`
   - No-op in mock mode

## Test Files Created

122 tests were created in TDD Red pattern across 3 files:

### 1. `src/services/statsService.test.ts` (40 tests)
Unit tests for stats service layer.

**Coverage**:
- Loading global stats from backend
- Loading today's stats from backend
- Error handling (file not found, corrupted, permissions)
- Type structure validation
- Edge cases (empty tasks folder, no tasks today)

### 2. `src/services/statsService.integration.test.ts` (42 tests)
Integration tests for stats service with Dashboard UI.

**Coverage**:
- Service initialization and data flow
- Real-time updates when tasks complete
- Dashboard re-renders on stats changes
- Data persistence across app restarts
- Recovery from errors (missing/corrupted files)
- Consistency between service and UI
- Debouncing of rapid changes
- Mock vs real backend modes

### 3. `src/services/statsService.hooks.test.ts` (40 tests)
Tests for React hooks consuming stats service.

**Coverage**:
- `useGlobalStats()` hook
- `useTodayStats()` hook
- `useTasksWatcher()` hook
- Auto-refresh on task completion events
- Loading states
- Error states
- Cleanup on unmount
- Multiple component subscriptions

## Test Status

**All 122 tests are in TDD Red state** (expected to fail).

Tests will pass once:
1. Full Rust parsing implementation is complete
2. `USE_MOCK` flag is set to `false`
3. `~/.agent666/tasks/` directory exists with real data
4. App is restarted to load real stats

## MVP Implementation Status

✅ **Completed**:
- Rust command signatures defined with specta types
- TypeScript bindings generated and integrated
- Service layer with mock/real backend toggle
- Error handling and logging
- Type safety Rust ↔ TypeScript

⚠️ **TODO (Marked in code)**:
- Parse `index.json` and task files in Rust
- Calculate metrics from task history
- Filter tasks by current date (today)
- Implement file watching with notify crate
- Add caching for performance

## Usage

### Enable Real Backend

Change in `src/services/statsService.ts`:
```typescript
const USE_MOCK = false  // Changed from true
```

Ensure `~/.agent666/tasks/` exists with data, then restart app.

### Test Execution

```bash
# Run all stats service tests
npm run test -- statsService

# Run specific test file
npm run test -- statsService.test.ts

# Run integration tests
npm run test -- statsService.integration.test.ts

# Run hooks tests
npm run test -- statsService.hooks.test.ts
```

## Known Issues

### Pre-existing Test Issues

Some existing Dashboard tests have typing issues unrelated to this task:
- `TodayStats.test.tsx`: Props mismatch (expects `stats` object, not individual props)
- `Header.test.tsx`: Missing `systemStatus` prop

These issues existed before task 6.4 and are not introduced by this implementation.

### MVP Limitations

Current implementation returns empty/default stats:
- `GlobalStats`: All zeros, empty mostActiveRepo
- `TodayStats`: All zeros
- File watching: No-op

This is intentional for MVP. Full implementation requires:
1. JSON parsing logic in Rust
2. Metric calculation algorithms
3. File watching with notify crate integration
4. Performance optimization with caching

## Next Steps

1. **Implement Rust Parsing** (6-8 hours)
   - Read and parse `index.json`
   - Read and parse task files (`{taskId}.json`)
   - Calculate all metrics
   - Filter by date for today's stats

2. **Implement File Watching** (3-4 hours)
   - Add notify crate dependency
   - Set up directory watcher
   - Emit 'task-completed' events
   - Debounce rapid changes

3. **Performance Optimization** (2-3 hours)
   - Cache parsed stats
   - Invalidate cache on file changes
   - Batch updates to reduce re-renders

4. **Complete Test Suite** (4-6 hours)
   - Convert TDD Red to Green
   - Add real backend test scenarios
   - Achieve >80% coverage
   - Integration tests with real files

5. **Fix Pre-existing Test Issues** (1-2 hours)
   - Fix TodayStats.test.tsx prop passing
   - Fix Header.test.tsx missing props
   - Ensure all tests pass

## References

- Task document: `docs/task/6-4-integracion-backend-estadisticas.md`
- Rust commands: `src-tauri/src/commands/stats.rs`
- TypeScript service: `src/services/statsService.ts`
- Type bindings: `src/lib/bindings.ts`
- Dashboard component: `src/components/dashboard/Dashboard.tsx`
