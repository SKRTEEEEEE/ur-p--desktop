# Aplicaciones
- Actualmente tendremos tres aplicaciones:
  - `ur-p`: La app principal, encargada de manejar la app principal, la qual es AgentCLI 'policia', el cual se encarga de aprender del usuario a manejar los AgentCLI disponibles (droid, claude code, gemini cli, etc..)
    - Logo: shield-user
  - `agent666`: Plugin o app optativa, la cual el sistema manejara, si esta disponible
    - Logo: send-to-back
  - `CLIProxyAPI`: Plugin optativo, el cual el sistema mostrara datos, si esta disponible
    - Logo: circle-gauge
- Se podrá navegar entre las tres aplicaciones dentro de la aplicación de UI de `ur-p`
- *Los 'logos' son de LucideIcons*
## Sistema de colores 
En el borde, de cada botón 
- 🩶 (Futuro) No disponible - detecta si esta instalado en la maquina 
- 🟡 Disponible - pero no habilitado, *p.ej: agent666->apagado* 
- 🟢 Habilitado + utilizable
- 🔴 No disponible (Habilitado + error)
## Layout
Las tres aplicaciones mantendrán el layout ppal
- Section central + section derecha + section izquierda + navbar 'app' + footer: todos estos campos serán configurados para cada aplicación 
- Navbar 'app': este elemento se mantiene entre las apps (es el navegador para moverte entre ellas, boton de config, minimizar+cerrar,etc..)
 
## Agent666
### IZQ - Repositories
> *Este apartado contiene los repositorios que están inscritos en Agent666*
> 

#### Logos
- Github: 
- Mode NO -> Actions:
- TaskIdSession:
- BaseBranch: `badge` style
