# 🧩 UI - Polish y Animaciones #5.1

Pulir la UI con animaciones y detalles visuales.

## 🏷️ Ctx


## 🎯 Objetivo

Añadir animaciones, transiciones y detalles que mejoren la experiencia de usuario.

## 🔑 Key Points

- [ ] Animaciones de entrada:
  - Paneles aparecen con fade-in al cargar
  - Cards de predicción entran con slide-up escalonado
  - Eventos del feed entran con slide-right
- [ ] Animaciones de interacción:
  - Hover en cards con elevación sutil
  - Click con feedback táctil (scale down momentáneo)
  - Botones con ripple effect
- [ ] Indicadores de estado:
  - Punto verde pulsante para sesión activa
  - Spinner sutil durante cargas
  - Barra de progreso para operaciones largas
- [ ] Micro-interacciones:
  - Números que incrementan animados
  - Tooltips con delay y fade
  - Toasts con entrada/salida suave


## 🛠️ Technical Requirements

- Usar preferiblemente componentes shadcnui y tecnicas tailwindcss, cuando no utilizar CSS animations
- Performance: no afectar FPS (<16ms por frame)

## 👮‍♂️ Dev check

- [ ] Las animaciones se sienten suaves (60fps)
- [ ] No hay "saltos" o glitches visuales
- [ ] Las animaciones no molestan tras uso prolongado
- [ ] Reducir motion en settings del sistema las desactiva
