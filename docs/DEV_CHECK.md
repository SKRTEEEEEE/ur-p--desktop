# Verificación de Desarrollo - Sidecar Tauri ↔ Go

## Checklist para Tarea #2 (Sidecar Integration)

### ✅ Pre-requisitos

Antes de ejecutar los dev checks, asegúrate de que:

1. **Binario del sidecar existe** en la nueva ubicación:

   ```bash
   ls ../../services/sidecar/cmd/urp-sidecar/test-urp-sidecar.exe
   ```

   Si no existe, compílalo:

   ```bash
   cd ../../services/sidecar
   go build -o cmd/urp-sidecar/test-urp-sidecar.exe ./cmd/urp-sidecar
   ```

2. **Dependencias instaladas**:
   ```bash
   npm install
   ```

### ✅ Dev Check #1: Iniciar app con sidecar

```bash
npm run tauri:dev
```

**Resultado esperado**:

- La aplicación se inicia sin errores
- En la consola Rust (ventana de terminal), deberías ver:
  ```
  [INFO] Sidecar process spawned with PID: <número>
  ```

**Si falla**:

- Verifica que el binario del sidecar existe (ver pre-requisitos)
- Revisa la ruta en `src-tauri/src/commands/sidecar.rs` (debe ser `services/sidecar/...`)

### ✅ Dev Check #2: Probar comunicación ping → pong

1. **Añade el botón de prueba temporalmente** a `src/App.tsx`:

   ```typescript
   import { SidecarPingButton } from './components/SidecarPingButton'

   // Dentro del componente App, añade:
   <SidecarPingButton />
   ```

2. **Ejecuta la app**:

   ```bash
   npm run tauri:dev
   ```

3. **Click en "Sidecar Ping"**

**Resultado esperado**:

- El botón muestra estado de carga brevemente
- Aparece el mensaje: **"Sidecar response: pong"** (verde)

**Si falla**:

- Abre las DevTools (F12) y revisa errores en la consola
- Verifica que el sidecar se inició correctamente (Dev Check #1)
- Revisa logs del sidecar en la terminal de Rust

### ✅ Dev Check #3: Verificar logs del sidecar

Con la app ejecutándose, el sidecar debería estar procesando peticiones.

**Logs esperados** (en la consola Rust):

```
[INFO] Sidecar process spawned with PID: 12345
```

Al hacer click en "Sidecar Ping", NO deberías ver errores como:

```
[ERROR] Failed to write to sidecar stdin
[ERROR] Failed to read from sidecar stdout
```

### ✅ Dev Check #4: Tests completos

Ejecuta todos los tests para verificar que la integración funciona:

```bash
npm run test:run
```

**Resultado esperado**:

```
✓ src/lib/sidecar/sidecar-client.test.ts (5 tests)
✓ src/lib/sidecar/sidecar-integration.test.ts (14 tests)
✓ src/components/SidecarPingButton.test.tsx (9 tests)

Test Files  11 passed (11)
Tests       71 passed (71)
```

### ✅ Dev Check #5: Quality gates

Verifica que todo el código cumple con los estándares:

```bash
npm run check:all
```

**Resultado esperado**:

- ✅ typecheck
- ✅ lint
- ✅ ast:lint
- ✅ format:check
- ✅ rust:fmt:check
- ✅ rust:clippy
- ✅ test:run (71/71 tests)
- ⚠️ rust:test (falla en Windows por problema de DLL conocido - no afecta funcionalidad)

## Troubleshooting

### Problema: "Sidecar binary not found"

**Causa**: El binario no está compilado o está en la ubicación incorrecta.

**Solución**:

```bash
cd ../../services/sidecar
go build -o cmd/urp-sidecar/test-urp-sidecar.exe ./cmd/urp-sidecar
```

### Problema: "Failed to spawn sidecar process"

**Causa**: Permisos de ejecución o antivirus bloqueando el binario.

**Solución**:

- Windows: Permitir el ejecutable en Windows Defender
- Linux/Mac: `chmod +x ../../services/sidecar/cmd/urp-sidecar/test-urp-sidecar`

### Problema: "JSON-RPC error: Method not found"

**Causa**: El método llamado no existe en el sidecar Go.

**Solución**: Actualmente solo `ping` está implementado. Verifica que estás llamando al método correcto.

### Problema: El botón se queda en "Loading..."

**Causa**: El sidecar no está respondiendo o hay un timeout.

**Solución**:

1. Verifica que el sidecar se inició (Dev Check #1)
2. Revisa logs en la consola Rust
3. Reinicia la app con `npm run tauri:dev`

## Estructura de Archivos Relevantes

```
ur-p/
├── apps/desktop-tauri/
│   ├── src/
│   │   ├── components/SidecarPingButton.tsx    # Botón de prueba
│   │   └── lib/sidecar/
│   │       ├── sidecar-client.ts               # Cliente TypeScript
│   │       └── sidecar-integration.test.ts     # Tests de integración
│   └── src-tauri/
│       └── src/commands/sidecar.rs             # Gestión del proceso Go
└── services/sidecar/
    ├── cmd/urp-sidecar/
    │   ├── main.go                             # Entry point Go
    │   └── test-urp-sidecar.exe                # Binario compilado (dev)
    └── internal/bridge/
        ├── jsonrpc.go                          # Servidor JSON-RPC
        └── types.go                            # Tipos JSON-RPC 2.0
```

## Próximos Pasos Después de Verificación

Una vez que todos los dev checks pasen:

1. ✅ **Eliminar el botón de prueba** de `src/App.tsx` (era solo para testing)
2. 📋 **Continuar con siguiente tarea** del roadmap
3. 🚀 **Build de producción**: Cuando estés listo, ejecuta `npm run tauri:build`

---

**Versión**: 1.0  
**Última actualización**: 2025-12-21  
**Relacionado con**: Tarea #2.3 - Integración Tauri ↔ Sidecar
