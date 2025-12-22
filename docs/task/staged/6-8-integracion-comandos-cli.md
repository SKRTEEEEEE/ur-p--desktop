# 🧩 Integración de Comandos CLI #6.8

Implementar la ejecución de comandos del CLI Agent666 desde la UI.

## 🏷️ Ctx

- El master plan menciona comandos: add, rm, run, checkout, kill, ps
- Los dialogs y CommandPalette ya están preparados (tarea 6-6)
- Los comandos se ejecutan via sidecar o spawn directo
- Revisar `docs/developer/tauri-commands.md` para patrones

## 🎯 Objetivo

Conectar las acciones de la UI con el CLI real de Agent666, permitiendo al usuario gestionar repos y tareas desde la aplicación desktop.

## 🔑 Key Points

- [ ] Crear comandos Tauri para ejecutar CLI:
  - `execute_agent666_cmd(cmd, args)` - Comando genérico
  - O comandos específicos: `agent666_add`, `agent666_rm`, etc.
  - Capturar stdout/stderr para feedback

- [ ] Crear servicio `cliService.ts`:
  - `addRepo(path, options)` → ejecuta `agent666 add <path>`
  - `removeRepo(path)` → ejecuta `agent666 rm <path>`
  - `runTask(repoPath, issueId?)` → ejecuta `agent666 run`
  - `checkout(repoPath)` → ejecuta `agent666 checkout`
  - `killTask(repoPath)` → ejecuta `agent666 kill`
  - `listProcesses()` → ejecuta `agent666 ps`

- [ ] Integrar con dialogs (de tarea 6-6):
  - AddRepoDialog llama a `addRepo()`
  - ConfirmDialog de rm llama a `removeRepo()`
  - Botones en RepoDetail llaman a acciones correspondientes

- [ ] Feedback de ejecución:
  - Loading state durante ejecución
  - Toast de éxito/error con mensaje del CLI
  - Añadir output a Live Feed si relevante

- [ ] Gestión de errores del CLI:
  - Exit code != 0 → extraer mensaje de stderr
  - Timeout → mensaje claro al usuario
  - CLI no encontrado → instrucciones de instalación

- [ ] Refrescar datos tras comandos:
  - Invalidar queries de TanStack tras add/rm
  - Actualizar estado inmediatamente si posible
  - Polling se encarga del resto

## 🛠️ Technical Requirements

- Timeout de 30s para comandos largos (run puede tardar)
- Kill command debe ser rápido (< 2s)
- No bloquear UI durante ejecución (async)
- Logs de debug para troubleshooting

## ⚠️ Dev Requirements

- Agent666 CLI debe estar en PATH o configurado en preferencias
- Verificar instalación con `agent666 --version` al iniciar app
- Mostrar banner si CLI no detectado

## 👮‍♂️ Dev check

- [ ] Añadir repo desde UI ejecuta comando real
- [ ] Repo aparece en lista tras añadir
- [ ] Eliminar repo ejecuta comando y desaparece de lista
- [ ] Run muestra feedback de ejecución
- [ ] Kill detiene tarea activa
- [ ] Error del CLI muestra mensaje claro
- [ ] CLI no encontrado muestra instrucciones
