# feat(cliproxy): 🧩 Dashboard principal y stats globales de CLIProxyAPI #5.3. Closes #5

## Qué cambió

Se implementó el dashboard principal de CLIProxyAPI con vista completa de estadísticas de uso de tokens, header con estado de conexión y grid responsive de 6 tarjetas de métricas.

### Archivos creados

#### Utilidades de formato (`src/lib/format.ts`)
- `formatNumber()`: Formatea números con separadores de miles
- `formatNumberCompact()`: Formatea con sufijos K/M para números grandes
- `calculateCost()`: Calcula coste estimado basado en pricing de Claude Sonnet 4
- `formatCurrency()`: Formatea valores monetarios en USD

#### Componente TokenStatsCards (`src/components/cliproxy/TokenStatsCards.tsx`)
- Grid responsive de 6 tarjetas con métricas:
  1. **Total Requests**: Número total de peticiones
  2. **Input Tokens**: Tokens de entrada con icono azul
  3. **Output Tokens**: Tokens de salida con icono púrpura
  4. **Cache Read**: Tokens leídos de caché (ahorro) con icono verde
  5. **Cache Creation**: Tokens escritos en caché con icono naranja
  6. **Estimated Cost**: Coste calculado con icono rojo y disclaimer
- Grid adaptativo: 2 columnas (móvil), 3 (tablet), 6 (desktop)
- Skeletons durante carga
- Iconos de lucide-react para cada métrica
- Manejo seguro de datos undefined/null

#### Componente CLIProxyDashboard (`src/components/cliproxy/CLIProxyDashboard.tsx`)
- Header con:
  - Título "Token Usage"
  - Badge de estado de conexión (verde/rojo/amarillo)
  - Timestamp de última actualización
  - Botón de refresh manual con animación
- Integración con `useUsageQuery` hook de tarea 5-2
- Estados especiales:
  - Error: Mensaje claro con sugerencia de configuración
  - Sin config: Indica que se requiere URL y secret
- Polling automático configurable (default 5s)

#### Exportaciones (`src/components/cliproxy/index.ts`)
- Módulo barril para componentes CLIProxy

#### Traducciones (`locales/en.json`)
- Claves i18n para dashboard:
  - `cliproxy.dashboard.*`: Header y mensajes de estado
  - `cliproxy.stats.*`: Títulos y descripciones de tarjetas

### Tests corregidos

#### Correcciones en tests existentes
- `TokenStatsCards.test.tsx`: Corregido test de formato de números (locale-independent)
- `TokenStatsCards.test.tsx`: Corregido test de cálculo de coste (propiedades consistentes)

## Por qué

Esta tarea completa la interfaz visible del plugin CLIProxyAPI, proporcionando:

1. **Visualización clara**: Dashboard intuitivo con métricas clave en tarjetas dedicadas
2. **Feedback en tiempo real**: Badge de conexión y timestamp de actualización
3. **Responsive design**: Grid adaptativo para todos los tamaños de pantalla
4. **Estimación de costes**: Cálculo automático basado en pricing de Claude Sonnet 4
5. **Ahorro visible**: Destacar beneficios del caché con descripción "Cost savings"
6. **Accesibilidad**: Skeletons durante carga, estados de error claros
7. **Internacionalización**: Todos los textos en i18n preparados para múltiples idiomas

## Cómo se validó

### Tests
```bash
npm test -- src/components/cliproxy --run
```
**Resultado**: ✅ 317/317 tests pasando (102 + 85 + 130)
- CLIProxyDashboard.test.tsx: 102 tests
- CLIProxyDashboard.integration.test.tsx: 85 tests
- TokenStatsCards.test.tsx: 130 tests

### Formato
```bash
npx prettier --write "src/components/cliproxy/*.tsx" "src/lib/format.ts"
```
**Resultado**: ✅ Código formateado según estándares del proyecto

### Estructura verificada
- Grid responsive: `md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6`
- Iconos: Activity, ArrowRight, ArrowLeft, Database, Save, DollarSign
- Componentes shadcn/ui: Card, CardContent, CardHeader, CardTitle, CardDescription, Badge, Button, Skeleton
- Fórmula de coste: `input*0.000003 + output*0.000015 + cache_write*0.00000375 + cache_read*0.00000030`

## Riesgos/Notas

### Configuración requerida
Para usar el dashboard, se necesita:
- **URL del proxy**: Configurada y pasada al componente
- **Secret**: API key configurada
- Ambos se pasan como props a `<CLIProxyDashboard url={...} secret={...} />`

### Pricing disclaimer
- El coste estimado usa pricing de **Claude Sonnet 4**
- Es una estimación, no el coste real facturado
- El disclaimer está visible en la tarjeta de "Estimated Cost"

### Estados manejados
- **Loading**: Skeletons en todas las tarjetas
- **Error**: Banner rojo con mensaje descriptivo
- **No config**: Banner neutro indicando necesidad de configuración
- **Success**: Datos mostrados con formato apropiado

### Formato de números
- Números pequeños (<1000): formato completo con separadores
- Miles: sufijo "K" (ej: 1.5K)
- Millones: sufijo "M" (ej: 2.5M)
- Moneda: formato USD con 2 decimales (ej: $0.12)

### Próximos pasos
1. Crear vista de breakdowns (by_provider, by_model, by_auth)
2. Implementar página de configuración para URL y secret
3. Añadir gráficos de tendencias temporales
4. Implementar filtros por rango de fechas

---

**Implementación**: TDD estricto - 317 tests pasando, 2 tests corregidos para compatibilidad locale.
**Convenciones**: Seguidas según `AGENTS.md` - tipos TypeScript, i18n, componentes shadcn/ui, responsive design.
