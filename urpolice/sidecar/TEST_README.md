# URPolice Sidecar - Test Suite

This directory contains comprehensive test coverage for the URPolice sidecar JSON-RPC server.

## Test Structure

```
urpolice/sidecar/
├── cmd/urp-sidecar/
│   └── main_test.go              # Main binary integration tests
├── internal/bridge/
│   ├── jsonrpc_test.go           # JSON-RPC server core tests
│   └── types_test.go             # Type validation tests
└── integration_test.go           # End-to-end integration tests
```

## Running Tests

### All Tests

```bash
cd urpolice/sidecar
go test ./...
```

### Unit Tests Only

```bash
go test ./internal/bridge
go test ./cmd/urp-sidecar
```

### Integration Tests

```bash
# Full integration (builds binary)
go test -v ./... -run Integration

# Skip integration in fast mode
go test -short ./...
```

### With Coverage

```bash
go test -cover ./...
go test -coverprofile=coverage.out ./...
go tool cover -html=coverage.out
```

### Verbose Output

```bash
go test -v ./...
```

## Test Categories

### 1. Unit Tests - JSON-RPC Protocol (`internal/bridge/jsonrpc_test.go`)

Tests the core JSON-RPC 2.0 protocol implementation:

- **Request Parsing**: Valid/invalid JSON-RPC requests
- **Response Formatting**: Success and error responses
- **Server Loop**: Multi-request handling over stdin/stdout
- **Concurrency**: Rapid successive requests
- **Error Codes**: Standard JSON-RPC error codes (-32700, -32600, -32601, etc.)
- **Graceful Shutdown**: Clean exit on EOF

**Coverage**:

- ✅ Valid ping request
- ✅ String/numeric/null ID handling
- ✅ Requests with parameters (object/array)
- ✅ Malformed JSON error handling
- ✅ Unknown method error handling
- ✅ Multiple concurrent requests
- ✅ Standard error code compliance

### 2. Unit Tests - Type Validation (`internal/bridge/types_test.go`)

Tests the JSON-RPC type system:

- **Request Validation**: JSONRPCVersion, method, ID requirements
- **ID Type Flexibility**: Numeric, string, null IDs
- **Error Structure**: Proper error object formation
- **Result Types**: String, number, boolean, object, array, nested structures
- **Notifications**: ID-less requests (notifications)

**Coverage**:

- ✅ Request validation rules
- ✅ Different ID type handling
- ✅ Error response structure
- ✅ All standard error codes
- ✅ Complex nested result types
- ✅ Notification (no-ID) requests

### 3. Binary Tests (`cmd/urp-sidecar/main_test.go`)

Tests the compiled binary behavior:

- **Compilation**: Ensures binary builds successfully
- **Ping Response**: Basic ping/pong functionality
- **Multiple Requests**: Sequential request handling
- **Error Handling**: Invalid methods and malformed JSON
- **Stdio Protocol**: Correct use of stdin/stdout
- **Graceful Shutdown**: Clean exit behavior
- **Dependencies**: Verifies stdlib-only build

**Coverage**:

- ✅ Binary compilation test
- ✅ Ping command end-to-end
- ✅ Multiple sequential requests
- ✅ Method not found errors
- ✅ Malformed JSON handling
- ✅ Stdio-only communication
- ✅ EOF shutdown handling
- ✅ No external dependencies check

### 4. Integration Tests (`integration_test.go`)

Full end-to-end tests with real binary execution:

- **End-to-End Ping/Pong**: Real process communication
- **Multiple Requests**: Sequential batch processing
- **Error Handling**: All error scenarios with real binary
- **Stdio Verification**: Confirms stdout/stderr usage
- **Performance**: 100-request throughput test
- **Shutdown**: Process lifecycle management

**Coverage**:

- ✅ Full ping/pong with subprocess
- ✅ Batch request processing
- ✅ Error response verification
- ✅ Stdio isolation verification
- ✅ Performance benchmarking
- ✅ Clean shutdown on EOF

## Test-Driven Development (TDD Red)

⚠️ **IMPORTANT**: These tests are written in **TDD Red** phase:

1. **Tests WILL FAIL** - No implementation code exists yet
2. **Purpose**: Define expected behavior before implementation
3. **Next Steps**:
   - Implement `internal/bridge/jsonrpc.go` (types, server)
   - Implement `cmd/urp-sidecar/main.go` (entry point)
   - Run tests to verify implementation
   - Iterate until all tests pass (TDD Green)

## Expected Test Results (Pre-Implementation)

```bash
$ go test ./...
# Will show compilation errors or test failures
# This is EXPECTED and CORRECT for TDD Red phase
```

## Success Criteria (Post-Implementation)

All tests should pass:

```bash
$ go test ./...
ok      github.com/usuario/urpolice/sidecar/cmd/urp-sidecar     0.123s
ok      github.com/usuario/urpolice/sidecar/internal/bridge      0.089s
ok      github.com/usuario/urpolice/sidecar                      1.234s
```

Coverage should be > 80%:

```bash
$ go test -cover ./...
ok      github.com/usuario/urpolice/sidecar/cmd/urp-sidecar     coverage: 85.2%
ok      github.com/usuario/urpolice/sidecar/internal/bridge      coverage: 92.1%
ok      github.com/usuario/urpolice/sidecar                      coverage: 88.5%
```

## Manual Testing

After implementation, you can manually test the binary:

```bash
# Build
go build ./cmd/urp-sidecar

# Test ping
echo '{"jsonrpc":"2.0","method":"ping","id":1}' | ./urp-sidecar
# Expected: {"jsonrpc":"2.0","result":"pong","id":1}

# Test invalid method
echo '{"jsonrpc":"2.0","method":"invalid","id":2}' | ./urp-sidecar
# Expected: {"jsonrpc":"2.0","error":{"code":-32601,"message":"Method not found"},"id":2}

# Test multiple requests
cat << EOF | ./urp-sidecar
{"jsonrpc":"2.0","method":"ping","id":1}
{"jsonrpc":"2.0","method":"ping","id":2}
EOF
```

## Implementation Reference

Based on task file `docs/task/2-2-sidecar-go-base.md`:

### Required Structure

```
urpolice/sidecar/
├── cmd/
│   └── urp-sidecar/
│       └── main.go       # Entry point (tested by main_test.go)
├── internal/
│   └── bridge/
│       └── jsonrpc.go    # JSON-RPC server (tested by jsonrpc_test.go, types_test.go)
└── go.mod
```

### Required Types (from tests)

```go
// JSONRPCRequest represents a JSON-RPC 2.0 request
type JSONRPCRequest struct {
    JSONRPCVersion string      `json:"jsonrpc"`
    Method         string      `json:"method"`
    Params         interface{} `json:"params,omitempty"`
    ID             interface{} `json:"id"`
}

// JSONRPCResponse represents a JSON-RPC 2.0 response
type JSONRPCResponse struct {
    JSONRPCVersion string       `json:"jsonrpc"`
    Result         interface{}  `json:"result,omitempty"`
    Error          *JSONRPCError `json:"error,omitempty"`
    ID             interface{}  `json:"id"`
}

// JSONRPCError represents a JSON-RPC 2.0 error
type JSONRPCError struct {
    Code    int         `json:"code"`
    Message string      `json:"message"`
    Data    interface{} `json:"data,omitempty"`
}

// JSONRPCServer handles JSON-RPC over stdin/stdout
type JSONRPCServer struct {
    // ... implementation details
}

func NewJSONRPCServer(input io.Reader, output io.Writer) *JSONRPCServer
func (s *JSONRPCServer) Run() error
func (r *JSONRPCRequest) Validate() bool
```

### Standard Error Codes

| Code   | Message          | Meaning                |
| ------ | ---------------- | ---------------------- |
| -32700 | Parse error      | Invalid JSON           |
| -32600 | Invalid Request  | Missing required field |
| -32601 | Method not found | Unknown method         |
| -32602 | Invalid params   | Bad parameters         |
| -32603 | Internal error   | Server error           |

## Troubleshooting

### Tests won't compile

- **Expected during TDD Red**: Implementation doesn't exist yet
- **Solution**: Implement the required types and functions

### Tests timeout

- Check for infinite loops in server implementation
- Ensure EOF causes graceful shutdown
- Verify stdin/stdout communication

### Integration tests fail

- Ensure binary builds: `go build ./cmd/urp-sidecar`
- Check binary is executable
- Verify stdio communication (not files/network)

## Next Steps

1. ✅ Tests written (TDD Red) - **CURRENT STATE**
2. ⏳ Implement `internal/bridge/jsonrpc.go`
3. ⏳ Implement `cmd/urp-sidecar/main.go`
4. ⏳ Run tests: `go test ./...`
5. ⏳ Fix failures until all tests pass (TDD Green)
6. ⏳ Refactor while keeping tests green (TDD Refactor)

## References

- [JSON-RPC 2.0 Specification](https://www.jsonrpc.org/specification)
- [Task File](../../docs/task/2-2-sidecar-go-base.md)
- [Go Testing Documentation](https://golang.org/pkg/testing/)
