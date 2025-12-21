# 🧩 UI - LeftSideBar Repositorios #6.1

Transformar el panel izquierdo de lista de sesiones a lista de repositorios gestionados por Agent666.

## 🏷️ Ctx

- El master plan está en `docs/task/5-masteplan-agent666.md`
- Actualmente el LeftSideBar muestra `SessionList` con sesiones mock
- Agent666 gestiona repositorios con estados: idle | working | pending | error
- Los datos provienen de `~/.agent666/.agent666rc.json`
- Revisar `docs/developer/architecture-guide.md` para patrones de estado

## 🎯 Objetivo

Implementar el panel de lista de repositorios como punto de entrada principal para navegar entre repos gestionados. Este panel será el eje central de navegación de la aplicación Agent666.

## 🔑 Key Points

- [ ] Crear tipo `Repository` en `src/types/repository.ts`:
  - `id`, `name` (basename del path), `path` completo
  - `status`: 'idle' | 'working' | 'pending' | 'error'
  - `mode`: 'auto' | 'manual'
  - `currentTask?`: { id, title }
  - `queueCount`: número de items en cola
  - `githubEnabled`: boolean

- [ ] Crear mock data en `src/mocks/repositories.ts`:
  - Mínimo 5 repositorios con diferentes estados
  - Incluir repos con colas llenas y vacías
  - Simular diferentes modos (auto/manual)

- [ ] Crear `RepositoryStore` en `src/store/repository-store.ts`:
  - Estado: `repositories[]`, `selectedRepoId`, `filter`, `sortBy`
  - Acciones: `setRepositories`, `selectRepository`, `setFilter`, `setSortBy`
  - Seguir patrón selector (no destructuring)

- [ ] Crear componente `RepositoryList` en `src/components/repositories/RepositoryList.tsx`:
  - Mostrar cada repo con: nombre, badge estado (color), icono modo, contador cola
  - Si working: mostrar tarea actual truncada
  - Icono GitHub si `githubEnabled`
  - Click selecciona repo (actualizar store)

- [ ] Crear componente `RepositoryItem` para renderizar cada item:
  - Colores de estado: idle=gris, working=azul, pending=amarillo, error=rojo
  - Hover state con fondo suave
  - Selected state con borde lateral

- [ ] Integrar filtros y ordenación:
  - Barra de búsqueda por nombre (debounced)
  - Dropdown filtro por estado
  - Toggle ordenar: actividad reciente / alfabético

- [ ] Actualizar `LeftSideBar.tsx` para usar `RepositoryList`

## 🛠️ Technical Requirements

- Usar `useMemo` para filtrar/ordenar lista
- Debounce búsqueda 300ms
- Transiciones suaves en hover/select
- Altura item: ~60px para mostrar info secundaria
- Empty state cuando no hay repos

## 👮‍♂️ Dev check

- [ ] Panel izquierdo muestra lista de 5+ repos mock
- [ ] Click en repo lo selecciona (borde visible)
- [ ] Filtro por nombre funciona
- [ ] Filtro por estado funciona
- [ ] Ordenación cambia el orden visible
- [ ] Badges de estado muestran colores correctos
