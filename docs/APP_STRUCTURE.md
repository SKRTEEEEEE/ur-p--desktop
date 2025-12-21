# Estructura de la Aplicación URPolice Desktop

## Monorepo Layout

```
ur-p/                              # Raíz del monorepo
├── apps/
│   └── desktop-tauri/             # Aplicación desktop (este directorio)
│       ├── src/                   # Frontend React + TypeScript
│       ├── src-tauri/             # Backend Tauri + Rust
│       └── docs/                  # Documentación de desarrollo
└── services/
    └── sidecar/                   # 🧩 Proceso sidecar en Go (JSON-RPC)
        ├── cmd/urp-sidecar/       # Entry point del sidecar
        ├── internal/bridge/       # Comunicación JSON-RPC 2.0
        ├── internal/observer/     # (Futuro) Análisis de código
        ├── internal/predictor/    # (Futuro) Predicciones LLM
        └── internal/vector/       # (Futuro) Gestión de embeddings
```

## Arquitectura de Tres Capas

### 1. Frontend (React + TypeScript)

**Ubicación**: `apps/desktop-tauri/src/`

**Responsabilidades**:

- Interfaz de usuario (Tauri v2 + React 19)
- Gestión de estado UI (Zustand v5)
- Comunicación con backend Tauri vía comandos type-safe (tauri-specta)
- Internacionalización (i18next)

**Stack clave**:

- React 19.x + Vite 7.x
- shadcn/ui v4 + Tailwind v4
- Zustand v5 para estado global
- TanStack Query para datos persistentes
- Vitest v4 + Testing Library

**Patrones principales**:

- State Onion: `useState → Zustand → TanStack Query`
- Type-safe commands desde `@/lib/tauri-bindings`
- Selector syntax en Zustand (no destructuring)

### 2. Backend (Tauri + Rust)

**Ubicación**: `apps/desktop-tauri/src-tauri/`

**Responsabilidades**:

- Comandos IPC entre React y Rust
- Gestión del proceso sidecar (spawn/shutdown)
- Comunicación JSON-RPC con el sidecar
- Acceso a sistema de archivos y recursos nativos

**Stack clave**:

- Tauri v2.x
- tauri-specta para type-safe bindings
- serde para JSON serialization
- Formato moderno Rust: `format!("{variable}")`

**Módulos principales**:

- `commands/ping.rs` - Comando básico de comunicación IPC
- `commands/sidecar.rs` - Gestión del proceso sidecar Go

### 3. Sidecar (Go + JSON-RPC)

**Ubicación**: `../../services/sidecar/`

**Responsabilidades**:

- Proceso hijo spawneado por Tauri
- Comunicación JSON-RPC 2.0 sobre stdin/stdout
- "Cerebro" de URPolice: análisis, predicciones, vectorización

**Stack clave**:

- Go 1.25.3
- Stdlib únicamente (sin dependencias externas)
- JSON-RPC 2.0 estricto
- Transporte: pipes stdin/stdout

**Módulos implementados**:

- `internal/bridge/` - Servidor JSON-RPC 2.0
  - `types.go` - Estructuras JSON-RPC
  - `jsonrpc.go` - Loop de servidor
- `cmd/urp-sidecar/main.go` - Entry point

**Módulos futuros** (placeholders):

- `internal/observer/` - Análisis de código
- `internal/predictor/` - Predicciones con LLM
- `internal/vector/` - Gestión de embeddings

## Flujo de Comunicación

```
┌─────────────────────────────────────────────────────────────────┐
│                         React Frontend                          │
│  (src/)                                                         │
│                                                                 │
│  import { commands } from '@/lib/tauri-bindings'                │
│  const result = await commands.sidecarPing()                    │
└───────────────────────┬─────────────────────────────────────────┘
                        │ IPC (tauri-specta)
                        ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Tauri Backend (Rust)                       │
│  (src-tauri/)                                                   │
│                                                                 │
│  #[tauri::command]                                              │
│  pub fn sidecar_ping() -> Result<String, String> {              │
│      send_jsonrpc_request("ping", id)                           │
│  }                                                              │
└───────────────────────┬─────────────────────────────────────────┘
                        │ JSON-RPC 2.0 (stdin/stdout)
                        ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Go Sidecar Process                           │
│  (../../services/sidecar/)                                      │
│                                                                 │
│  func (s *Server) handleRequest(req JSONRPCRequest) {           │
│      if req.Method == "ping" {                                  │
│          return JSONRPCResponse{Result: "pong"}                 │
│      }                                                          │
│  }                                                              │
└─────────────────────────────────────────────────────────────────┘
```

**Detalle del protocolo JSON-RPC**:

1. **Request** (Tauri → Sidecar vía stdin):

   ```json
   { "jsonrpc": "2.0", "method": "ping", "id": 1 }
   ```

2. **Response** (Sidecar → Tauri vía stdout):
   ```json
   { "jsonrpc": "2.0", "result": "pong", "id": 1 }
   ```

## Cambios de Ubicación

### Antes (tareas 2.2, 2.3 iniciales)

```
ur-p/apps/desktop-tauri/
└── urpolice/sidecar/     # ❌ Ubicación antigua
```

### Ahora (estructura monorepo)

```
ur-p/
├── apps/desktop-tauri/   # App desktop
└── services/sidecar/     # ✅ Ubicación actual
```

**Razón del cambio**: Separación clara entre aplicaciones (`apps/`) y servicios compartidos (`services/`) en arquitectura monorepo.

**Implicaciones**:

1. **Path en desarrollo** (`src-tauri/src/commands/sidecar.rs`):

   ```rust
   let project_root = app_config_dir
       .parent()
       .and_then(|p| p.parent())
       .and_then(|p| p.parent())  // Sube 3 niveles: desktop-tauri/ → apps/ → ur-p/
       .ok_or("Failed to resolve project root")?;

   let sidecar_path = project_root
       .join("services")    // ✅ Actualizado a services/
       .join("sidecar")
       .join("cmd")
       .join("urp-sidecar")
       .join(binary_name);
   ```

2. **Path en producción** (`src-tauri/src/commands/sidecar.rs`):

   ```rust
   let resource_dir = app_handle.path().resource_dir()?;
   let sidecar_path = resource_dir.join("binaries").join(binary_name);
   ```

3. **Bundling** (`tauri.conf.json`):

   ```json
   "externalBin": [
     "../../../services/sidecar/cmd/urp-sidecar/urp-sidecar"
   ]
   ```

   - Tauri automáticamente añade el sufijo de arquitectura (ej: `-x86_64-pc-windows-msvc.exe`)
   - El binario debe existir con ese sufijo antes del build

## Tareas Completadas

### ✅ #2.1 - Skeleton Tauri + React (b98e66d)

- Comunicación IPC básica Tauri ↔ React
- Comando `ping` → `pong`
- Type-safe bindings con tauri-specta
- Stack completo: React 19, Vite 7, Vitest 4, Tauri v2

**Ver**: `docs/task/end/2-1-skeleton-tauri-react.md`

### ✅ #2.2 - Sidecar Go Base (8b06f49)

- Estructura base del sidecar en Go
- Servidor JSON-RPC 2.0 sobre stdin/stdout
- Método `ping` → `pong` como demostración
- Tests unitarios e integración
- **Ubicación inicial**: `urpolice/sidecar/` (antes del cambio)

**Ver**: `docs/task/end/2-2-sidecar-go-base.md`

### ✅ #2.3 - Integración Tauri ↔ Sidecar (0937308)

- Spawn del proceso sidecar desde Tauri
- Comunicación bidireccional JSON-RPC 2.0
- Comando `sidecar_ping()` desde React
- 71 tests pasando (TypeScript)
- **Ubicación**: Migrado a `../../services/sidecar/`

**Ver**: `docs/task/end/2-3-tauri-sidecar-integration.md`

## Referencias

- **Documentación completa**: `docs/developer/README.md`
- **Patrones de arquitectura**: `docs/developer/architecture-guide.md`
- **Gestión de estado**: `docs/developer/state-management.md`
- **Comandos Tauri**: `docs/developer/tauri-commands.md`
- **Análisis estático**: `docs/developer/static-analysis.md`

---

**Versión**: 1.1
**Última actualización**: 2025-12-21
**Estado**: ✅ Funcional con rutas corregidas y bundling configurado
**Basado en**: Tareas #2.1, #2.2, #2.3
