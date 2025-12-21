# 🧩 UI - Panel Live Feed #3.4

Implementar el panel derecho con el runtime del 'AgentCLI propio'

## 🏷️ Ctx

El panel derecho muestra lo que está pasando en el 'AgentCLI propio' observado en tiempo real.

Es como un "espejo" de la sesión de droid pero propio.

## 🎯 Objetivo

Crear el panel que imita el comportamiento del 'AgentCLI propio', osea un panel que imita el comportamiento de un AgentCLI. El cual va haciendo peticiones al LLM, utiliza herramientas CLI, MCP's, etc..

## 🔑 Key Points

- [ ] Componente `LiveFeedPanel`:
  - Título: "Sesión Activa" + nombre de sesión
  - Stream de eventos con scroll automático
  - Indicador de "en vivo" cuando hay sesión activa
- [ ] Componente `FeedEvent`:
  - Timestamp
  - Tipo de evento con icono:
    - 🤖 Envía petición al LLM
    - 🤖 Respuesta del LLM
    - 🔧 Uso de herramienta
    - ✅ Tarea completada
    - 💬 Simula Mensaje del usuario
  - Contenido resumido (primeras 100 chars)
  - Expandible para ver contenido completo
- [ ] Datos mock en `src/mocks/feedEvents.ts`:
  - Simular una sesión con 10-15 eventos
  - Incluir variedad de tipos
- [ ] Comportamiento:
  - Auto-scroll al final cuando llegan nuevos eventos
  - Pausar auto-scroll si usuario hace scroll manual
  - Botón "Ir al final" cuando está pausado

## 🛠️ Technical Requirements

- Altura fija con scroll interno
- Colores según rol (user: azul, assistant: verde, tool: gris)
- Transición suave para nuevos eventos

## 👮‍♂️ Dev check

- [ ] Se ven los eventos mock en el panel derecho
- [ ] Cada evento tiene icono, timestamp y contenido
- [ ] Click en evento lo expande/contrae
- [ ] El scroll funciona correctamente
