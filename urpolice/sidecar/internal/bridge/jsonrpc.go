package bridge

import (
	"bufio"
	"encoding/json"
	"fmt"
	"io"
)

// JSONRPCServer handles JSON-RPC 2.0 communication over stdin/stdout
type JSONRPCServer struct {
	input  io.Reader
	output io.Writer
}

// NewJSONRPCServer creates a new JSON-RPC server
func NewJSONRPCServer(input io.Reader, output io.Writer) *JSONRPCServer {
	return &JSONRPCServer{
		input:  input,
		output: output,
	}
}

// Run starts the JSON-RPC server loop
func (s *JSONRPCServer) Run() error {
	scanner := bufio.NewScanner(s.input)

	for scanner.Scan() {
		line := scanner.Text()
		if line == "" {
			continue
		}

		s.handleRequest(line)
	}

	// Check for scanner errors (excluding EOF)
	if err := scanner.Err(); err != nil {
		return err
	}

	return nil
}

// handleRequest processes a single JSON-RPC request
func (s *JSONRPCServer) handleRequest(line string) {
	var req JSONRPCRequest

	// Try to parse the request
	if err := json.Unmarshal([]byte(line), &req); err != nil {
		// Parse error - send error response with null ID
		s.sendErrorResponse(nil, ParseError, "Parse error")
		return
	}

	// Validate the request
	if !req.Validate() {
		s.sendErrorResponse(req.ID, InvalidRequest, "Invalid Request")
		return
	}

	// Handle the method
	s.handleMethod(&req)
}

// handleMethod routes the request to the appropriate handler
func (s *JSONRPCServer) handleMethod(req *JSONRPCRequest) {
	switch req.Method {
	case "ping":
		s.sendSuccessResponse(req.ID, "pong")
	default:
		s.sendErrorResponse(req.ID, MethodNotFound, "Method not found")
	}
}

// sendSuccessResponse sends a successful JSON-RPC response
func (s *JSONRPCServer) sendSuccessResponse(id interface{}, result interface{}) {
	resp := JSONRPCResponse{
		JSONRPCVersion: "2.0",
		Result:         result,
		ID:             id,
	}

	s.sendResponse(&resp)
}

// sendErrorResponse sends a JSON-RPC error response
func (s *JSONRPCServer) sendErrorResponse(id interface{}, code int, message string) {
	resp := JSONRPCResponse{
		JSONRPCVersion: "2.0",
		Error: &JSONRPCError{
			Code:    code,
			Message: message,
		},
		ID: id,
	}

	s.sendResponse(&resp)
}

// sendResponse marshals and writes a JSON-RPC response to output
func (s *JSONRPCServer) sendResponse(resp *JSONRPCResponse) {
	data, err := json.Marshal(resp)
	if err != nil {
		// If we can't marshal the response, log to stderr (not stdout)
		// to avoid corrupting the JSON-RPC stream
		fmt.Fprintf(s.output, `{"jsonrpc":"2.0","error":{"code":-32603,"message":"Internal error"},"id":null}`+"\n")
		return
	}

	fmt.Fprintf(s.output, "%s\n", data)
}
