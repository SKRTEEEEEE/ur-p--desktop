package bridge

import (
	"encoding/json"
	"testing"
)

// TestJSONRPCRequestValidation tests request validation
func TestJSONRPCRequestValidation(t *testing.T) {
	tests := []struct {
		name    string
		request JSONRPCRequest
		wantErr bool
	}{
		{
			name: "valid request",
			request: JSONRPCRequest{
				JSONRPCVersion: "2.0",
				Method:         "ping",
				ID:             1,
			},
			wantErr: false,
		},
		{
			name: "missing version",
			request: JSONRPCRequest{
				Method: "ping",
				ID:     1,
			},
			wantErr: true,
		},
		{
			name: "wrong version",
			request: JSONRPCRequest{
				JSONRPCVersion: "1.0",
				Method:         "ping",
				ID:             1,
			},
			wantErr: true,
		},
		{
			name: "missing method",
			request: JSONRPCRequest{
				JSONRPCVersion: "2.0",
				ID:             1,
			},
			wantErr: true,
		},
		{
			name: "empty method",
			request: JSONRPCRequest{
				JSONRPCVersion: "2.0",
				Method:         "",
				ID:             1,
			},
			wantErr: true,
		},
		{
			name: "request with params object",
			request: JSONRPCRequest{
				JSONRPCVersion: "2.0",
				Method:         "test",
				Params:         map[string]interface{}{"key": "value"},
				ID:             1,
			},
			wantErr: false,
		},
		{
			name: "request with params array",
			request: JSONRPCRequest{
				JSONRPCVersion: "2.0",
				Method:         "test",
				Params:         []interface{}{1, 2, 3},
				ID:             1,
			},
			wantErr: false,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			valid := tt.request.Validate()
			if (valid == false) != tt.wantErr {
				t.Errorf("Validate() = %v, wantErr %v", valid, tt.wantErr)
			}
		})
	}
}

// TestJSONRPCRequestIDTypes tests different ID types
func TestJSONRPCRequestIDTypes(t *testing.T) {
	tests := []struct {
		name   string
		json   string
		wantID interface{}
	}{
		{
			name:   "numeric ID",
			json:   `{"jsonrpc":"2.0","method":"test","id":123}`,
			wantID: float64(123),
		},
		{
			name:   "string ID",
			json:   `{"jsonrpc":"2.0","method":"test","id":"abc-123"}`,
			wantID: "abc-123",
		},
		{
			name:   "null ID",
			json:   `{"jsonrpc":"2.0","method":"test","id":null}`,
			wantID: nil,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			var req JSONRPCRequest
			if err := json.Unmarshal([]byte(tt.json), &req); err != nil {
				t.Fatalf("failed to unmarshal: %v", err)
			}

			if req.ID != tt.wantID {
				t.Errorf("ID = %v (%T), want %v (%T)", req.ID, req.ID, tt.wantID, tt.wantID)
			}
		})
	}
}

// TestJSONRPCResponseError tests error response structure
func TestJSONRPCResponseError(t *testing.T) {
	tests := []struct {
		name         string
		code         int
		message      string
		data         interface{}
		wantContains []string
	}{
		{
			name:         "parse error",
			code:         -32700,
			message:      "Parse error",
			wantContains: []string{"-32700", "Parse error"},
		},
		{
			name:         "invalid request",
			code:         -32600,
			message:      "Invalid Request",
			wantContains: []string{"-32600", "Invalid Request"},
		},
		{
			name:         "method not found",
			code:         -32601,
			message:      "Method not found",
			wantContains: []string{"-32601", "Method not found"},
		},
		{
			name:         "invalid params",
			code:         -32602,
			message:      "Invalid params",
			wantContains: []string{"-32602", "Invalid params"},
		},
		{
			name:         "internal error",
			code:         -32603,
			message:      "Internal error",
			wantContains: []string{"-32603", "Internal error"},
		},
		{
			name:         "error with data",
			code:         -32000,
			message:      "Server error",
			data:         map[string]string{"detail": "stack trace"},
			wantContains: []string{"-32000", "Server error", "detail", "stack trace"},
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			resp := JSONRPCResponse{
				JSONRPCVersion: "2.0",
				Error: &JSONRPCError{
					Code:    tt.code,
					Message: tt.message,
					Data:    tt.data,
				},
				ID: 1,
			}

			jsonBytes, err := json.Marshal(resp)
			if err != nil {
				t.Fatalf("failed to marshal: %v", err)
			}

			jsonStr := string(jsonBytes)
			for _, substr := range tt.wantContains {
				if !contains(jsonStr, substr) {
					t.Errorf("response should contain %q, got: %s", substr, jsonStr)
				}
			}

			// Verify it can be unmarshaled
			var respCheck JSONRPCResponse
			if err := json.Unmarshal(jsonBytes, &respCheck); err != nil {
				t.Errorf("failed to unmarshal response: %v", err)
			}

			if respCheck.Error == nil {
				t.Error("expected error field to be set")
			}

			if respCheck.Error.Code != tt.code {
				t.Errorf("error code = %v, want %v", respCheck.Error.Code, tt.code)
			}
		})
	}
}

// TestJSONRPCResultTypes tests different result types
func TestJSONRPCResultTypes(t *testing.T) {
	tests := []struct {
		name   string
		result interface{}
	}{
		{"string result", "pong"},
		{"number result", 42},
		{"boolean result", true},
		{"null result", nil},
		{"object result", map[string]interface{}{"status": "ok"}},
		{"array result", []int{1, 2, 3}},
		{"nested result", map[string]interface{}{
			"data": map[string]interface{}{
				"items": []string{"a", "b", "c"},
			},
		}},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			resp := JSONRPCResponse{
				JSONRPCVersion: "2.0",
				Result:         tt.result,
				ID:             1,
			}

			jsonBytes, err := json.Marshal(resp)
			if err != nil {
				t.Fatalf("failed to marshal: %v", err)
			}

			// Verify structure
			var check map[string]interface{}
			if err := json.Unmarshal(jsonBytes, &check); err != nil {
				t.Fatalf("failed to unmarshal: %v", err)
			}

			if _, ok := check["result"]; !ok {
				t.Error("response should have 'result' field")
			}

			if _, ok := check["error"]; ok {
				t.Error("response should not have 'error' field when result is set")
			}
		})
	}
}

// TestJSONRPCNotification tests notification (no ID) handling
func TestJSONRPCNotification(t *testing.T) {
	// Notifications don't have ID and don't expect responses
	notificationJSON := `{"jsonrpc":"2.0","method":"notify","params":{"event":"test"}}`

	var req JSONRPCRequest
	if err := json.Unmarshal([]byte(notificationJSON), &req); err != nil {
		t.Fatalf("failed to unmarshal: %v", err)
	}

	// ID should be nil for notifications
	if req.ID != nil {
		t.Errorf("notification ID should be nil, got %v", req.ID)
	}

	if req.Method != "notify" {
		t.Errorf("method = %v, want 'notify'", req.Method)
	}
}

// Helper function
func contains(s, substr string) bool {
	return len(s) >= len(substr) && (s == substr || len(substr) == 0 ||
		(len(s) > 0 && (s[0:len(substr)] == substr || contains(s[1:], substr))))
}
