# 🧩 Integración API y TanStack Query para CLIProxyAPI #5.2

> Implementar la capa de servicios para obtener datos de uso del proxy mediante TanStack Query.

## 🏷️ Ctx

- Endpoint: `GET {PROXY_URL}/v0/management/usage`
- Headers requeridos: `X-Management-Key: {secret}` o `Authorization: Bearer {secret}`
- Revisar `docs/developer/state-management.md` para patrones de TanStack Query
- La configuración (URL, key) se leerá pregunta al user

## 🎯 Objetivo

Crear la infraestructura de datos para el plugin. Esto incluye el servicio de API, el hook de TanStack Query con polling configurable, y los tipos TypeScript para la respuesta del endpoint. Los datos obtenidos alimentarán el dashboard de tokens.

## 🔑 Key Points

- [ ] Crear tipos TypeScript para la respuesta del endpoint en `src/types/cliproxy.ts`:
  - Estructura de `UsageResponse` con `total_requests`, `by_provider`, `by_model`, `by_auth`
  - Cada breakdown incluye: `requests`, `input_tokens`, `output_tokens`, `cache_read_tokens`, `cache_creation_tokens`
  - endpoint real: http://100.105.212.98:8317/
- [ ] Crear servicio API en `src/services/cliproxy/cliproxyApi.ts`:
  - Función para construir la URL completa
  - Función para hacer la petición con los headers de autenticación
  - Manejo de errores HTTP (401, 403, 500, etc.)
- [ ] Crear hook `useUsageQuery.ts` en `src/services/cliproxy/`:
  - Query key: `['cliproxy', 'usage']`
  - Refetch interval configurable (leer de config, default 5s)
  - Stale time: 2s
  - Gestión de errores para mostrar toasts/estados especiales
- [ ] Integrar con el store de configuración para obtener URL y key del proxy

## 🛠️ Technical Requirements

- Usar `fetch` nativo o el patrón existente en el proyecto para peticiones HTTP
- El polling solo debe estar activo cuando la vista de CLIProxyAPI está visible
- Cachear el último dato válido para mostrarlo en caso de error temporal

## 👮‍♂️ Dev check

- Con el proxy levantado y configurado correctamente:
  - [ ] El hook devuelve datos válidos (verificar en React DevTools o console.log)
  - [ ] El refetch automático funciona según el intervalo configurado
- Con el proxy apagado o mal configurado:
  - [ ] El error se captura correctamente (no crash)
  - [ ] Se mantiene el último dato cacheado si existía
