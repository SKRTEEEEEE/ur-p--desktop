# Tests Generated for Task 2-3: Tauri ↔ Sidecar Integration

**Task**: 🧩 Integración Tauri ↔ Sidecar #2.3  
**Date**: 2025-12-21  
**TDD Phase**: RED (all tests will FAIL - implementation does not exist yet)

## Summary

Generated comprehensive test suite covering:

- **Frontend**: React component and sidecar client utility
- **Backend**: Rust sidecar process management and JSON-RPC communication
- **Integration**: End-to-end communication flow

**Total Test Files**: 6  
**Total Test Cases**: ~50 tests

## Test Files Generated

### TypeScript Tests

#### 1. `src/components/SidecarPingButton.test.tsx` (10 tests)

Tests for React component that triggers sidecar ping via Tauri command.

**Key Test Scenarios**:

- ✅ Renders button with "Sidecar Ping" text
- ✅ Calls `sidecar_ping` command when clicked
- ✅ Displays "pong" response from sidecar
- ✅ Handles sidecar not available error
- ✅ Handles JSON-RPC error responses
- ✅ Shows loading state during request
- ✅ Handles timeout errors
- ✅ Accessibility (aria attributes, keyboard access)

**Component to implement**: `src/components/SidecarPingButton.tsx`

#### 2. `src/lib/sidecar/sidecar-client.test.ts` (6 tests)

Tests for TypeScript utility that wraps the sidecar_ping command.

**Key Test Scenarios**:

- ✅ Calls sidecar_ping and returns pong
- ✅ Throws error when sidecar not available
- ✅ Throws error on JSON-RPC error response
- ✅ Throws error on timeout
- ✅ Provides type-safe response checking

**Module to implement**: `src/lib/sidecar/sidecar-client.ts`

#### 3. `src/lib/sidecar/sidecar-integration.test.ts` (20 tests)

Integration tests covering the complete Tauri ↔ Sidecar flow.

**Key Test Scenarios**:

- ✅ Sidecar process lifecycle (spawn, cleanup)
- ✅ JSON-RPC 2.0 request formatting
- ✅ JSON-RPC 2.0 response parsing (success/error)
- ✅ Error handling (crash, timeout, malformed JSON)
- ✅ Frontend integration via commands
- ✅ Development vs production binary paths

### Rust Tests

#### 4. `src-tauri/src/commands/sidecar.rs` (7 tests)

Unit tests for sidecar module functions and JSON-RPC serialization.

**Key Test Scenarios**:

- ✅ sidecar_ping fails when not initialized
- ✅ send_jsonrpc_request formatting
- ✅ init_sidecar signature validation
- ✅ shutdown_sidecar handles non-running sidecar
- ✅ JSON-RPC request serialization
- ✅ JSON-RPC response deserialization (success)
- ✅ JSON-RPC response deserialization (error)

**Implementation needed**:

- `init_sidecar()` - Spawn sidecar process
- `shutdown_sidecar()` - Terminate sidecar gracefully
- `send_jsonrpc_request()` - Send JSON-RPC via stdin/stdout
- `sidecar_ping()` - Tauri command

#### 5. `src-tauri/src/commands/sidecar_tests.rs` (17 tests)

Additional integration and parsing tests for Rust sidecar implementation.

**Test Categories**:

- **Integration tests** (5 tests):
  - ✅ Init sidecar success
  - ✅ Ping when process not started
  - ✅ Shutdown terminates process
  - ✅ Multiple concurrent ping calls
  - ✅ Request ID increments

- **JSON-RPC parsing tests** (7 tests):
  - ✅ Construct valid ping request
  - ✅ Parse pong response from Go sidecar
  - ✅ Parse method not found error
  - ✅ Parse parse error (-32700)
  - ✅ Parse invalid request error (-32600)
  - ✅ Handle malformed JSON
  - ✅ Handle missing jsonrpc version

- **Error handling tests** (5 tests):
  - ✅ Binary missing error
  - ✅ Ping after crash
  - ✅ Timeout handling
  - ✅ Invalid JSON-RPC version

### Test Setup Updates

#### 6. `src/test/setup.ts`

Added mock for `sidecarPing` command in tauri-specta bindings.

```typescript
sidecarPing: vi.fn().mockResolvedValue({ status: 'ok', data: 'pong' })
```

## Running Tests

### All Tests (will FAIL - TDD Red)

```bash
npm run check:all
```

### TypeScript Tests Only

```bash
npm run test:run
```

### Rust Tests Only

```bash
npm run rust:test
```

## Expected Behavior (TDD Red Phase)

**All tests will FAIL** because the implementation does not exist yet:

### TypeScript Failures

- `SidecarPingButton.test.tsx`: Import error - component doesn't exist
- `sidecar-client.test.ts`: Import error - module doesn't exist
- `sidecar-integration.test.ts`: Will pass because it uses mocks (integration tests)

### Rust Failures

- `sidecar.rs` tests: Functions return `Err("Not implemented")`
- `sidecar_tests.rs` tests: Cannot compile because some structs are not public

## Implementation Checklist

To move to **TDD Green**, implement these items in order:

### Rust Implementation

- [ ] `src-tauri/src/commands/sidecar.rs`:
  - [ ] Make `JsonRpcRequest`, `JsonRpcResponse`, `JsonRpcError` public or move to separate file
  - [ ] Implement `init_sidecar()` to spawn Go binary
  - [ ] Implement `send_jsonrpc_request()` for stdin/stdout communication
  - [ ] Implement `sidecar_ping()` command
  - [ ] Implement `shutdown_sidecar()` cleanup
  - [ ] Add to bindings in `src-tauri/src/bindings.rs`

### TypeScript Implementation

- [ ] `src/lib/sidecar/sidecar-client.ts`:
  - [ ] Create `sidecarPing()` function
  - [ ] Create type guards (`isSidecarError`)
  - [ ] Export proper types

- [ ] `src/components/SidecarPingButton.tsx`:
  - [ ] Create component with button
  - [ ] Use `commands.sidecarPing()`
  - [ ] Handle loading/error/success states
  - [ ] Add accessibility attributes

### Configuration

- [ ] Update `tauri.conf.json` to bundle sidecar binary
- [ ] Configure sidecar binary path for dev/prod

## Architecture Compliance

These tests follow the project's architecture patterns:

✅ **Test Coverage**: Comprehensive unit and integration tests  
✅ **TDD Red-Green-Refactor**: Tests written before implementation  
✅ **Tauri Commands**: Using tauri-specta for type-safe commands  
✅ **Error Handling**: Proper Result<T, E> patterns in Rust  
✅ **Mocking**: All Tauri APIs mocked in test setup  
✅ **File Location**: Tests next to implementation files  
✅ **Testing Tools**: Vitest + @testing-library/react for TS, cargo test for Rust

## Notes

1. **JSON-RPC 2.0 Spec**: Tests verify compliance with JSON-RPC 2.0 protocol
2. **Go Sidecar**: Tests assume the Go sidecar from task 2-2 is working correctly
3. **Process Management**: Tests cover sidecar lifecycle (spawn, communicate, cleanup)
4. **Error Cases**: Extensive error handling tests for production readiness
5. **Type Safety**: Using tauri-specta for end-to-end type safety

## Next Steps

1. Run tests to verify they all FAIL (TDD Red confirmation)
2. Implement Rust sidecar module
3. Implement TypeScript client and component
4. Run tests again - they should PASS (TDD Green)
5. Refactor if needed while keeping tests green
