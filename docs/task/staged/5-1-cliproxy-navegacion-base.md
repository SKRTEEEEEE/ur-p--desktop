# 🧩 Navegación y estructura base del plugin CLIProxyAPI #5.1

> Configurar la navegación multi-app para incluir CLIProxyAPI como tercera opción seleccionable.

## 🏷️ Ctx

- Revisar `docs/developer/architecture-guide.md` para la arquitectura de componentes
- El proyecto ya tiene navegación entre `ur-p` y `Agent666` implementada
- Seguir el patrón de state management con Zustand para el estado global de UI
- Consultar la estructura actual en `src/components/layout/` y `src/store/`
- CLIProxyAPI es un plugin que muestra estadísticas de uso de tokens del proxy

## 🎯 Objetivo

Añadir CLIProxyAPI al sistema de navegación multi-app existente. Cuando el usuario seleccione CLIProxyAPI, el contenido principal (`MainWindowContent`) debe cambiar para mostrar el dashboard de tokens (a implementar en tareas posteriores). Esto establece la base estructural para todo el plugin y permite al usuario cambiar entre las tres aplicaciones de forma fluida.

## 🔑 Key Points

- [ ] Revisar `cliproxy` como nuevo valor en el estado de app activa (Zustand store)
  - Localizar el store que gestiona la app activa actual
  - Extender el tipo para incluir 'cliproxy' como opción válida
- [ ] Revisar el selector de aplicación (TitleBar en Header) para incluir la opción "CLIProxyAPI"
  - Añadir nuevo botón/tab con el label "CLIProxyAPI"
  - Mantener consistencia visual con las otras dos opciones existentes
- [ ] Crear el componente placeholder `CLIProxyDashboard.tsx` en `src/components/cliproxy/`
  - Componente básico con título y mensaje de "Dashboard en construcción"
  - Exportar correctamente para uso en MainWindowContent
- [ ] Actualizar `MainWindowContent` para renderizar `CLIProxyDashboard` cuando `cliproxy` esté activo
- [ ] Añadir icono distintivo para CLIProxyAPI (usar iconos de lucide-react existentes, ej: Activity, BarChart)
- [ ] Implementar indicador de estado de conexión en TitleBar (placeholder: siempre verde/activo inicialmente)

## 🛠️ Technical Requirements

- El estado `activeApp` debe ser tipo union: `'ur-p' | 'agent666' | 'cliproxy'`
- Seguir el patrón de selector de Zustand (no destructuring)
- Usar i18n para todas las cadenas de texto visibles
- Añadir las traducciones necesarias en los archivos de locales

## 👮‍♂️ Dev check

- Abrir la aplicación y verificar que aparecen 3 opciones en el selector de app
- [ ] Al hacer clic en "CLIProxyAPI", el panel central cambia a un placeholder/mensaje
- [ ] Al volver a "ur-p" o "Agent666", se muestran sus contenidos respectivos
- [ ] El indicador de estado aparece en el TitleBar (aunque esté en gris/inactivo)
- [ ] La navegación es fluida sin parpadeos ni errores en consola
