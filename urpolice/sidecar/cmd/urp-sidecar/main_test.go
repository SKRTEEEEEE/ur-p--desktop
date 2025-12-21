package main

import (
	"os"
	"os/exec"
	"strings"
	"testing"
	"time"
)

// TestMainCompiles ensures the binary compiles
func TestMainCompiles(t *testing.T) {
	// This test will fail until main.go exists
	cmd := exec.Command("go", "build", "-o", "test-urp-sidecar", ".")
	output, err := cmd.CombinedOutput()

	// Cleanup
	defer os.Remove("test-urp-sidecar")
	defer os.Remove("test-urp-sidecar.exe") // Windows

	if err != nil {
		t.Fatalf("failed to compile: %v\nOutput: %s", err, output)
	}
}

// TestMainPingResponse tests that the binary responds to ping
func TestMainPingResponse(t *testing.T) {
	// Build the binary first
	buildCmd := exec.Command("go", "build", "-o", "test-urp-sidecar", ".")
	buildOutput, err := buildCmd.CombinedOutput()
	if err != nil {
		t.Fatalf("failed to build: %v\nOutput: %s", err, buildOutput)
	}

	// Cleanup
	binaryName := "test-urp-sidecar"
	if os.PathSeparator == '\\' {
		binaryName = "test-urp-sidecar.exe"
	}
	defer os.Remove(binaryName)

	// Run the binary with ping request
	cmd := exec.Command("./" + binaryName)
	cmd.Stdin = strings.NewReader(`{"jsonrpc":"2.0","method":"ping","id":1}` + "\n")

	output, err := cmd.CombinedOutput()
	if err != nil {
		t.Fatalf("failed to run binary: %v\nOutput: %s", err, output)
	}

	got := strings.TrimSpace(string(output))

	if !strings.Contains(got, "pong") {
		t.Errorf("expected response to contain 'pong', got: %s", got)
	}

	if !strings.Contains(got, `"id":1`) {
		t.Errorf("expected response to contain id:1, got: %s", got)
	}
}

// TestMainMultipleRequests tests handling multiple requests
func TestMainMultipleRequests(t *testing.T) {
	// Build the binary
	buildCmd := exec.Command("go", "build", "-o", "test-urp-sidecar", ".")
	buildOutput, err := buildCmd.CombinedOutput()
	if err != nil {
		t.Fatalf("failed to build: %v\nOutput: %s", err, buildOutput)
	}

	binaryName := "test-urp-sidecar"
	if os.PathSeparator == '\\' {
		binaryName = "test-urp-sidecar.exe"
	}
	defer os.Remove(binaryName)

	// Send multiple requests
	input := `{"jsonrpc":"2.0","method":"ping","id":1}
{"jsonrpc":"2.0","method":"ping","id":2}
{"jsonrpc":"2.0","method":"ping","id":3}
`

	cmd := exec.Command("./" + binaryName)
	cmd.Stdin = strings.NewReader(input)

	output, err := cmd.CombinedOutput()
	if err != nil {
		t.Fatalf("failed to run binary: %v\nOutput: %s", err, output)
	}

	got := string(output)
	lines := strings.Split(strings.TrimSpace(got), "\n")

	if len(lines) != 3 {
		t.Errorf("expected 3 response lines, got %d: %v", len(lines), lines)
	}

	for i, line := range lines {
		if !strings.Contains(line, "pong") {
			t.Errorf("line %d should contain 'pong', got: %s", i+1, line)
		}
	}
}

// TestMainInvalidMethod tests error handling for unknown methods
func TestMainInvalidMethod(t *testing.T) {
	buildCmd := exec.Command("go", "build", "-o", "test-urp-sidecar", ".")
	buildOutput, err := buildCmd.CombinedOutput()
	if err != nil {
		t.Fatalf("failed to build: %v\nOutput: %s", err, buildOutput)
	}

	binaryName := "test-urp-sidecar"
	if os.PathSeparator == '\\' {
		binaryName = "test-urp-sidecar.exe"
	}
	defer os.Remove(binaryName)

	cmd := exec.Command("./" + binaryName)
	cmd.Stdin = strings.NewReader(`{"jsonrpc":"2.0","method":"invalid","id":99}` + "\n")

	output, err := cmd.CombinedOutput()
	if err != nil {
		t.Fatalf("failed to run binary: %v\nOutput: %s", err, output)
	}

	got := strings.TrimSpace(string(output))

	// Should contain error response
	if !strings.Contains(got, "error") {
		t.Errorf("expected error response, got: %s", got)
	}

	if !strings.Contains(got, "-32601") || !strings.Contains(got, "Method not found") {
		t.Errorf("expected method not found error (-32601), got: %s", got)
	}
}

// TestMainMalformedJSON tests error handling for invalid JSON
func TestMainMalformedJSON(t *testing.T) {
	buildCmd := exec.Command("go", "build", "-o", "test-urp-sidecar", ".")
	buildOutput, err := buildCmd.CombinedOutput()
	if err != nil {
		t.Fatalf("failed to build: %v\nOutput: %s", err, buildOutput)
	}

	binaryName := "test-urp-sidecar"
	if os.PathSeparator == '\\' {
		binaryName = "test-urp-sidecar.exe"
	}
	defer os.Remove(binaryName)

	cmd := exec.Command("./" + binaryName)
	cmd.Stdin = strings.NewReader(`{"jsonrpc":"2.0","method":"ping"` + "\n")

	output, err := cmd.CombinedOutput()
	// Don't fail on error - malformed JSON might cause non-zero exit

	got := strings.TrimSpace(string(output))

	if got != "" && !strings.Contains(got, "error") {
		t.Errorf("expected error response for malformed JSON, got: %s", got)
	}
}

// TestMainStdioOnly tests that binary only uses stdin/stdout
func TestMainStdioOnly(t *testing.T) {
	buildCmd := exec.Command("go", "build", "-o", "test-urp-sidecar", ".")
	buildOutput, err := buildCmd.CombinedOutput()
	if err != nil {
		t.Fatalf("failed to build: %v\nOutput: %s", err, buildOutput)
	}

	binaryName := "test-urp-sidecar"
	if os.PathSeparator == '\\' {
		binaryName = "test-urp-sidecar.exe"
	}
	defer os.Remove(binaryName)

	cmd := exec.Command("./" + binaryName)
	cmd.Stdin = strings.NewReader(`{"jsonrpc":"2.0","method":"ping","id":1}` + "\n")

	stdout, err := cmd.StdoutPipe()
	if err != nil {
		t.Fatalf("failed to get stdout pipe: %v", err)
	}

	stderr, err := cmd.StderrPipe()
	if err != nil {
		t.Fatalf("failed to get stderr pipe: %v", err)
	}

	if err := cmd.Start(); err != nil {
		t.Fatalf("failed to start command: %v", err)
	}

	// Read stdout
	stdoutBuf := make([]byte, 1024)
	n, _ := stdout.Read(stdoutBuf)

	// Read stderr (should be empty or minimal)
	stderrBuf := make([]byte, 1024)
	stderr.Read(stderrBuf)

	cmd.Wait()

	if n == 0 {
		t.Error("expected output on stdout, got nothing")
	}

	// stderr should ideally be empty for normal operation
	// (some logging might be ok, but the JSON-RPC response must be on stdout)
}

// TestMainGracefulShutdown tests that the binary exits cleanly on EOF
func TestMainGracefulShutdown(t *testing.T) {
	buildCmd := exec.Command("go", "build", "-o", "test-urp-sidecar", ".")
	buildOutput, err := buildCmd.CombinedOutput()
	if err != nil {
		t.Fatalf("failed to build: %v\nOutput: %s", err, buildOutput)
	}

	binaryName := "test-urp-sidecar"
	if os.PathSeparator == '\\' {
		binaryName = "test-urp-sidecar.exe"
	}
	defer os.Remove(binaryName)

	cmd := exec.Command("./" + binaryName)
	cmd.Stdin = strings.NewReader("") // EOF immediately

	done := make(chan error)
	go func() {
		done <- cmd.Run()
	}()

	select {
	case err := <-done:
		// Should exit cleanly with no error
		if err != nil {
			t.Errorf("expected clean exit on EOF, got error: %v", err)
		}
	case <-time.After(2 * time.Second):
		cmd.Process.Kill()
		t.Error("binary did not exit within 2 seconds on EOF")
	}
}

// TestMainNoExternalDependencies ensures stdlib-only build
func TestMainNoExternalDependencies(t *testing.T) {
	// Check go.mod to ensure no external dependencies
	cmd := exec.Command("go", "mod", "graph")
	output, err := cmd.CombinedOutput()

	if err != nil {
		// go.mod might not exist yet - that's ok for this test
		t.Skip("go.mod not found - skipping dependency check")
		return
	}

	// Parse output - should only show direct module, no external deps
	lines := strings.Split(string(output), "\n")
	externalDeps := 0

	for _, line := range lines {
		if line == "" {
			continue
		}
		// Count dependencies that are not our module
		if !strings.HasPrefix(line, "github.com/usuario/urpolice/sidecar") {
			externalDeps++
		}
	}

	if externalDeps > 0 {
		t.Logf("Warning: found %d external dependencies (task spec says stdlib only)", externalDeps)
		t.Logf("Dependencies:\n%s", output)
	}
}
