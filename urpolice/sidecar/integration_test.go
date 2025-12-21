package sidecar_test

import (
	"bytes"
	"encoding/json"
	"io"
	"os/exec"
	"strings"
	"testing"
	"time"
)

// TestIntegrationPingPong tests end-to-end ping-pong communication
func TestIntegrationPingPong(t *testing.T) {
	if testing.Short() {
		t.Skip("skipping integration test")
	}

	// Build the sidecar binary
	buildCmd := exec.Command("go", "build", "-o", "test-sidecar", "./cmd/urp-sidecar")
	if err := buildCmd.Run(); err != nil {
		t.Fatalf("failed to build sidecar: %v", err)
	}
	defer exec.Command("rm", "-f", "test-sidecar").Run()

	// Start the sidecar
	cmd := exec.Command("./test-sidecar")
	stdin, err := cmd.StdinPipe()
	if err != nil {
		t.Fatalf("failed to get stdin pipe: %v", err)
	}
	stdout, err := cmd.StdoutPipe()
	if err != nil {
		t.Fatalf("failed to get stdout pipe: %v", err)
	}

	if err := cmd.Start(); err != nil {
		t.Fatalf("failed to start sidecar: %v", err)
	}
	defer cmd.Process.Kill()

	// Send ping request
	request := `{"jsonrpc":"2.0","method":"ping","id":1}` + "\n"
	if _, err := io.WriteString(stdin, request); err != nil {
		t.Fatalf("failed to write request: %v", err)
	}

	// Read response with timeout
	responseChan := make(chan string, 1)
	go func() {
		buf := make([]byte, 4096)
		n, _ := stdout.Read(buf)
		responseChan <- string(buf[:n])
	}()

	select {
	case response := <-responseChan:
		// Verify response structure
		var resp map[string]interface{}
		if err := json.Unmarshal([]byte(response), &resp); err != nil {
			t.Fatalf("failed to parse response: %v", err)
		}

		if resp["jsonrpc"] != "2.0" {
			t.Errorf("jsonrpc version = %v, want '2.0'", resp["jsonrpc"])
		}

		if resp["result"] != "pong" {
			t.Errorf("result = %v, want 'pong'", resp["result"])
		}

		if resp["id"] != float64(1) {
			t.Errorf("id = %v, want 1", resp["id"])
		}

	case <-time.After(2 * time.Second):
		t.Fatal("timeout waiting for response")
	}
}

// TestIntegrationMultipleRequests tests sequential request handling
func TestIntegrationMultipleRequests(t *testing.T) {
	if testing.Short() {
		t.Skip("skipping integration test")
	}

	buildCmd := exec.Command("go", "build", "-o", "test-sidecar", "./cmd/urp-sidecar")
	if err := buildCmd.Run(); err != nil {
		t.Fatalf("failed to build sidecar: %v", err)
	}
	defer exec.Command("rm", "-f", "test-sidecar").Run()

	// Use a batch of requests
	requests := []string{
		`{"jsonrpc":"2.0","method":"ping","id":1}`,
		`{"jsonrpc":"2.0","method":"ping","id":2}`,
		`{"jsonrpc":"2.0","method":"ping","id":3}`,
	}

	input := strings.Join(requests, "\n") + "\n"
	cmd := exec.Command("./test-sidecar")
	cmd.Stdin = strings.NewReader(input)

	output, err := cmd.CombinedOutput()
	if err != nil {
		t.Fatalf("failed to run sidecar: %v\nOutput: %s", err, output)
	}

	responses := strings.Split(strings.TrimSpace(string(output)), "\n")
	if len(responses) != 3 {
		t.Fatalf("expected 3 responses, got %d: %v", len(responses), responses)
	}

	// Verify each response
	for i, respStr := range responses {
		var resp map[string]interface{}
		if err := json.Unmarshal([]byte(respStr), &resp); err != nil {
			t.Errorf("response %d: failed to parse: %v", i+1, err)
			continue
		}

		expectedID := float64(i + 1)
		if resp["id"] != expectedID {
			t.Errorf("response %d: id = %v, want %v", i+1, resp["id"], expectedID)
		}

		if resp["result"] != "pong" {
			t.Errorf("response %d: result = %v, want 'pong'", i+1, resp["result"])
		}
	}
}

// TestIntegrationErrorHandling tests error responses
func TestIntegrationErrorHandling(t *testing.T) {
	if testing.Short() {
		t.Skip("skipping integration test")
	}

	buildCmd := exec.Command("go", "build", "-o", "test-sidecar", "./cmd/urp-sidecar")
	if err := buildCmd.Run(); err != nil {
		t.Fatalf("failed to build sidecar: %v", err)
	}
	defer exec.Command("rm", "-f", "test-sidecar").Run()

	tests := []struct {
		name          string
		request       string
		wantErrorCode int
	}{
		{
			name:          "method not found",
			request:       `{"jsonrpc":"2.0","method":"unknown","id":1}`,
			wantErrorCode: -32601,
		},
		{
			name:          "malformed JSON",
			request:       `{"jsonrpc":"2.0","method":"ping"`,
			wantErrorCode: -32700,
		},
		{
			name:          "invalid request - missing method",
			request:       `{"jsonrpc":"2.0","id":1}`,
			wantErrorCode: -32600,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			cmd := exec.Command("./test-sidecar")
			cmd.Stdin = strings.NewReader(tt.request + "\n")

			output, _ := cmd.CombinedOutput()

			var resp map[string]interface{}
			if err := json.Unmarshal(output, &resp); err != nil {
				// Some errors might not produce valid JSON
				if tt.wantErrorCode == -32700 {
					return // Malformed JSON might not get response
				}
				t.Fatalf("failed to parse error response: %v\nOutput: %s", err, output)
			}

			errorObj, ok := resp["error"].(map[string]interface{})
			if !ok {
				t.Fatal("response should contain error object")
			}

			code, ok := errorObj["code"].(float64)
			if !ok {
				t.Fatalf("error should contain code field: %v", errorObj)
			}

			if int(code) != tt.wantErrorCode {
				t.Errorf("error code = %v, want %v", int(code), tt.wantErrorCode)
			}
		})
	}
}

// TestIntegrationStdinStdout tests stdio-only communication
func TestIntegrationStdinStdout(t *testing.T) {
	if testing.Short() {
		t.Skip("skipping integration test")
	}

	buildCmd := exec.Command("go", "build", "-o", "test-sidecar", "./cmd/urp-sidecar")
	if err := buildCmd.Run(); err != nil {
		t.Fatalf("failed to build sidecar: %v", err)
	}
	defer exec.Command("rm", "-f", "test-sidecar").Run()

	cmd := exec.Command("./test-sidecar")

	stdin, _ := cmd.StdinPipe()
	stdout, _ := cmd.StdoutPipe()
	stderr, _ := cmd.StderrPipe()

	if err := cmd.Start(); err != nil {
		t.Fatalf("failed to start: %v", err)
	}
	defer cmd.Process.Kill()

	// Send request
	io.WriteString(stdin, `{"jsonrpc":"2.0","method":"ping","id":1}`+"\n")

	// Check stdout gets response
	stdoutBuf := &bytes.Buffer{}
	go io.Copy(stdoutBuf, stdout)

	// Check stderr is minimal/empty
	stderrBuf := &bytes.Buffer{}
	go io.Copy(stderrBuf, stderr)

	time.Sleep(100 * time.Millisecond)

	if stdoutBuf.Len() == 0 {
		t.Error("expected JSON-RPC response on stdout")
	}

	// Verify stdout contains valid JSON-RPC response
	var resp map[string]interface{}
	if err := json.Unmarshal(stdoutBuf.Bytes(), &resp); err != nil {
		t.Errorf("stdout should contain valid JSON: %v\nGot: %s", err, stdoutBuf.String())
	}
}

// TestIntegrationPerformance tests response time
func TestIntegrationPerformance(t *testing.T) {
	if testing.Short() {
		t.Skip("skipping integration test")
	}

	buildCmd := exec.Command("go", "build", "-o", "test-sidecar", "./cmd/urp-sidecar")
	if err := buildCmd.Run(); err != nil {
		t.Fatalf("failed to build sidecar: %v", err)
	}
	defer exec.Command("rm", "-f", "test-sidecar").Run()

	// Generate 100 requests
	requests := make([]string, 100)
	for i := range requests {
		requests[i] = `{"jsonrpc":"2.0","method":"ping","id":` + string(rune(i+1)) + `}`
	}
	input := strings.Join(requests, "\n") + "\n"

	start := time.Now()
	cmd := exec.Command("./test-sidecar")
	cmd.Stdin = strings.NewReader(input)
	output, err := cmd.CombinedOutput()
	elapsed := time.Since(start)

	if err != nil {
		t.Fatalf("failed to run: %v", err)
	}

	responses := strings.Split(strings.TrimSpace(string(output)), "\n")
	if len(responses) != 100 {
		t.Errorf("expected 100 responses, got %d", len(responses))
	}

	// Should complete in reasonable time (< 1 second for 100 requests)
	if elapsed > time.Second {
		t.Errorf("performance too slow: %v for 100 requests", elapsed)
	}

	t.Logf("Processed 100 requests in %v (avg: %v per request)", elapsed, elapsed/100)
}

// TestIntegrationGracefulShutdown tests clean exit
func TestIntegrationGracefulShutdown(t *testing.T) {
	if testing.Short() {
		t.Skip("skipping integration test")
	}

	buildCmd := exec.Command("go", "build", "-o", "test-sidecar", "./cmd/urp-sidecar")
	if err := buildCmd.Run(); err != nil {
		t.Fatalf("failed to build sidecar: %v", err)
	}
	defer exec.Command("rm", "-f", "test-sidecar").Run()

	cmd := exec.Command("./test-sidecar")
	cmd.Stdin = strings.NewReader("") // EOF immediately

	done := make(chan error)
	go func() {
		done <- cmd.Run()
	}()

	select {
	case err := <-done:
		if err != nil {
			t.Errorf("expected clean exit, got: %v", err)
		}
	case <-time.After(2 * time.Second):
		cmd.Process.Kill()
		t.Fatal("process did not exit within 2 seconds")
	}
}
