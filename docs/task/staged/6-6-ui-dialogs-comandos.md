# 🧩 UI - Dialogs y CommandPalette Agent666 #6.6

Implementar diálogos específicos de Agent666 y extender el CommandPalette con comandos del CLI.

## 🏷️ Ctx

- El master plan define los dialogs en la sección 5
- Ya existe `CommandPalette` en `src/components/command-palette/`
- Ya existe `PreferencesDialog` en `src/components/preferences/`
- Los comandos CLI son: add, rm, run, checkout, kill, ps
- Revisar `docs/developer/command-system.md` para patrones

## 🎯 Objetivo

Ampliar el sistema de comandos y diálogos para incluir las acciones principales de Agent666, permitiendo al usuario gestionar repos y tareas desde el teclado.

## 🔑 Key Points

- [ ] Extender CommandPalette con comandos Agent666:
  - `add` - Abre AddRepoDialog
  - `rm` - Elimina repo seleccionado (con confirmación)
  - `run` - Ejecuta tarea en repo seleccionado
  - `checkout` - Procesa cola checkout del repo
  - `kill` - Detiene tarea actual
  - `ps` - Lista procesos activos (toast o sidebar)
  - Los comandos sin acción real muestran toast informativo

- [ ] Crear `AddRepoDialog` en `src/components/dialogs/AddRepoDialog.tsx`:
  - Input para path del directorio
  - Botón "Seleccionar carpeta" (usa file picker nativo)
  - Opciones básicas: modo (auto/manual), GitHub enabled
  - Botones: Cancelar, Añadir
  - Validación: path existe y es directorio

- [ ] Crear `ConfirmDialog` genérico en `src/components/dialogs/ConfirmDialog.tsx`:
  - Props: title, message, confirmText, cancelText, onConfirm
  - Variante danger para acciones destructivas (rm)
  - Usar para eliminar repo y kill task

- [ ] Extender `PreferencesDialog`:
  - Añadir sección Agent666 con:
    - Intervalo de polling (slider 2-10s)
    - Path del CLI Agent666 (input + browse)
  - Mantener secciones existentes

- [ ] Registrar comandos en `src/lib/commands/`:
  - Crear archivo `agent666-commands.ts`
  - Seguir patrón existente de comandos
  - Importar y registrar en `index.ts`

- [ ] Añadir shortcuts de teclado:
  - `Ctrl+N` - Add repo
  - `Ctrl+R` - Run (si repo seleccionado)
  - `Ctrl+Shift+K` - Kill (si hay tarea activa)

## 🛠️ Technical Requirements

- File picker usa API nativa de Tauri (dialog:open)
- Comandos deshabilitados si no aplican (rm sin repo seleccionado)
- Toast feedback para todas las acciones
- Shortcuts no interfieren con inputs activos
- i18n para todos los textos de dialogs

## 👮‍♂️ Dev check

- [ ] Ctrl+K abre CommandPalette con comandos Agent666
- [ ] Comando `add` abre AddRepoDialog
- [ ] AddRepoDialog permite seleccionar carpeta
- [ ] Comando `rm` muestra confirmación antes de eliminar
- [ ] PreferencesDialog tiene sección Agent666
- [ ] Shortcuts funcionan (Ctrl+N, Ctrl+R, etc.)
- [ ] Comandos inválidos muestran toast de error
