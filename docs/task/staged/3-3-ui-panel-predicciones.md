# 🧩 UI - Panel de Predicciones #3.3

Implementar el panel central con las predicciones de UR-P.

## 🏷️ Ctx

Este es el panel más importante - muestra QUÉ HARÍA UR-P en cada momento.

Según [definition.md](../../bs/definition.md), las predicciones tienen capas:

- `prompt` - Predicción del primer mensaje
- `sub-prompt` - Predicción de interrupciones
- `task-id` - Predicción de tareas siguientes

## 🎯 Objetivo

Al hacer click en una session, se muestra sus predicciones.
Crear el panel central que muestre las predicciones de UR-P con controles de feedback.
Esta basado en el archivo `/docs/task/ur-p/<task-id+title>.md`

## 🔑 Key Points

- [ ] Componente `PredictionPanel`:
  - Título: "¿Qué haría UR-P ahora?"
  - Contexto actual: carpeta, proyecto, último mensaje
  - Lista de predicciones ordenadas por confianza
- [ ] Componente `PredictionCard`:
  - Tipo de predicción (prompt/sub-prompt/task-id) con fondo de distinto color
  - Texto de la predicción (el prompt que UR-P haría)
  - Barra de confianza (%) visual
  - Botones de feedback: 👍 Correcto / 👎 Incorrecto / 0-100 Puntuación (a la izquierda)
  - Botón "🫲" (Futuro): Para enviar al 'AgentCLI' favorito.
- [ ] Datos mock en `src/mocks/predictions.ts`:
  - 3-5 predicciones de ejemplo
  - Variar tipos y niveles de confianza
- [ ] Animaciones:
  - Entrada suave de nuevas predicciones (tipo 'stream' - chatgpt, etc..)
  - Feedback visual al pulsar 👍/👎

## 🛠️ Technical Requirements

- Cards con borde según tipo (verde prompt, amarillo sub-prompt, azul task-id)
- La predicción principal (top) más destacada
- Colapsar predicciones de baja confianza (<30%)

## 👮‍♂️ Dev check

- [ ] Se ven las predicciones mock en el panel central
- [ ] Cada card tiene tipo, texto, confianza y botones
- [ ] Los botones de feedback responden visualmente
- [ ] El layout no se rompe con predicciones largas
