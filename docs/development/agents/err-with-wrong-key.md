# Error con CLI Proxy API - Wrong Key

## Problema Detectado

Al intentar conectar la aplicación UR-P Desktop con el CLI Proxy API en `http://100.105.212.98:8317`, se encontraron múltiples errores de autenticación.

## Errores Encontrados

### 1. IP Bloqueada por Múltiples Intentos Fallidos

```json
{"error":"IP banned due to too many failed attempts. Try again in 24m49s"}
```

**Causa**: El servidor tiene protección anti-brute-force que bloquea la IP después de múltiples intentos fallidos.

**Solución**: Esperar el tiempo indicado (en este caso ~25 minutos) antes de reintentar.

### 2. Invalid Management Key

```json
{"error":"invalid management key"}
```

**Causa**: El token/key enviado no coincide con el almacenado en el servidor.

## Pruebas Realizadas con curl

### Método 1: Authorization Bearer
```bash
curl -X GET "http://100.105.212.98:8317/v0/management/usage" \
  -H "Authorization: Bearer i-love-js"
```

**Resultado**: `{"error":"invalid management key"}`

### Método 2: X-Management-Key Header
```bash
curl -X GET "http://100.105.212.98:8317/v0/management/usage" \
  -H "X-Management-Key: i-love-js"
```

**Resultado**: `{"error":"invalid management key"}`

## Información del Servidor

- **URL Base**: `http://100.105.212.98:8317`
- **Endpoint de Management**: `/v0/management/usage`
- **Panel de Administración**: `http://100.105.212.98:8317/management.html#/api-keys`

## API Key Creada

Se intentó crear una API Key con el valor `i-love-js` desde el panel web.

El servidor devolvió un hash bcrypt:
```
$2a$10$o.O7HgijL5F9ikRoZ8BYy.F9aHR9XiXTPKYk4dzIgmcjrVCwehbwO
```

**Nota Importante**: El hash bcrypt es lo que el servidor **almacena** internamente, NO es lo que debes enviar en las peticiones. Debes enviar el valor original (`i-love-js` en este caso).

## Estado Actual del Código

La aplicación está configurada para usar **siempre** `Authorization: Bearer` token:

```typescript
// src/services/cliproxy/useUsageQuery.ts
queryFn: async () => {
  // Always use Bearer token authentication
  return await fetchUsage(url, secret, true)
}
```

## Próximos Pasos

1. **Verificar la contraseña real** del servidor `100.105.212.98:8317`
2. **Probar en máquina local** con un CLI Proxy configurado correctamente
3. **Confirmar el método de autenticación** (Bearer vs X-Management-Key)
4. Una vez confirmado, actualizar la documentación con el método correcto

## Configuración en la App

Para configurar el CLI Proxy API en UR-P Desktop:

1. Ir a **Preferences > Advanced**
2. Activar **"Enable CLI Proxy API"**
3. Ingresar:
   - **Endpoint URL**: `http://100.105.212.98:8317` (o tu servidor local)
   - **Bearer Token**: El token/key correcto (NO el hash bcrypt)

## Logs Útiles

La aplicación genera logs detallados en la consola:

```javascript
[fetchUsage] Request details: {
  url: 'http://100.105.212.98:8317/v0/management/usage',
  useBearer: true,
  headers: { Authorization: 'Bearer ***' }
}

[fetchUsage] Response: {
  status: 403,
  statusText: 'Forbidden',
  ok: false
}
```

## Problemas Conocidos

### Polling Agresivo

El dashboard hace polling cada **5 segundos** cuando está habilitado. Esto puede causar:
- Muchas peticiones fallidas si el token es incorrecto
- Bloqueo rápido de IP por parte del servidor

**Solución Temporal**: Deshabilitar el CLI Proxy en Preferences mientras se prueba la configuración.

## Archivos Relacionados

- `src/services/cliproxy/cliproxyApi.ts` - Cliente API con autenticación
- `src/services/cliproxy/useUsageQuery.ts` - Hook TanStack Query con polling
- `src/components/cliproxy/CLIProxyDashboard.tsx` - Dashboard principal
- `src/components/preferences/panes/AdvancedPane.tsx` - Configuración UI
- `src/store/cli-proxy-store.ts` - Estado global
- `src/hooks/use-cli-proxy-preferences.ts` - Hook de preferencias

## Estado de Implementación

✅ **Completado**:
- Sistema de preferencias persistentes (Rust + TypeScript)
- Store global con Zustand
- Dashboard con TanStack Query
- Indicadores de estado de conexión (verde/rojo/naranja)
- Loading states
- Auto-carga de configuración al inicio

⚠️ **Pendiente**:
- Confirmar credenciales correctas del servidor real
- Verificar método de autenticación correcto
- Probar conexión exitosa end-to-end

---

**Última actualización**: 2025-12-22  
**Investigado por**: Agent666 & Claude (Droid)
