# 🧩 UI - MainWindowContent Dashboard #6.2

Implementar página Dashboard como vista por defecto cuando no hay repositorio seleccionado.

## 🏷️ Ctx

- El master plan define el Dashboard en la sección 3.1
- Datos provienen de `~/.agent666/tasks/index.json`
- Actualmente el MainWindowContent muestra `PredictionPanel`
- Revisar estructura de estado con `repository-store.ts` (tarea 6-1)
- Seguir patrones de `docs/developer/state-management.md`

## 🎯 Objetivo

Crear un dashboard informativo que muestre métricas globales de Agent666, proporcionando una visión general del estado del sistema cuando el usuario abre la app.

## 🔑 Key Points

- [ ] Crear tipo `GlobalStats` en `src/types/stats.ts`:
  - `totalTasks`, `completed`, `errors`
  - `avgDurationMs`, `tokenEstimate`
  - `sessionReuseRate`, `mostActiveRepo`
  - `todayStats`: { tasks, success, errors, totalTimeMs }

- [ ] Crear mock data en `src/mocks/globalStats.ts`:
  - Stats globales realistas
  - Stats del día actual
  - Simular datos para gráfico timeline

- [ ] Crear componente `Dashboard` en `src/components/dashboard/Dashboard.tsx`:
  - Layout grid con tarjetas de métricas
  - Sección de stats globales (4 tarjetas principales)
  - Sección de stats del día
  - Placeholder para gráfico timeline (futuro)

- [ ] Crear componente `StatCard` para cada métrica:
  - Icono, título, valor principal
  - Subtítulo o tendencia opcional
  - Variantes de color según tipo

- [ ] Crear componente `TodayStats` para métricas diarias:
  - Tareas completadas hoy (éxito/error)
  - Tiempo total IA
  - Porcentaje éxito del día

- [ ] Integrar en `MainWindowContent`:
  - Si `selectedRepoId === null` → mostrar Dashboard
  - Si hay repo seleccionado → mantener vista actual (o placeholder)
  - Escuchar cambios del store de repositorios

## 🛠️ Technical Requirements

- Grid responsivo (2 columnas en móvil, 4 en desktop)
- Transición suave al cambiar de vista
- Formato números: duración en "Xh Ym", tokens con separador de miles
- Empty state si no hay datos

## 👮‍♂️ Dev check

- [ ] Dashboard visible al abrir la app (sin repo seleccionado)
- [ ] Mínimo 4 tarjetas de métricas globales visibles
- [ ] Sección "Hoy" con stats del día
- [ ] Al seleccionar un repo, Dashboard desaparece
- [ ] Al deseleccionar repo, Dashboard vuelve a aparecer
