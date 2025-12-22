# 🧩 Breakdowns por proveedor, modelo y cuenta #5.4

> Implementar las vistas detalladas de desglose de uso por proveedor, modelo y cuenta OAuth.

## 🏷️ Ctx

- Los datos vienen estructurados en `by_provider`, `by_model` y `by_auth` del endpoint
- Reutilizar componentes de tabla y accordion de shadcn/ui
- Mantener consistencia visual con las tarjetas de stats implementadas en 5-3

## 🎯 Objetivo

Complementar el dashboard con tres secciones de desglose que permitan al usuario analizar el uso de tokens desde diferentes perspectivas: por proveedor de IA, por modelo específico, y por cuenta OAuth autenticada. Esto proporciona visibilidad granular sobre el consumo.

## 🔑 Key Points

- [ ] Crear componente `ProviderBreakdown.tsx` como tabla expandible:
  - Columnas: Provider | Requests | Input | Output | Cache R | Cache W
  - Cada fila representa un proveedor (Claude, Gemini, etc.)
  - Filas expandibles para ver detalle si hay subdata
  - Formateo consistente de números (K, M para miles/millones)
- [ ] Crear componente `ModelBreakdown.tsx` como accordion:
  - Agrupar modelos por proveedor (sección "Claude" con claude-sonnet-4, etc.)
  - Cada modelo muestra sus tokens individuales
  - Colapsado por defecto, expandible al hacer clic
- [ ] Crear componente `AccountBreakdown.tsx` como lista:
  - Mostrar stats por cada cuenta OAuth activa (email)
  - Incluir requests, input y output tokens por cuenta
  - Ordenar por número de requests descendente
- [ ] Integrar los tres componentes en `CLIProxyDashboard.tsx`:
  - Ubicar debajo de las tarjetas de stats globales
  - Usar tabs o secciones con títulos claros
  - Permitir colapsar/expandir cada sección

## 🛠️ Technical Requirements

- Usar Table y Accordion de shadcn/ui
- Scroll horizontal en tablas si hay muchas columnas en pantallas pequeñas
- Memoizar renders para evitar re-renders innecesarios con datos grandes

## 👮‍♂️ Dev check

- Con datos que incluyan múltiples proveedores/modelos:
  - [ ] La tabla de proveedores muestra todas las filas correctamente
  - [ ] El accordion de modelos agrupa correctamente por proveedor
  - [ ] La lista de cuentas muestra los emails y sus estadísticas
- Interacción:
  - [ ] Las filas de la tabla se pueden expandir/colapsar
  - [ ] Los accordions funcionan correctamente
  - [ ] El scroll horizontal funciona en pantallas pequeñas
