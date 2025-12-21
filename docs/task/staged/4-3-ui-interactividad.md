# 🧩 UI - Interactividad Completa #4.3

Conectar todos los componentes y añadir interactividad real.


## 🎯 Objetivo

Que la UIresponda a interacciones del usuario de forma fluida y coherente.

## 🔑 Key Points

- [ ] Flujo de selección de sesión:
  - Click en sesión (panel izq) → actualiza predicciones (panel central) → actualiza estado (que se actualiza en estado real) 'AgentCLI propio' (panel der)
  - Transición suave entre estados
- [ ] Flujo de feedback:
  - Click en 👍/👎 → animación → toast/dialog de confirmación introduciendo puntación (0-100)
    - Según si marca 👍/👎, la app muestra un numero sugerido (de momento random, en el futuro basado en los pesos y 👍/👎)
    - Aparece una barra que con solo un click se marca un numero (mas a la izquierda 0 mas a la derecha 100, entre medias depende de la distancia)
    - Debajo aparece el numero que se ha seleccionado y botón para confirmar
    - *Ha de ser un flujo muy rapido i comodo para el user*
  - Actualizar stats en footer
- [ ] Flujo de sesión activa:
  - Simular llegada de nuevos eventos cada 5s (mock) - parte derecha ('AgentCLI propio')
  - Nuevos eventos aparecen en feed
  - Predicciones se actualizan cada 1min-5min (random)
- [ ] Estados de carga:
  - Skeletons mientras cargan datos
  - Estados vacíos con mensaje amigable
  - Stream de AgentCLI en la parte derecha

## 🛠️ Technical Requirements

- Estado global coherente (Context/Zustand)
- Evitar re-renders innecesarios
- Debounce en búsquedas si las hay

## 👮‍♂️ Dev check

- [ ] Seleccionar sesión actualiza los otros paneles
- [ ] El feedback se registra y muestra toast
- [ ] Nuevos eventos mock aparecen automáticamente
- [ ] No hay errores en consola durante 'uso normal'
