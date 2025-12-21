package main

import (
	"os"

	"github.com/skrteeeeee/urpolice/sidecar/internal/bridge"
)

func main() {
	// Create JSON-RPC server reading from stdin and writing to stdout
	server := bridge.NewJSONRPCServer(os.Stdin, os.Stdout)

	// Run the server - it will process requests until stdin is closed
	if err := server.Run(); err != nil {
		// Exit with error code if something goes wrong
		os.Exit(1)
	}
}
