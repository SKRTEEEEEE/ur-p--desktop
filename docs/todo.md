# Resumen de Problemas y Soluciones - Reactividad de Paneles

## Problema Principal
**El usuario quería que cuando cambie de sesión en el panel izquierdo, el contenido del panel central (predicciones) y del panel derecho (eventos) cambie automáticamente.**

Esto NO estaba funcionando: al cambiar de sesión, los paneles mostraban siempre el mismo contenido sin cambios.

---

## Errores Encontrados

### 1. **Sesión nunca se seleccionaba automáticamente**
- **Problema**: Al abrir la app, no había sesión seleccionada, así que los paneles mostraban "Selecciona una sesión"
- **Síntoma**: Panel central vacío al iniciar
- **Solución**: En `LeftSideBar.tsx`, se agregó lógica para auto-seleccionar la primera sesión activa (o la primera disponible) al montar el componente

### 2. **Quick Pane bloqueaba el panel central permanentemente**
- **Problema**: Si escribías algo en Quick Pane, se guardaba en `lastQuickPaneEntry` y nunca se limpiaba, bloqueando la vista del panel central
- **Síntoma**: El panel central solo mostraba "Last Quick Pane Entry" sin volver a mostrar predicciones
- **Solución**: Se agregó un `useEffect` que limpia automáticamente `lastQuickPaneEntry` después de 5 segundos

### 3. **Tests fallaban con testids incorrectos**
- **Problema**: Los tests buscaban `main-window-content` pero el elemento real tenía `main-content`
- **Síntoma**: 22 tests fallaban en MainWindowContent
- **Solución**: Se actualizaron todos los tests para usar los testids correctos y se agregó setup del session store

### 4. **Panel central no cambiaba cuando cambiaba la sesión**
- **Problema**: Aunque `selectedSessionId` cambiaba en el store, el componente `MainWindowContent` no se re-renderizaba
- **Síntoma**: Al cambiar de sesión, el panel central hacía transición visual pero mostraba las mismas predicciones
- **Solución**: Se creó un wrapper `MainWindowContentWrapper` que usa `key={selectedSessionId}` para forzar que React destruya y recree el componente

### 5. **Panel derecho no cambiaba cuando cambiaba la sesión**
- **Problema**: Similar al anterior, `RightSideBar` no se re-renderizaba aunque los eventos se generaran correctamente
- **Síntoma**: Los logs mostraban que los eventos estaban siendo generados con IDs diferentes, pero visualmente no cambiaba nada
- **Solución**: Se creó un wrapper `RightSideBarWrapper` que usa `key={selectedSessionId}` para forzar re-renderización

### 6. **Predicciones no mostraban variación por sesión**
- **Problema**: Se mostraban siempre las mismas predicciones (mockPredictions) independientemente de la sesión
- **Síntoma**: Panel central nunca cambiaría aunque la sesión cambiara
- **Solución**: Se modificó `currentPredictions` en MainWindowContent para variar la confianza y el texto de la acción basándose en `selectedSessionId`

### 7. **Eventos del panel derecho no variaban**
- **Problema**: Los eventos mockeados eran siempre los mismos
- **Síntoma**: El panel derecho nunca cambiaría aunque la sesión cambiara
- **Solución**: Se creó la función `generateSessionEvents(sessionId)` que genera eventos específicos incluyendo el ID de la sesión en los comandos CLI

---

## Soluciones Aplicadas (Resumen)

### En `LeftSideBar.tsx`
```typescript
// Auto-selecciona la primera sesión activa al cargar
useEffect(() => {
  setSessions(mockSessions)
  const activeSession = mockSessions.find(s => s.status === 'active')
  const sessionToSelect = activeSession || mockSessions[0]
  if (sessionToSelect) {
    selectSession(sessionToSelect.id)
  }
}, [setSessions, selectSession])
```

### En `MainWindowContent.tsx`
- Se agregó banner visible: `<div>Sesión: {selectedSession?.title}</div>`
- Se modifican las predicciones basándose en `selectedSessionId`
- Se limpia automáticamente `lastQuickPaneEntry` después de 5 segundos

### En `RightSideBar.tsx`
- Se agregó selector de `selectedSessionId` del store
- Se creó función `generateSessionEvents()` que genera eventos específicos por sesión
- Se agregó banner visible: `<div>Sesión ID: {selectedSessionId}</div>`

### En `MainWindow.tsx`
```typescript
// Wrappers que usan key para forzar re-renderización
function MainWindowContentWrapper() {
  const selectedSessionId = useSessionStore(state => state.selectedSessionId)
  return <MainWindowContent key={`main-${selectedSessionId}`} />
}

function RightSideBarWrapper() {
  const selectedSessionId = useSessionStore(state => state.selectedSessionId)
  return <RightSideBar key={`right-${selectedSessionId}`} />
}
```

---

## Estado Actual

✅ **Logs confirman que todo funciona correctamente:**
- `selectSession()` se llama cuando haces clic
- `selectedSessionId` cambia en el store
- Los wrappers se re-renderizan con keys diferentes
- Los eventos se generan con contenido diferente por sesión
- Las predicciones se modifican por sesión

⚠️ **Pero visualmente en la UI:**
- Los banners azul y púrpura (Sesión: X) deberían ser visibles
- El contenido debería cambiar

---

## Siguiente Paso

Necesitamos ver los logs reales de la aplicación ejecutándola para identificar por qué, aunque los datos cambian internamente, no se reflejan visualmente en la UI.

Opciones:
1. Levantar la app con Docker con logs accesibles
2. Revisar la consola del navegador (DevTools - F12)
3. Revisar los logs de Rust/Tauri en la terminal
