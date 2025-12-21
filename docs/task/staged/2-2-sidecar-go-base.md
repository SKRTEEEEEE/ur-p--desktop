# 🧩 Sidecar Go - Estructura Base #2.2

Crear el sidecar en Go con comunicación JSON-RPC sobre stdin/stdout.

## 🏷️ Ctx

Según [implementacion.opus.md](../../bs/implementacion.opus.md), el sidecar Go es el "cerebro" de URPolice.

- Reutilizará código de urp-cli (vector/, graph/, provider/)
- Comunicación con Tauri via JSON-RPC sobre stdin/stdout
- Por ahora solo establecer la estructura y el protocolo de comunicación

## 🎯 Objetivo

Crear la estructura del sidecar Go con un servidor JSON-RPC básico que responda a comandos desde Tauri via stdin/stdout.

## 🔑 Key Points

- [ ] Crear estructura de carpetas del sidecar:
  ```
  urpolice/sidecar/
  ├── cmd/
  │   └── urp-sidecar/
  │       └── main.go       # Entry point
  ├── internal/
  │   ├── bridge/
  │   │   └── jsonrpc.go    # Servidor JSON-RPC stdin/stdout
  │   ├── observer/         # Vacío por ahora
  │   ├── predictor/        # Vacío por ahora
  │   └── vector/           # Vacío por ahora
  └── go.mod
  ```
- [ ] Implementar servidor JSON-RPC mínimo en bridge/:
  - Leer líneas de stdin (cada línea = un request JSON-RPC)
  - Parsear request: `{"jsonrpc":"2.0","method":"ping","id":1}`
  - Responder por stdout: `{"jsonrpc":"2.0","result":"pong","id":1}`
- [ ] Crear go.mod con nombre `github.com/usuario/urpolice/sidecar` (ajustar según repo)
- [ ] Verificar que compila: `go build ./cmd/urp-sidecar`

## 🛠️ Technical Requirements

- Go 1.21+
- No dependencias externas por ahora (stdlib pura para JSON-RPC)
- El binario debe ser portable (sin CGO si es posible)

## 👮‍♂️ Dev check

- [ ] `go build ./cmd/urp-sidecar` genera binario sin errores
- [ ] Test manual:
  ```bash
  echo '{"jsonrpc":"2.0","method":"ping","id":1}' | ./urp-sidecar
  # Debe devolver: {"jsonrpc":"2.0","result":"pong","id":1}
  ```
