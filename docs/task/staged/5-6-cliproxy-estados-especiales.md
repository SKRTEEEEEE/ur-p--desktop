# 🧩 Estados especiales y manejo de errores de CLIProxyAPI #5.6

> Implementar los estados especiales: sin configuración, error de conexión y fallo de autenticación.

## 🏷️ Ctx

- Los estados especiales están definidos en la sección 7 del spec original
- Usar el sistema de toasts existente para notificaciones
- El badge de conexión en TitleBar debe reflejar estos estados
- Consultar patrones de empty states en componentes existentes

## 🎯 Objetivo

Manejar gracefully todos los casos edge del plugin: cuando no hay configuración inicial, cuando el proxy no responde, y cuando la autenticación falla. Cada estado debe tener una UI clara que guíe al usuario hacia la solución.

## 🔑 Key Points

- [ ] Estado "Sin Configuración" (first-time setup):
  - Detectar cuando no hay URL o key configuradas
  - Mostrar empty state con icono, mensaje explicativo y formulario inline
  - El formulario debe permitir configurar URL y key sin ir a Preferencias
  - Al guardar, intentar conexión automáticamente
- [ ] Estado "Error de Conexión":
  - Detectar errores de red (timeout, refused, etc.)
  - Mostrar toast con mensaje de error
  - Cambiar badge de TitleBar a rojo
  - Mantener último dato válido cacheado con timestamp de "Última actualización exitosa"
  - Mostrar banner de aviso sutil en el dashboard
- [ ] Estado "Auth Fallida" (401/403):
  - Detectar códigos HTTP 401 y 403 específicamente
  - Mostrar modal para reingresar la management key
  - No mostrar datos sensibles en el mensaje de error
  - Al reintentar con nueva key, cerrar modal si tiene éxito
- [ ] Actualizar indicador de estado de conexión:
  - Verde: conectado y datos frescos
  - Amarillo: reconectando o datos stale
  - Rojo: error persistente
  - Gris: plugin desactivado o sin configurar

## 🛠️ Technical Requirements

- Usar Dialog de shadcn/ui para el modal de reautenticación
- Empty state con componente reutilizable si existe en el proyecto
- Los toasts no deben saturar: evitar repetir el mismo error en cada poll

## 👮‍♂️ Dev check

- Sin configuración (borrar config existente):
  - [ ] Se muestra el wizard de setup inicial
  - [ ] Al completar, se cargan los datos automáticamente
- Proxy apagado:
  - [ ] Toast de error aparece
  - [ ] Badge cambia a rojo
  - [ ] Datos anteriores se siguen mostrando con aviso
- Key incorrecta:
  - [ ] Modal de reautenticación aparece
  - [ ] Al introducir key correcta, el modal se cierra y los datos cargan
