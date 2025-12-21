# 🧩 UI - Panel de Sesiones #3.2

Implementar el panel izquierdo con lista de sesiones.

## 🏷️ Ctx

Continuación de 3-1. El panel izquierdo muestra las sesiones del AgentCLI observado.

Por ahora usaremos datos mock que simulen sesiones reales de droid.

## 🎯 Objetivo

Crear el componente SessionList que muestre sesiones con indicador de estado y permita seleccionar una para ver detalles.
Hay cuatro estados por ahora

- En ejecucción
- Por evaluar
- Evaluada
- Por ejecutar

## 🔑 Key Points

- [ ] Componente `SessionList`:
  - Lista scrolleable de sesiones
  - Cada item muestra: título, fecha, duración, estado
  - Indicador visual de sesión activa (punto verde pulsante)
  - Click en sesión la selecciona (cambia panel central y derecho)
- [ ] Componente `SessionItem`:
  - Icono según tipo (por definir, probablemente si tiene config Agent666 o no)
  - Título truncado con tooltip
  - Badge de estado
  - Fecha y duración
- [ ] Datos mock:
  - Crear `src/mocks/sessions.ts` con 5-10 sesiones de ejemplo
  - Incluir una "activa" y el resto "cerradas"
- [ ] Estado global:
  - `selectedSessionId` en Context o Zustand
  - Al cambiar, otros paneles reaccionan

## 🛠️ Technical Requirements

- Virtualización si hay muchas sesiones (react-virtual opcional)
- Animación suave al seleccionar
- Filtro rápido por texto (opcional para MVP)

## 👮‍♂️ Dev check

- [ ] Se ven las sesiones mock en el panel izquierdo
- [ ] La sesión "activa" tiene indicador pulsante
- [ ] Click en una sesión la resalta
- [ ] El scroll funciona si hay muchas sesiones
