# 🧩 UI - Layout Base del Centro de Control #3.1

Crear la estructura visual principal del Centro de Control.

## 🏷️ Ctx

Según [definition.md](../../bs/definition.md):

> Un centro de control, donde el user ver COMO ACTUARIA el AgentCLI propio

El Centro de Control es la pieza central de URPolice. Debe ser visualmente claro y funcional desde el día 1.

## 🎯 Objetivo

Implementar el layout principal con todas las áreas definidas, usando datos mock para simular el funcionamiento.

## 🔑 Key Points

- [ ] Estructura de layout (3 columnas):
  ```
  ┌─────────────────────────────────────────────────┐
  │  Header: Logo + Estado conexión + Config       │
  ├────────┬──────────────────────┬────────────────┤
  │ Panel  │  Panel Central       │  Panel         │
  │ Izq    │  - Predicciones      │  Derecho       │
  │        │  - Qué haría UR-P    │                │
  │ Lista  │                      │  Live Feed     │
  │ Sesiones│                     │  del AgentCLI  │
  │        │                      │  observado     │
  ├────────┴──────────────────────┴────────────────┤
  │  Footer: Stats rápidas (sesiones, predicciones)│
  └─────────────────────────────────────────────────┘
  ```
- [ ] Usar librería de componentes (shadcn/ui recomendado)
- [ ] Tema oscuro por defecto (los devs lo agradecen)
- [ ] Componentes placeholder con datos mock hardcodeados
- [ ] Responsive: funcionar bien en ventana de 1200px+

## 🛠️ Technical Requirements

- React 18 + TypeScript
- Tailwind CSS + shadcn/ui (o similar)
- Estructura de carpetas: `src/components/`, `src/layouts/`

## 👮‍♂️ Dev check

- [ ] `npm run tauri dev` muestra el layout completo
- [ ] Los 3 paneles son visibles y tienen contenido mock
- [ ] El tema oscuro se ve profesional
- [ ] Redimensionar ventana no rompe el layout
