# 🧩 Dashboard principal y stats globales de CLIProxyAPI #5.3

> Implementar la vista principal del dashboard con las tarjetas de estadísticas globales.

## 🏷️ Ctx

- Usar los datos del hook `useUsageQuery` implementado en la tarea anterior
- Revisar componentes UI existentes en `src/components/ui/` (Card, Badge, etc.)
- Seguir los estilos y tokens de diseño del proyecto (Tailwind CSS)
- Consultar `docs/developer/i18n-patterns.md` para internacionalización

## 🎯 Objetivo

Construir la interfaz principal del dashboard de CLIProxyAPI. Esta vista mostrará un header con estado de conexión, timestamp de última actualización, y un grid de tarjetas con las métricas globales de uso de tokens. Debe ser visualmente consistente con el resto de la aplicación.

## 🔑 Key Points

- [ ] Implementar header del dashboard en `CLIProxyDashboard.tsx`:
  - Título "Token Usage" con badge de estado de conexión (verde/rojo/amarillo)
  - Texto de "Última actualización" con timestamp formateado
  - Botón de refresh manual que fuerza refetch del query
- [ ] Crear componente `TokenStatsCards.tsx` con grid de 6 tarjetas:
  - **Total Requests**: número total de peticiones
  - **Input Tokens**: tokens de entrada con icono
  - **Output Tokens**: tokens de salida con icono
  - **Cache Read**: tokens leídos de caché (ahorro)
  - **Cache Creation**: tokens escritos en caché
  - **Coste Estimado**: cálculo según fórmula del spec
- [ ] Implementar la fórmula de coste estimado:
  - `cost = input * 0.000003 + output * 0.000015 + cache_write * 0.00000375 + cache_read * 0.00000030`
  - Mostrar disclaimer: "Estimación basada en precios Claude Sonnet 4"
- [ ] Formatear números grandes con separadores de miles y sufijos (K, M)
- [ ] Estado de loading con skeletons mientras cargan los datos

## 🛠️ Technical Requirements

- Usar componentes Card de shadcn/ui
- Iconos de lucide-react para cada métrica
- Responsive: grid de 2 columnas en móvil, 3 en tablet, 6 en desktop
- Todas las cadenas de texto en i18n

## 👮‍♂️ Dev check

- Con datos reales del proxy:
  - [ ] Las 6 tarjetas muestran valores correctos
  - [ ] El coste estimado se calcula y muestra correctamente
  - [ ] El badge de conexión está en verde
- Durante la carga:
  - [ ] Se muestran skeletons en lugar de datos vacíos
- Al hacer clic en refresh:
  - [ ] Los datos se actualizan inmediatamente
