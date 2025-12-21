package bridge

import "encoding/json"

// JSONRPCRequest represents a JSON-RPC 2.0 request
type JSONRPCRequest struct {
	JSONRPCVersion string      `json:"jsonrpc"`
	Method         string      `json:"method"`
	Params         interface{} `json:"params,omitempty"`
	ID             interface{} `json:"id,omitempty"`
}

// Validate checks if the request is valid according to JSON-RPC 2.0 spec
func (r *JSONRPCRequest) Validate() bool {
	if r.JSONRPCVersion != "2.0" {
		return false
	}
	if r.Method == "" {
		return false
	}
	return true
}

// JSONRPCResponse represents a JSON-RPC 2.0 response
type JSONRPCResponse struct {
	JSONRPCVersion string        `json:"jsonrpc"`
	Result         interface{}   `json:"result,omitempty"`
	Error          *JSONRPCError `json:"error,omitempty"`
	ID             interface{}   `json:"id"`
}

// MarshalJSON implements custom JSON marshaling for JSONRPCResponse
// to ensure result field is always present for success responses (when Error is nil)
func (r JSONRPCResponse) MarshalJSON() ([]byte, error) {
	if r.Error == nil {
		// For success responses, always include result field (even if nil)
		return json.Marshal(&struct {
			JSONRPCVersion string      `json:"jsonrpc"`
			Result         interface{} `json:"result"`
			ID             interface{} `json:"id"`
		}{
			JSONRPCVersion: r.JSONRPCVersion,
			Result:         r.Result,
			ID:             r.ID,
		})
	}

	// For error responses, don't include result field
	return json.Marshal(&struct {
		JSONRPCVersion string        `json:"jsonrpc"`
		Error          *JSONRPCError `json:"error"`
		ID             interface{}   `json:"id"`
	}{
		JSONRPCVersion: r.JSONRPCVersion,
		Error:          r.Error,
		ID:             r.ID,
	})
}

// JSONRPCError represents a JSON-RPC 2.0 error
type JSONRPCError struct {
	Code    int         `json:"code"`
	Message string      `json:"message"`
	Data    interface{} `json:"data,omitempty"`
}

// Standard JSON-RPC 2.0 error codes
const (
	ParseError     = -32700
	InvalidRequest = -32600
	MethodNotFound = -32601
	InvalidParams  = -32602
	InternalError  = -32603
)
