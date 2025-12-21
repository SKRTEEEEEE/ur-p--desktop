# 🧩 Integración de Datos con Polling #6.7

Implementar la capa de servicios para leer datos reales de Agent666 con sistema de polling configurable.

## 🏷️ Ctx

- El master plan define el origen de datos en la sección 6
- Datos en tiempo real: `~/.agent666/.agent666rc.json`
- Historial: `~/.agent666/tasks/index.json` y `{taskId}.json`
- Ya existen servicios mock en `src/services/`
- Usar TanStack Query para cache y polling

## 🎯 Objetivo

Crear la infraestructura de servicios para leer datos del sistema de archivos de Agent666, implementando polling para mantener la UI sincronizada con cambios externos.

## 🔑 Key Points

- [ ] Crear comandos Tauri en `src-tauri/src/`:
  - `read_agent666_config()` - Lee .agent666rc.json
  - `read_tasks_index()` - Lee tasks/index.json
  - `read_task_detail(taskId)` - Lee tasks/{taskId}.json
  - Usar `tauri-specta` para tipos

- [ ] Crear servicio `agent666Service.ts`:
  - `getConfig()` - Llama a comando Tauri
  - `getTasksIndex()` - Llama a comando Tauri
  - `getTaskDetail(taskId)` - Llama a comando Tauri
  - Fallback a mock si USE_MOCK=true

- [ ] Crear hooks con TanStack Query en `src/hooks/`:
  - `useAgent666Config()` con polling configurable
  - `useTasksIndex()` con staleTime mayor
  - `useTaskDetail(taskId)` bajo demanda
  - Configurar refetchInterval desde preferences

- [ ] Integrar con stores existentes:
  - `repository-store` consume datos de config
  - Transformar datos de .agent666rc.json a tipo Repository
  - Mantener selectedRepoId al refrescar

- [ ] Gestión de errores:
  - Error de lectura → toast con opción reintentar
  - Archivo no encontrado → estado "CLI no detectado"
  - Parseo fallido → log + fallback a último valor válido

- [ ] Sincronización manual:
  - Botón "Refresh" en header o footer
  - Comando en CommandPalette: `refresh`
  - Invalidar queries manualmente

## 🛠️ Technical Requirements

- Polling default: 3 segundos para config
- Polling desactivable cuando ventana no visible
- Usar `visibilitychange` event
- Cache de TanStack Query para evitar lecturas duplicadas
- Manejo de archivos grandes (tasks/ puede crecer)

## ⚠️ Dev Requirements

- Tener Agent666 CLI instalado para testing real
- Alternativa: crear archivos mock en ~/.agent666/ manualmente
- El sidecar Go no es necesario para esta tarea (lectura directa)

## 👮‍♂️ Dev check

- [ ] App lee datos de ~/.agent666/.agent666rc.json
- [ ] Lista de repos se actualiza automáticamente (polling)
- [ ] Cambiar archivo externo refleja en UI tras intervalo
- [ ] Error de lectura muestra toast
- [ ] Botón Refresh fuerza recarga inmediata
- [ ] Funciona en modo mock (USE_MOCK=true)
- [ ] No hay fugas de memoria (cleanup de polling)
