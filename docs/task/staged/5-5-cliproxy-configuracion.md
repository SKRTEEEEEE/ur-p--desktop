# 🧩 Configuración de CLIProxyAPI en PreferencesDialog #5.5

> Añadir pestaña de configuración del plugin en el diálogo de preferencias existente.

## 🏷️ Ctx

- El proyecto ya tiene un `PreferencesDialog` funcional con sistema de pestañas
- Revisar `src/components/preferences/` para entender la estructura existente
- Las claves sensibles deben guardarse en el keychain del SO via Rust
- Consultar `docs/developer/data-persistence.md` para patrones de persistencia

## 🎯 Objetivo

Proporcionar una interfaz de configuración para el plugin CLIProxyAPI. El usuario debe poder configurar la URL del proxy, la clave de gestión, el intervalo de polling, y activar/desactivar el plugin. La clave debe almacenarse de forma segura.

## 🔑 Key Points

- [ ] Añadir nueva pestaña "CLIProxyAPI" en PreferencesDialog:
  - Usar el mismo patrón de tabs que las pestañas existentes
  - Icono distintivo para la pestaña
- [ ] Implementar los campos de configuración:
  - **Proxy URL**: input de texto, default `http://100.105.212.98:8317`
  - **Management Key**: input tipo password con toggle de visibilidad
  - **Polling Interval**: slider de 2 a 10 segundos, con label del valor actual
  - **Enabled**: toggle switch para activar/desactivar el plugin completo
- [ ] Persistencia de configuración:
  - URL y polling interval en las preferencias normales (JSON)
  - Management key en el keychain del SO mediante comando Tauri
- [ ] Añadir comando Tauri en Rust para guardar/leer la key del keychain:
  - Usar el patrón existente o crear nuevo si no existe
  - Ver `docs/developer/tauri-commands.md` para añadir comandos
- [ ] Botón "Test Connection" que verifica la conectividad con el proxy

## 🛠️ Technical Requirements

- Usar componentes Form de shadcn/ui (Input, Switch, Slider)
- Validación básica: URL debe ser válida, key no puede estar vacía si enabled
- Feedback visual al guardar (toast de confirmación)

### ⚠️ Dev Requirements

- Se necesita añadir el crate `keyring` en Rust si no está presente
- Verificar que el comando Tauri tenga los permisos necesarios en capabilities

## 👮‍♂️ Dev check

- Abrir Preferencias y navegar a la pestaña CLIProxyAPI:
  - [ ] Todos los campos se muestran correctamente
  - [ ] Los valores guardados persisten al cerrar y reabrir
- Test de conexión:
  - [ ] Con URL y key correctas, muestra éxito
  - [ ] Con URL incorrecta, muestra error descriptivo
- Seguridad:
  - [ ] La management key NO aparece en archivos JSON de configuración
