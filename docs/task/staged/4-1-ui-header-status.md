# 🧩 UI - Header y Status Bar #4.1

Implementar header con estado del sistema y navegación entre aplicaciones.

## 🏷️ Ctx

- Actualmente tendremos tres aplicaciones:
  - `ur-p`: La app principal, la descrita hasta ahora
  - `agent666`: Plugin o app optativa, la cual el sistema manejara, si esta disponible
  - `CLIProxyAPI`: Plugin optativo, el cual el sistema mostrara datos, si esta disponible

## 🎯 Objetivo

Crear header y footer con información de estado y controles básicos.

## 🔑 Key Points

- [ ] Componente `Header`:
  - Logo URPolice (texto estilizado por ahora)
  - Indicador de conexión con sidecar(ur-p backend):
    - 🟢 Conectado
    - 🟡 Conectando...
    - 🔴 Desconectado
  - Nombre del AgentCLI observado (ej: "Observando: droid")
  - Botón de configuración (⚙️) - abre modal - esta a la derecha del todo
  - Sección de apps a la izquierda, con marcado en la app que se esta visualizando (al abrir siempre `ur-p`)
    - Sistema de colores en el borde, de cada botón -> 🩶 Actual, 🟡 Disponible pero apagado, 🟢 Encendido, 🔴 No disponible
    - Desactivado si se esta mostrando esa app + color gris
- [ ] Componente `StatusBar` (footer):
  - Stats rápidas:
    - "12 sesiones observadas"
    - "47 predicciones hoy"
    - "89% precisión" (mock)
  - Versión de la app
  - Link a docs/ayuda
- [ ] Estados de conexión en `src/mocks/systemStatus.ts` para la app ppal (`ur-p`):
  - Mock de diferentes estados para testear UI

## 🛠️ Technical Requirements

- Header fijo (sticky)
- Altura header: ~50px
- Altura footer: ~30px
- Transiciones suaves en cambios de estado

## 👮‍♂️ Dev check

- [ ] Header visible con logo e indicadores
- [ ] Footer con stats visibles
- [ ] Cambiar mock de estado cambia el indicador
- [ ] Botón config abre modal (puede estar vacío)
