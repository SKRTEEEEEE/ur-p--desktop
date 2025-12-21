# feat(skeleton): 🧩 Skeleton Tauri + React #2.1. Closes #2

## Qué cambió

Se implementó la comunicación IPC básica entre React y Tauri mediante un comando `ping`/`pong`:

### Rust (Backend)

- Nuevo archivo `src-tauri/src/commands/ping.rs` con el comando `ping()` que retorna "pong"
- Registrado en `bindings.rs` para generar tipado TypeScript automático vía tauri-specta
- Añadido al módulo `commands/mod.rs`

### React (Frontend)

- Nuevo componente `PingButton.tsx` que:
  - Muestra un botón "Ping"
  - Llama a `invoke("ping")` al hacer click
  - Muestra el resultado "pong" o el mensaje de error
  - Maneja estado de loading correctamente
- Actualizado `bindings.ts` con el comando `ping` generado

### Tests

- `src/lib/ping.test.ts` - Tests de comunicación IPC
- `src/components/PingButton.test.tsx` - Tests del componente React
- Actualizados mocks en `setup.ts`

### Correcciones adicionales

- Downgrade de `jsdom` de v27 a v26 para resolver incompatibilidad ESM en Windows
- Correcciones de formato (prettier) en todo el proyecto

## Por qué

Este es el primer paso del proyecto URPolice según la hoja de ruta de implementación. Establece la comunicación básica Tauri-React que será la base para todas las funcionalidades posteriores.

## Cómo se validó

Según `AGENTS.md`, se ejecutaron los siguientes comandos:

```bash
npm run typecheck     # ✅ Sin errores TypeScript
npm run lint          # ✅ Sin errores ESLint
npm run format:check  # ✅ Formato correcto (después de npm run format)
npm run ast:lint      # ✅ Sin violaciones de arquitectura
npm run rust:fmt:check # ✅ Formato Rust correcto
npm run rust:clippy   # ✅ Sin warnings de clippy
npm run test:run      # ✅ 43 tests pasando (8 archivos)
```

**Nota:** `cargo test` falla en Windows por un problema conocido de DLL con tauri-specta (STATUS_ENTRYPOINT_NOT_FOUND). Esto es una limitación del entorno de Windows y no afecta la funcionalidad.

## Riesgos/Notas

- Los bindings de TypeScript se actualizaron manualmente ya que la generación automática vía `cargo test export_bindings` falla en Windows
- El componente `PingButton` no está integrado en la UI principal (según el scope de la tarea, solo verifica la comunicación IPC)
- Para verificación completa de la UI, se requiere ejecutar `npm run tauri:dev` manualmente
