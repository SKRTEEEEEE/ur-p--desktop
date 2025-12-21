---
type: spec
---
# Vista Agent666 - Especificacion UI Desktop Tauri
> date: 21.12.2025

## 1. Arquitectura de Layout

Sigue el patron de desktop-tauri con MainWindow, tres paneles redimensionables y footer.

### 1.1 TitleBar
- Logo Agent666 + Titulo de la app
- Indicador de conexion al servicio Agent666 CLI (verde/rojo/amarillo)
- Controles de ventana (minimizar, maximizar, cerrar)

### 1.2 Layout de 3 Paneles (ResizablePanelGroup)
- **LeftSideBar (20% default)**: Lista de repositorios gestionados
- **MainWindowContent (60% default)**: Panel central contextual segun seleccion
- **RightSideBar (20% default)**: Live Feed de eventos del CLI

### 1.3 Footer (StatusBar)
- Contador: X repositorios, Y tareas activas, Z en cola
- Indicador Live (pulso verde si hay actividad)
- Ultima sincronizacion: timestamp

## 2. LeftSideBar - Lista de Repositorios

### 2.1 Datos Mostrados por Repositorio
- Nombre del repo (basename del path)
- Estado: idle | working | pending | error (badge con color)
- Modo: auto | manual (icono diferenciado)
- Tarea actual (si working): ID + titulo truncado
- Contador de cola: items en manualQueue + checkoutQueue
- GitHub enabled: icono si true

### 2.2 Interacciones
- Click en repo: selecciona y muestra detalles en MainWindowContent
- Doble click: abre directorio en explorador (futuro)
- Boton + en header: abre dialogo para añadir repo (comando `add`)
- Menu contextual (click derecho): eliminar repo (comando `rm`)

### 2.3 Filtros y Ordenacion
- Barra de busqueda por nombre
- Filtro por estado (dropdown)
- Ordenar: actividad reciente / alfabetico / manual primero

## 3. MainWindowContent - Panel Central

Cambia segun el contexto seleccionado. Paginas disponibles:

### 3.1 Pagina: Dashboard (sin seleccion)
Datos de `index.json`: totalTasks, completed/errors, avgDurationMs, tokenEstimate,
sessionReuseRate, mostActiveRepo. Metricas del dia filtradas por completedAt:
tareas hoy (exito/error), tiempo IA total, grafico timeline.

### 3.2 Pagina: Detalle de Repositorio (repo seleccionado)
Header: nombre, path copiable, badges estado/modo.

**Tab Config** (de .agent666rc.json):
- behavior, type, maxIterations, sessionFlags, submodules

**Tab Colas** (de .agent666rc.json):
- manualQueue y checkoutQueue con items

**Tab Historial** (tasks/{taskId}.json filtrado por repoPath):
Lista de tasks con issueId, title, status, totalDurationMs, sessions, github info.

**Tab Metricas** (agregado): iterations, tokenEstimate, avgDuration, tasa exito.

Acciones: Run, Checkout, Kill, Refresh

### 3.3 Pagina: Detalle de Task (click en task del historial)
Vista completa de tasks/{taskId}.json: timeline visual, sessions (test/code),
calls a sub-droids, result (branch, commits, files), errors, config y metricas.

### 3.4 Pagina: Colas Globales
Vista unificada de todas las colas de todos los repos.

### 3.5 Pagina: Reportes (futuro)
Estadisticas agregadas, exportacion, graficos de tendencia.

## 4. RightSideBar - Live Feed

### 4.1 Datos del Feed
Eventos en tiempo real del CLI Agent666:
- Tipo: command | output | error
- Timestamp
- Contenido (texto, puede ser multilinea)
- Metadata: duracion, exit code

### 4.2 Controles
- Pause/Resume: detiene scroll automatico
- Clear: limpia el feed
- Filtro de busqueda por contenido
- Indicador de conexion (connected/disconnected/reconnecting)

### 4.3 Comportamiento
- Auto-scroll al ultimo evento
- Boton "Jump to latest" si scroll manual
- Copy al clipboard por evento (hover)

## 5. Dialogs y Modales

### 5.1 CommandPalette (Ctrl+K)
Acceso rapido a comandos: add, rm, run, checkout, kill, ps.

### 5.2 PreferencesDialog
- Intervalo de polling (2-10 segundos)
- Tema: system/light/dark
- Ordenacion por defecto
- Path del CLI Agent666

### 5.3 AddRepoDialog
Selector de directorio + opciones interactivas (equivalente a `add -i`).

## 6. Origen de Datos

### 6.1 Estado en Tiempo Real
`~/.agent666/.agent666rc.json`:
- Lista de repositorios con config (workMode, behavior, github, etc)
- Colas: manualQueue, checkoutQueue
- Estado actual: idle/working, currentIssue

### 6.2 Historial y Metricas
`~/.agent666/tasks/`:
- `index.json`: stats globales, indices byRepo y bySessions
- `{taskId}.json`: detalle completo (timeline, sessions, calls, result, errors, metricas)

### 6.3 Sincronizacion
- Polling de .agent666rc.json (default 3s, configurable)
- Lectura de tasks/ bajo demanda (historial, metricas)
- Refresh manual desde UI

### 6.4 Comandos CLI
Via tauri-specta: add, rm, run, checkout, kill, ps

## 7. Estados Especiales

### 7.1 Sin Repositorios
Empty state en LeftSideBar con boton "Add Repository".

### 7.2 CLI No Detectado
Banner de error en TitleBar. Instrucciones para iniciar Agent666.

### 7.3 Error de Lectura
Toast de error con opcion de reintentar o abrir archivo manualmente.
