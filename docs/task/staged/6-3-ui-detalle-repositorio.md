# 🧩 UI - Detalle de Repositorio con Tabs #6.3

Implementar vista de detalle de repositorio con sistema de tabs para mostrar configuración, colas, historial y métricas.

## 🏷️ Ctx

- El master plan define el detalle en la sección 3.2
- Depende de `repository-store.ts` de la tarea 6-1
- Datos de config vienen de `.agent666rc.json` del repo
- Datos de historial vienen de `~/.agent666/tasks/{taskId}.json`
- Usar componente Tabs de shadcn/ui

## 🎯 Objetivo

Crear la vista principal de trabajo con un repositorio seleccionado, organizando la información en tabs para facilitar la navegación entre configuración, colas pendientes, historial de tareas y métricas agregadas.

## 🔑 Key Points

- [ ] Crear tipo `RepoConfig` en `src/types/repository.ts`:
  - `behavior`, `type`, `maxIterations`
  - `sessionFlags`, `submodules`
  - Extender tipo `Repository` con `config?: RepoConfig`

- [ ] Crear tipo `Task` en `src/types/task.ts`:
  - `id`, `issueId`, `title`, `status`
  - `totalDurationMs`, `sessions[]`, `repoPath`
  - `github?: { pr, branch, commits }`

- [ ] Crear mock data en `src/mocks/tasks.ts`:
  - Mínimo 10 tareas con diferentes estados
  - Vincular a repos del mock de repositorios
  - Incluir tareas con y sin GitHub info

- [ ] Crear componente `RepoDetail` en `src/components/repository/RepoDetail.tsx`:
  - Header: nombre, path copiable (click to copy), badges
  - Tabs: Config | Colas | Historial | Métricas
  - Acciones: Run, Checkout, Kill, Refresh (botones)

- [ ] Tab Config (`RepoConfigTab.tsx`):
  - Mostrar campos de configuración en formato key-value
  - Datos de solo lectura por ahora
  - Indicar valores por defecto vs personalizados

- [ ] Tab Colas (`RepoQueuesTab.tsx`):
  - Lista de items en `manualQueue`
  - Lista de items en `checkoutQueue`
  - Empty state si colas vacías

- [ ] Tab Historial (`RepoHistoryTab.tsx`):
  - Lista de tareas filtradas por `repoPath`
  - Cada item: issueId, título truncado, status badge, duración
  - Click en tarea → evento para navegación a detalle

- [ ] Tab Métricas (`RepoMetricsTab.tsx`):
  - Agregados: total iteraciones, tokens estimados
  - Duración promedio, tasa de éxito (%)
  - Datos calculados del historial

- [ ] Integrar en `MainWindowContent`:
  - Si `selectedRepoId !== null` → mostrar `RepoDetail`

## 🛠️ Technical Requirements

- Usar `<Tabs>` de shadcn/ui con `defaultValue="historial"`
- Path copiable con icono y toast de confirmación
- Botones de acción deshabilitados por ahora (future feature)
- Scroll independiente por cada tab

## 👮‍♂️ Dev check

- [ ] Seleccionar repo muestra `RepoDetail` en panel central
- [ ] Header con nombre y badges visible
- [ ] 4 tabs navegables (Config, Colas, Historial, Métricas)
- [ ] Tab Historial muestra lista de tareas
- [ ] Copiar path muestra toast de confirmación
- [ ] Cambiar de repo actualiza toda la vista
