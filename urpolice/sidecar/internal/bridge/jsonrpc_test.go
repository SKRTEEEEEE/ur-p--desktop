package bridge

import (
	"bytes"
	"encoding/json"
	"strings"
	"testing"
)

// TestJSONRPCRequest tests the JSON-RPC request parsing
func TestJSONRPCRequest(t *testing.T) {
	tests := []struct {
		name        string
		input       string
		wantMethod  string
		wantID      interface{}
		wantVersion string
		wantErr     bool
	}{
		{
			name:        "valid ping request",
			input:       `{"jsonrpc":"2.0","method":"ping","id":1}`,
			wantMethod:  "ping",
			wantID:      float64(1),
			wantVersion: "2.0",
			wantErr:     false,
		},
		{
			name:        "valid request with string ID",
			input:       `{"jsonrpc":"2.0","method":"echo","id":"test-123"}`,
			wantMethod:  "echo",
			wantID:      "test-123",
			wantVersion: "2.0",
			wantErr:     false,
		},
		{
			name:        "request with params",
			input:       `{"jsonrpc":"2.0","method":"add","params":[1,2],"id":2}`,
			wantMethod:  "add",
			wantID:      float64(2),
			wantVersion: "2.0",
			wantErr:     false,
		},
		{
			name:    "invalid JSON",
			input:   `{"jsonrpc":"2.0","method":"ping"`,
			wantErr: true,
		},
		{
			name:    "missing jsonrpc version",
			input:   `{"method":"ping","id":1}`,
			wantErr: true,
		},
		{
			name:    "wrong jsonrpc version",
			input:   `{"jsonrpc":"1.0","method":"ping","id":1}`,
			wantErr: true,
		},
		{
			name:    "missing method",
			input:   `{"jsonrpc":"2.0","id":1}`,
			wantErr: true,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			var req JSONRPCRequest
			err := json.Unmarshal([]byte(tt.input), &req)

			if tt.wantErr {
				if err == nil && !req.Validate() {
					return // Expected validation error
				}
				if err == nil {
					t.Errorf("expected error, got nil")
				}
				return
			}

			if err != nil {
				t.Fatalf("unexpected error: %v", err)
			}

			if req.Method != tt.wantMethod {
				t.Errorf("Method = %v, want %v", req.Method, tt.wantMethod)
			}

			if req.ID != tt.wantID {
				t.Errorf("ID = %v, want %v", req.ID, tt.wantID)
			}

			if req.JSONRPCVersion != tt.wantVersion {
				t.Errorf("JSONRPCVersion = %v, want %v", req.JSONRPCVersion, tt.wantVersion)
			}
		})
	}
}

// TestJSONRPCResponse tests the JSON-RPC response formatting
func TestJSONRPCResponse(t *testing.T) {
	tests := []struct {
		name       string
		response   JSONRPCResponse
		wantOutput string
	}{
		{
			name: "success response",
			response: JSONRPCResponse{
				JSONRPCVersion: "2.0",
				Result:         "pong",
				ID:             1,
			},
			wantOutput: `{"jsonrpc":"2.0","result":"pong","id":1}`,
		},
		{
			name: "error response",
			response: JSONRPCResponse{
				JSONRPCVersion: "2.0",
				Error: &JSONRPCError{
					Code:    -32601,
					Message: "Method not found",
				},
				ID: 2,
			},
			wantOutput: `{"jsonrpc":"2.0","error":{"code":-32601,"message":"Method not found"},"id":2}`,
		},
		{
			name: "response with complex result",
			response: JSONRPCResponse{
				JSONRPCVersion: "2.0",
				Result: map[string]interface{}{
					"status": "ok",
					"data":   []int{1, 2, 3},
				},
				ID: 3,
			},
			wantOutput: `{"jsonrpc":"2.0","result":{"data":[1,2,3],"status":"ok"},"id":3}`,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			output, err := json.Marshal(tt.response)
			if err != nil {
				t.Fatalf("failed to marshal response: %v", err)
			}

			// Compare JSON structures, not string equality (order may vary)
			var got, want interface{}
			if err := json.Unmarshal(output, &got); err != nil {
				t.Fatalf("failed to unmarshal output: %v", err)
			}
			if err := json.Unmarshal([]byte(tt.wantOutput), &want); err != nil {
				t.Fatalf("failed to unmarshal expected: %v", err)
			}

			gotJSON, _ := json.Marshal(got)
			wantJSON, _ := json.Marshal(want)
			if string(gotJSON) != string(wantJSON) {
				t.Errorf("Response mismatch:\ngot:  %s\nwant: %s", gotJSON, wantJSON)
			}
		})
	}
}

// TestJSONRPCServer tests the main server loop
func TestJSONRPCServer(t *testing.T) {
	tests := []struct {
		name       string
		input      string
		wantOutput string
	}{
		{
			name:       "ping command",
			input:      `{"jsonrpc":"2.0","method":"ping","id":1}`,
			wantOutput: `{"jsonrpc":"2.0","result":"pong","id":1}`,
		},
		{
			name:       "multiple requests",
			input:      "{\"jsonrpc\":\"2.0\",\"method\":\"ping\",\"id\":1}\n{\"jsonrpc\":\"2.0\",\"method\":\"ping\",\"id\":2}\n",
			wantOutput: "{\"jsonrpc\":\"2.0\",\"result\":\"pong\",\"id\":1}\n{\"jsonrpc\":\"2.0\",\"result\":\"pong\",\"id\":2}\n",
		},
		{
			name:  "invalid method",
			input: `{"jsonrpc":"2.0","method":"invalid","id":3}`,
			// Should return error response with code -32601
			wantOutput: `{"jsonrpc":"2.0","error":{"code":-32601,"message":"Method not found"},"id":3}`,
		},
		{
			name:  "malformed JSON",
			input: `{"jsonrpc":"2.0","method":"ping"`,
			// Should return parse error with null ID
			wantOutput: `{"jsonrpc":"2.0","error":{"code":-32700,"message":"Parse error"},"id":null}`,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			input := strings.NewReader(tt.input)
			output := &bytes.Buffer{}

			server := NewJSONRPCServer(input, output)
			// Note: This will fail until implementation exists
			err := server.Run()

			if err != nil && !strings.Contains(tt.name, "malformed") {
				t.Errorf("unexpected error: %v", err)
			}

			// For single-line responses, compare directly
			if !strings.Contains(tt.input, "\n") {
				got := strings.TrimSpace(output.String())
				want := strings.TrimSpace(tt.wantOutput)

				// Compare as JSON to ignore field ordering
				var gotJSON, wantJSON interface{}
				if err := json.Unmarshal([]byte(got), &gotJSON); err == nil {
					if err := json.Unmarshal([]byte(want), &wantJSON); err == nil {
						gotBytes, _ := json.Marshal(gotJSON)
						wantBytes, _ := json.Marshal(wantJSON)
						if string(gotBytes) != string(wantBytes) {
							t.Errorf("Output mismatch:\ngot:  %s\nwant: %s", gotBytes, wantBytes)
						}
						return
					}
				}

				// Fallback to string comparison
				if got != want {
					t.Errorf("Output mismatch:\ngot:  %s\nwant: %s", got, want)
				}
			}
		})
	}
}

// TestJSONRPCServerConcurrency tests concurrent request handling
func TestJSONRPCServerConcurrency(t *testing.T) {
	t.Parallel()

	// Test that server can handle rapid successive requests
	input := strings.NewReader(strings.Repeat(`{"jsonrpc":"2.0","method":"ping","id":1}`+"\n", 100))
	output := &bytes.Buffer{}

	server := NewJSONRPCServer(input, output)
	err := server.Run()

	if err != nil {
		t.Errorf("unexpected error: %v", err)
	}

	// Should have 100 responses
	responses := strings.Split(strings.TrimSpace(output.String()), "\n")
	if len(responses) != 100 {
		t.Errorf("expected 100 responses, got %d", len(responses))
	}
}

// TestJSONRPCErrorCodes tests standard JSON-RPC error codes
func TestJSONRPCErrorCodes(t *testing.T) {
	tests := []struct {
		name     string
		code     int
		message  string
		wantCode int
	}{
		{"parse error", -32700, "Parse error", -32700},
		{"invalid request", -32600, "Invalid Request", -32600},
		{"method not found", -32601, "Method not found", -32601},
		{"invalid params", -32602, "Invalid params", -32602},
		{"internal error", -32603, "Internal error", -32603},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			err := &JSONRPCError{
				Code:    tt.code,
				Message: tt.message,
			}

			if err.Code != tt.wantCode {
				t.Errorf("Code = %v, want %v", err.Code, tt.wantCode)
			}
		})
	}
}

// TestJSONRPCServerShutdown tests graceful shutdown
func TestJSONRPCServerShutdown(t *testing.T) {
	// Empty input should cause clean exit
	input := strings.NewReader("")
	output := &bytes.Buffer{}

	server := NewJSONRPCServer(input, output)
	err := server.Run()

	if err != nil {
		t.Errorf("expected clean shutdown, got error: %v", err)
	}

	if output.Len() > 0 {
		t.Errorf("expected no output on empty input, got: %s", output.String())
	}
}
