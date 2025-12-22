# 🧩 UI - Detalle de Tarea #6.4

Implementar vista completa de una tarea individual con timeline, sesiones, resultados y errores.

## 🏷️ Ctx

- El master plan define el detalle en la sección 3.3
- Depende de tipos `Task` de la tarea 6-3
- Datos completos vienen de `~/.agent666/tasks/{taskId}.json`
- Esta vista se accede desde el tab Historial del repo

## 🎯 Objetivo

Crear una vista detallada de una tarea específica que permita al usuario entender el flujo completo de ejecución, incluyendo sesiones, llamadas a sub-droids, resultados y errores.

## 🔑 Key Points

- [ ] Extender tipo `Task` en `src/types/task.ts`:
  - `sessions: TaskSession[]` con tipo test/code
  - `calls: DroidCall[]` para sub-droids
  - `result?: { branch, commits[], files[] }`
  - `errors?: TaskError[]`
  - `config`: parámetros usados
  - `metrics`: tokens, duración, iteraciones

- [ ] Crear tipo `TaskSession` y `DroidCall`:
  - Session: id, type, startTime, endTime, output
  - DroidCall: droidName, command, duration, success

- [ ] Crear mock data extendido en `src/mocks/tasks.ts`:
  - Añadir datos completos de sesiones y calls
  - Incluir tarea con errores para testing
  - Incluir tarea exitosa con resultado GitHub

- [ ] Crear componente `TaskDetail` en `src/components/task/TaskDetail.tsx`:
  - Header: issueId, título, badges status
  - Botón "Volver" para regresar a lista
  - Secciones: Timeline, Sessions, Result, Errors, Config

- [ ] Crear componente `TaskTimeline`:
  - Visualización vertical de eventos
  - Marcas de tiempo relativas
  - Iconos por tipo de evento

- [ ] Crear componente `TaskSessions`:
  - Lista de sesiones (test/code)
  - Cada sesión con duración y output colapsable

- [ ] Crear componente `TaskResult`:
  - Si existe: branch, lista de commits, archivos modificados
  - Links a GitHub si disponible
  - Empty state si no hay resultado

- [ ] Crear componente `TaskErrors`:
  - Lista de errores con mensaje y stack
  - Formato monospace para stack traces
  - Oculto si no hay errores

- [ ] Gestión de navegación:
  - Añadir `selectedTaskId` al store de repositorios
  - O crear store específico de navegación
  - Breadcrumb: Repo > Historial > Tarea

## 🛠️ Technical Requirements

- Scroll vertical para contenido largo
- Secciones colapsables para sesiones y errores
- Timeline responsive (vertical siempre)
- Links externos abren en navegador del sistema

## 👮‍♂️ Dev check

- [ ] Click en tarea del historial abre TaskDetail
- [ ] Header muestra id y título de la tarea
- [ ] Timeline muestra eventos ordenados
- [ ] Sesiones colapsables funcionan
- [ ] Resultado muestra info de GitHub (si existe)
- [ ] Errores visibles en tarea con errores
- [ ] Botón "Volver" regresa al historial
