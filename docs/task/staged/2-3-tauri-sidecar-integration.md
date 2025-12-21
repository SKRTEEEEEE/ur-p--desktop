# 🧩 Integración Tauri ↔ Sidecar #2.3

Conectar Tauri con el sidecar Go via spawn de proceso.

## 🏷️ Ctx

Continuación de 2-1 y 2-2. Ahora que tenemos:

- Tauri + React funcionando (2-1)
- Sidecar Go con JSON-RPC (2-2)

Toca conectarlos. Tauri lanzará el sidecar como proceso hijo y se comunicará via stdin/stdout.

## 🎯 Objetivo

Que Tauri lance el sidecar Go al iniciar y pueda enviar/recibir mensajes JSON-RPC. El frontend React podrá hacer `invoke("sidecar_ping")` que internamente llama al sidecar.

## 🔑 Key Points

- [ ] En Rust (src-tauri/), implementar gestión del sidecar:
  - Al iniciar Tauri, spawn del binario sidecar
  - Mantener handle del proceso (stdin/stdout)
  - Función para enviar JSON-RPC y esperar respuesta
- [ ] Crear comando Tauri `sidecar_ping`:
  - Envía `{"jsonrpc":"2.0","method":"ping","id":X}` al sidecar
  - Espera respuesta y la devuelve al frontend
- [ ] Copiar binario del sidecar a recursos de Tauri:
  - Configurar `tauri.conf.json` para incluir el binario
  - O usar path relativo durante desarrollo
- [ ] En React, añadir botón "Sidecar Ping" que llame a `invoke("sidecar_ping")`

## 🛠️ Technical Requirements

- Usar `std::process::Command` o `tokio::process::Command` para spawn
- Manejar errores si el sidecar no está disponible
- Considerar usar `tauri::api::process::Command` si está disponible en Tauri v2

## 👮‍♂️ Dev check

- [ ] `npm run tauri dev` inicia la app Y el sidecar (ver logs)
- [ ] Botón "Sidecar Ping" devuelve "pong" desde Go
- [ ] Al cerrar la app Tauri, el proceso sidecar también se cierra
