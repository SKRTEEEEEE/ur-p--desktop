# 🧩 UI - Estados Especiales y Empty States #6.9

Implementar estados especiales de la aplicación: sin repos, CLI no detectado, errores de lectura.

## 🏷️ Ctx

- El master plan define estados especiales en la sección 7
- Depende de la integración de datos (tarea 6-7)
- Depende del servicio CLI (tarea 6-8)
- Ya existe `systemStatus` para estados de conexión

## 🎯 Objetivo

Asegurar que la aplicación proporciona feedback claro al usuario en situaciones edge: cuando no hay datos, cuando el CLI no está disponible, o cuando ocurren errores de lectura.

## 🔑 Key Points

- [ ] Estado: Sin Repositorios
  - Empty state en LeftSideBar cuando `repositories.length === 0`
  - Icono ilustrativo + mensaje "No hay repositorios"
  - Botón "Añadir Repositorio" que abre AddRepoDialog
  - Mostrar también en Dashboard un onboarding mínimo

- [ ] Estado: CLI No Detectado
  - Banner de error en TitleBar/Header cuando CLI no encontrado
  - Mensaje: "Agent666 CLI no detectado"
  - Link a documentación de instalación
  - Icono de alerta visible pero no bloqueante
  - Comandos de CLI deshabilitados

- [ ] Estado: Error de Lectura
  - Toast de error con mensaje descriptivo
  - Opción "Reintentar" en el toast
  - Opción "Abrir carpeta" para debug manual
  - Mantener últimos datos válidos si los hay

- [ ] Estado: Archivo Corrupto
  - Detectar JSON inválido al parsear
  - Mensaje específico: "Archivo de configuración corrupto"
  - Sugerir: eliminar archivo para regenerar

- [ ] Estado: Sin Tareas (en repo)
  - Empty state en tab Historial
  - Mensaje: "No hay tareas registradas"
  - Sugerir ejecutar primera tarea

- [ ] Actualizar systemStatus:
  - Añadir estado `cliAvailable: boolean`
  - Añadir estado `configReadable: boolean`
  - Usar en Header para mostrar indicadores

- [ ] Transiciones suaves:
  - Fade in/out entre estados
  - Skeleton loading mientras se cargan datos
  - No flash de contenido vacío

## 🛠️ Technical Requirements

- Empty states consistentes (mismo estilo visual)
- Banner de error no bloquea navegación
- Reintentar usa exponential backoff si falla repetidamente
- Logging de errores para debug

## 👮‍♂️ Dev check

- [ ] Sin repos: empty state visible con botón añadir
- [ ] CLI no detectado: banner visible en header
- [ ] Error de lectura: toast con opciones
- [ ] Sin tareas: empty state en historial
- [ ] Transiciones suaves entre estados
- [ ] Reintentar funciona correctamente
