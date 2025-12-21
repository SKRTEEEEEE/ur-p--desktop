# 🧩 UI - Servicios Mock #4.2

Crear capa de servicios mock para simular el sidecar.

## 🏷️ Ctx

Para que la UI sea testeable sin el sidecar real, necesitamos una capa de servicios que devuelva datos mock pero con la misma interfaz que tendrá el sidecar real.

## 🎯 Objetivoexit

Crear servicios TypeScript que simulen las llamadas al sidecar, facilitando desarrollo UI y futura integración.

## 🔑 Key Points

- [ ] Estructura de servicios en `src/services/`:
  ```
  src/services/
  ├── index.ts           # Export unificado
  ├── types.ts           # Tipos compartidos
  ├── sessionService.ts  # Sesiones
  ├── predictionService.ts # Predicciones
  └── feedService.ts     # Live feed
  ```
- [ ] `sessionService`:
  - `getSessions()` - Lista de sesiones
  - `getActiveSession()` - Sesión activa actual
  - `selectSession(id)` - Seleccionar sesión
- [ ] `predictionService`:
  - `getPredictions(context)` - Predicciones para contexto
  - `submitFeedback(predictionId, score)` - Enviar feedback
- [ ] `feedService`:
  - `subscribeFeed(sessionId, callback)` - Suscribirse a eventos
  - `unsubscribeFeed()` - Desuscribirse
- [ ] Simular delays realistas (200-500ms)
- [ ] Flag `USE_MOCK` para alternar mock/real fácilmente

## 🛠️ Technical Requirements

- Tipos TypeScript estrictos
- Async/await en todas las funciones
- Comentarios JSDoc para documentar

## 👮‍♂️ Dev check

- [ ] Los componentes usan servicios en vez de mocks directos
- [ ] Cambiar `USE_MOCK=false` no rompe (aunque falle por no haber sidecar)
- [ ] Los tipos coinciden con lo que devolverá el sidecar
