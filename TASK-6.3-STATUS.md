# Tarea 6.3 - Pendientes de Implementación

## ⚠️ FALTA IMPLEMENTAR

### 1. File Watching (Actualizaciones en Tiempo Real)
**Estado**: NO IMPLEMENTADO

**Qué falta**:
```rust
// En repositories.rs - necesita implementación real
pub async fn watch_config_file(app: AppHandle) -> Result<(), String> {
    // TODO: Usar notify crate para watch ~/.agent666/.agent666rc.json
    // Emitir evento cuando cambia el archivo
    // app.emit_all("repositories-changed", payload)
}
```

**Frontend**:
```typescript
// En LeftSideBar.tsx - agregar listener
useEffect(() => {
  const unlisten = listen('repositories-changed', () => {
    getRepositories().then(repos => {
      setRepositories(repos)
    })
  })
  return () => { unlisten.then(fn => fn()) }
}, [])
```

**Impacto**: 
- ❌ Cambios desde CLI no se reflejan automáticamente
- ❌ Agregar repo desde CLI → requiere refresh manual (F5)
- ❌ Eliminar repo desde CLI → no desaparece de UI

**Prioridad**: ALTA (funcionalidad core esperada)

---

### 2. Persistencia de Selección
**Estado**: PARCIALMENTE IMPLEMENTADO

**Qué funciona**:
- ✅ `select_repository()` comando existe
- ✅ UI puede llamar al comando

**Qué falta**:
```rust
// repositories.rs - implementación real
pub async fn select_repository(
    _app: AppHandle,
    repository_id: String,
) -> Result<(), String> {
    // TODO: Guardar selectedRepoId en config
    // Leer config, actualizar campo, guardar
    // O usar archivo separado ~/.agent666/ui-state.json
}
```

**Impacto**:
- ❌ Selección no persiste entre reinicios de app
- ❌ Al cerrar/abrir app, pierde qué repo estaba seleccionado

**Prioridad**: MEDIA (nice-to-have, no bloqueante)

---

### 3. Escrituras desde UI → Backend
**Estado**: COMANDO EXISTE PERO NO SE USA

**Qué funciona**:
- ✅ `save_repositories()` comando implementado
- ✅ Escritura atómica funciona
- ✅ Preserva queues existentes

**Qué falta**:
- ❌ UI no llama a `save_repositories()` nunca
- ❌ No hay botón "Save" o "Update" en UI
- ❌ Cambios en UI (si existieran) no persisten al backend

**Nota**: Actualmente la UI es READ-ONLY. Esto es correcto si solo el CLI modifica repos.

**Impacto**: 
- ℹ️ NINGUNO si la UI debe ser read-only
- ❌ Si se quisiera editar repos desde UI, falta implementar llamadas

**Prioridad**: BAJA (depende de si UI debe poder modificar repos)

---

### 4. Dev Checks NO Pasando

#### ❌ Dev Check 1: "Agregar repo desde CLI → aparece en UI automáticamente"
**Estado**: FALLA
**Razón**: No hay file watching implementado
**Workaround**: Refresh manual (F5)

#### ❌ Dev Check 2: "Cambiar estado desde CLI → UI se actualiza en tiempo real"
**Estado**: FALLA  
**Razón**: No hay file watching implementado
**Workaround**: Refresh manual (F5)

#### ❌ Dev Check 3: "Seleccionar repo en UI → persiste en .agent666rc.json"
**Estado**: FALLA
**Razón**: Selección solo se guarda en store local (Zustand)
**Workaround**: Ninguno (se pierde al reiniciar)

#### ❌ Dev Check 4: "Eliminar repo desde CLI → desaparece de UI"
**Estado**: FALLA
**Razón**: No hay file watching implementado  
**Workaround**: Refresh manual (F5)

---

## 🎯 Próximos Pasos Recomendados

### Paso 1: Implementar File Watching (CRÍTICO)
**Tiempo estimado**: 3-4 horas

1. Agregar dependencia `notify` en Cargo.toml
2. Crear watcher en Rust que monitoree ~/.agent666/.agent666rc.json
3. Emitir evento Tauri cuando detecta cambios
4. Agregar listener en LeftSideBar.tsx
5. Debounce para evitar re-cargas múltiples

**Beneficio**: 4 dev checks pasan automáticamente

---

### Paso 2: Persistir Selección (OPCIONAL)
**Tiempo estimado**: 1-2 horas

1. Decidir dónde guardar: ¿en .agent666rc.json o archivo separado?
2. Implementar save/load en `select_repository()`
3. Cargar selección al iniciar app
4. Manejar caso donde repo seleccionado ya no existe

**Beneficio**: 1 dev check adicional pasa

---

### Paso 3: Decidir si UI debe ser Read-Only
**Tiempo estimado**: 0 horas (decisión de producto)

**Opción A**: UI solo lectura (current)
- Pro: Más simple, menos bugs, CLI es source of truth
- Con: Menos flexible para usuarios

**Opción B**: UI puede modificar repos
- Pro: Más flexible, no requiere CLI para todo
- Con: Más complejo, riesgo de conflictos con CLI

---

## ✅ Resumen

**Pendientes CRÍTICOS**:
- ❌ File watching para actualizaciones en tiempo real
- ❌ 4 de 6 dev checks fallan por falta de file watching

**Pendientes OPCIONALES**:
- ❌ Persistencia de selección entre sesiones
- ❌ Decidir si UI debe poder modificar repos (actualmente READ-ONLY)
