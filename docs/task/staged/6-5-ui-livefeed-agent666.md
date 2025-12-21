# 🧩 UI - Live Feed Adaptado a Agent666 #6.5

Adaptar el panel de Live Feed para mostrar eventos en tiempo real del CLI Agent666.

## 🏷️ Ctx

- El master plan define el Live Feed en la sección 4
- El RightSideBar ya tiene estructura base de Live Feed
- Actualmente usa eventos mock genéricos
- Los eventos reales vendrán del CLI Agent666 vía sidecar

## 🎯 Objetivo

Especializar el Live Feed existente para mostrar eventos específicos de Agent666, manteniendo la estructura pero adaptando tipos, iconos y comportamientos al contexto del CLI.

## 🔑 Key Points

- [ ] Extender tipo `FeedEvent` en `src/types/feed.ts`:
  - Mantener: id, type, timestamp, content, metadata
  - Añadir: `repoId?` para vincular a repo
  - Añadir: `taskId?` para vincular a tarea
  - Añadir: `severity?`: 'info' | 'warning' | 'error' | 'success'

- [ ] Actualizar mock events en RightSideBar o crear `src/mocks/feedEvents.ts`:
  - Eventos de Agent666: task_start, task_end, iteration, git_push
  - Eventos de error: compile_fail, test_fail, timeout
  - Eventos de éxito: pr_created, tests_passed
  - Vincular algunos eventos a repos mock

- [ ] Crear `FeedStore` en `src/store/feed-store.ts`:
  - Estado: `events[]`, `isPaused`, `filterQuery`, `filterByRepo`
  - Acciones: `addEvent`, `clearEvents`, `togglePause`, `setFilter`
  - Límite de eventos (max 500, FIFO)

- [ ] Actualizar componente `RightSideBar`:
  - Usar FeedStore en lugar de estado local
  - Añadir filtro por repo (dropdown con repos del store)
  - Iconos específicos por tipo de evento Agent666
  - Colores de severidad más claros

- [ ] Crear componente `FeedEventItem` para cada evento:
  - Icono según tipo (git, test, build, error)
  - Click en evento con repoId navega al repo
  - Click en evento con taskId navega a la tarea
  - Indicador visual si es del repo seleccionado

- [ ] Añadir indicador de conexión al CLI:
  - Usar estado de systemStatus existente
  - Badge en header del feed
  - Mensaje claro si CLI desconectado

## 🛠️ Technical Requirements

- Transición al añadir nuevos eventos
- Auto-scroll con detección de scroll manual
- Filtro de repo debounced 200ms
- Limpiar eventos al desmontar no es necesario (persistir en store)

## 👮‍♂️ Dev check

- [ ] Feed muestra eventos mock de Agent666
- [ ] Filtro por repo funciona (dropdown visible)
- [ ] Eventos muestran iconos apropiados
- [ ] Click en evento con repoId selecciona el repo
- [ ] Pause/Resume funciona desde store
- [ ] Clear limpia todos los eventos
- [ ] Indicador de conexión al CLI visible
