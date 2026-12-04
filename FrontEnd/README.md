# Frontend — Slack UTN

Aplicación web tipo Slack desarrollada con React 19, Vite y React Router 8. Consume la API del backend e incluye autenticación, espacios de trabajo, canales, mensajes, mensajes directos e invitaciones.

| Entorno | URL |
|---|---|
| Producción | https://slack-utn-frontend-gamma.vercel.app |
| Local | http://localhost:5173 |

---

## Contenido

1. [Stack](#1-stack)
2. [Instalación](#2-instalación)
3. [Estructura del proyecto](#3-estructura-del-proyecto)
4. [Flujo de datos](#4-flujo-de-datos)
5. [Rutas](#5-rutas)
6. [Autenticación](#6-autenticación)
7. [Cliente HTTP](#7-cliente-http)
8. [Servicios, hooks y contexto](#8-servicios-hooks-y-contexto)
9. [Componentes](#9-componentes)
10. [Permisos](#10-permisos)
11. [Estilos](#11-estilos)
12. [Scripts y despliegue](#12-scripts-y-despliegue)

---

## 1. Stack

| Tecnología | Uso |
|---|---|
| React 19 | Interfaz por componentes |
| Vite 8 | Servidor de desarrollo y build |
| React Router 8 | Ruteo (`react-router`, no `react-router-dom`) |
| `fetch` nativo | Comunicación con la API |
| CSS plano | Estilos globales y por componente |

No utiliza Redux, Tailwind, Axios ni librerías de UI.

---

## 2. Instalación

```bash
cd FrontEnd
npm install
```

Crear el archivo `.env` en la raíz de `FrontEnd`:

```env
VITE_APP_URL_BACKEND=http://localhost:8080
```

```bash
npm run dev
```

Aplicación local: `http://localhost:5173`

| Variable | Obligatoria | Descripción |
|---|:---:|---|
| `VITE_APP_URL_BACKEND` | Sí | URL base del backend, sin barra final |

Solo las variables con prefijo `VITE_` se exponen al navegador. Si la URL termina en `/`, las peticiones generan doble barra.

---

## 3. Estructura del proyecto

```
FrontEnd/
├── src/
│   ├── main.jsx                 # Montaje de React y BrowserRouter
│   ├── App.jsx                  # Definición de rutas
│   ├── globals.css              # Variables, reset y estilos base
│   ├── config/api.js            # Cliente HTTP
│   ├── services/                # Una función por endpoint
│   ├── hooks/                   # Estado y lógica reutilizable
│   ├── context/                 # WorkspaceContext
│   ├── Middlewares/             # Protección de rutas
│   ├── screens/                 # Una pantalla por ruta
│   ├── components/              # Componentes reutilizables
│   └── utils/                   # Funciones puras
├── index.html
├── vite.config.js
└── vercel.json
```

| Carpeta | Responsabilidad |
|---|---|
| `screens/` | Contenido de cada ruta |
| `components/` | Piezas de interfaz |
| `hooks/` | Estado, efectos y acciones |
| `services/` | Llamadas a endpoints |
| `config/api.js` | Petición HTTP y manejo de errores |
| `context/` | Datos compartidos del workspace |
| `utils/` | Funciones sin estado |

---

## 4. Flujo de datos

```
Componente o pantalla
   → hook (opcional)
      → service
         → request() en config/api.js
            → fetch(API_URL + path)
               → Backend
                  → { ok, status, message, data }
   ← estado del hook (loading / response / error)
   ← nuevo render
```

Los servicios no manejan estado: solo ejecutan la petición. Los hooks concentran `loading`, `response` y `error`.

---

## 5. Rutas

### Privadas

Requieren `auth_token` en `localStorage`. `AuthMiddleware` redirige a `/login` si no existe.

| Ruta | Pantalla |
|---|---|
| `/` y `/home` | `HomeScreen` |
| `/workspaces/new` | `NewWorkspaceScreen` |
| `/workspaces/:workspace_id` | `WorkspaceScreen` |
| `/workspaces/:workspace_id/channels` | `WorkspaceScreen` |
| `/workspaces/:workspace_id/channels/:channel_id` | `WorkspaceScreen` |

Las rutas de workspace están envueltas por `WorkspaceProvider`, que carga los datos una sola vez y los comparte por contexto.

### Públicas

| Ruta | Pantalla |
|---|---|
| `/login` | `LoginScreen` |
| `/register` | `RegisterScreen` |
| `/forgot-password` | `ForgotPasswordScreen` |
| `/reset-password` | `ResetPasswordScreen` |
| `/verify-email` | `VerifyEmailScreen` |
| `/resend-email-verification` | `ResendEmailVerificationScreen` |
| `/accept-invite` | `AcceptInviteScreen` |
| `*` | `NotFoundScreen` |

---

## 6. Autenticación

El login devuelve `data.auth_token` y se guarda en `localStorage`:

```js
localStorage.setItem('auth_token', response.data.auth_token)
```

`config/api.js` lo envía en las peticiones autenticadas:

```
Authorization: Bearer <auth_token>
```

`AuthMiddleware` solo protege la interfaz. La autorización real se valida en el backend.

`WorkspaceContext` decodifica el payload del JWT para obtener `current_user_id`, usado para identificar mensajes propios. No valida la firma.

No existe un botón de logout implementado. Para cerrar sesión:

```js
localStorage.removeItem('auth_token')
location.href = '/login'
```

---

## 7. Cliente HTTP

Todas las peticiones pasan por `request(path, options)` en `src/config/api.js`.

| Opción | Default | Descripción |
|---|---|---|
| `method` | `GET` | Verbo HTTP |
| `body` | `undefined` | Objeto serializado como JSON |
| `authenticated` | `false` | Agrega el header `Authorization` |
| `headers` | `{}` | Headers adicionales |
| `fallback_message` | `Error en la petición` | Mensaje si el backend no envía uno |

Devuelve el body completo `{ ok, status, message, data }`. Si la respuesta no es exitosa, lanza un `Error` con `message`, `status` y `code`.

Ejemplo:

```js
const response = await request('/api/workspaces', {
    authenticated: true,
    fallback_message: 'No se pudieron obtener los espacios'
})

const workspaces = response.data.workspaces
```

---

## 8. Servicios, hooks y contexto

### Servicios

| Archivo | Endpoints |
|---|---|
| `authService.js` | login, registro, verificación y recuperación de contraseña |
| `workspaceService.js` | listar, crear, obtener, editar y eliminar workspaces; miembros |
| `channelService.js` | CRUD de canales |
| `channelMessageService.js` | CRUD de mensajes de canal |
| `directMessageService.js` | conversaciones y mensajes directos |
| `invitationService.js` | crear, verificar y aceptar invitaciones |

`getWorkspaceMembers` intenta `GET /workspaces/:id/members`. Si recibe `403`, obtiene los miembros desde `GET /api/workspaces`.

### Hooks

| Hook | Función |
|---|---|
| `useRequest` | Maneja `loading`, `response`, `error` y `error_status` de una petición |
| `useForm` | Formularios controlados |
| `useWorkspaceList` | Lista de workspaces del usuario |
| `useChannelMessages` | Mensajes de un canal, envío, edición y eliminación |
| `useDirectMessages` | Mensajes directos, envío y edición |
| `useWorkspaceActions` | Acciones de escritura del workspace con estado por acción |
| `useWorkspaceModals` | Estado de modales y elemento seleccionado |
| `useWorkspaceNavigation` | Navegación entre canales y mensajes directos |

`useRequest` descarta respuestas obsoletas y no actualiza componentes desmontados.

### WorkspaceContext

Al entrar a un workspace ejecuta cuatro peticiones en paralelo:

- `GET /api/workspaces/:id`
- `GET /api/workspaces/:id/members`
- `GET /api/workspaces/:id/channels`
- `GET /api/workspaces/:id/direct-messages`

Expone los estados de carga, respuesta y error de cada una, además de:

- `reloadChannels`, `reloadWorkspace`, `reloadDirectConversations`
- `removeChannelFromList`, `removeDirectConversationFromList`
- `current_user_id` y `workspace_permissions`

---

## 9. Componentes

| Grupo | Componentes |
|---|---|
| Autenticación | `AuthCard`, `AuthForm`, `Alert`, `InvitationNotice` |
| Workspace | `WorkspaceRail`, `WorkspaceSidebar`, `WorkspaceSidebarHeader`, `SidebarChannelsSection`, `SidebarDirectMessagesSection`, `WorkspaceMain`, `WorkspaceModals` |
| Mensajería | `ChannelMessages`, `DirectMessages`, `NewDirectMessage` |
| Lista | `WorkspaceList` |
| Modales | `CreateChannelModal`, `EditChannelModal`, `DeleteChannelModal`, `InviteMemberModal`, `WorkspaceMembersModal`, `EditWorkspaceModal`, `DeleteWorkspaceModal`, `DeleteDirectMessageModal` |

Flujos destacados:

- **Registro:** crea la cuenta y muestra el aviso de verificación.
- **Verificación:** procesa el token del correo y redirige al login.
- **Invitaciones:** `AcceptInviteScreen`, `LoginScreen` y `RegisterScreen` comparten el token por URL y por `localStorage` (`pending_invitation`).
- **Mensajes:** se recargan al cambiar de canal o al enviar; la edición y eliminación actualizan la lista en memoria.
- **Mobile:** por debajo de 745 px, la barra lateral se convierte en un drawer.

---

## 10. Permisos

El backend devuelve `permissions` junto con el workspace. `utils/workspacePermissions.js` traduce esas capacidades para la interfaz:

```js
getWorkspaceCapabilities({
    can_create_channels: true,
    can_delete_channels: false,
    can_manage_members: true
})
```

Devuelve además `can_edit_channels`, `can_edit_workspace` y `can_delete_workspace` derivados. Solo controla la visibilidad de botones; el backend valida cada operación.

---

## 11. Estilos

- `src/globals.css` contiene variables, reset, tipografía y utilidades (`.btn`, `.input`, `.avatar`, `.truncate`).
- Cada componente o pantalla tiene su propio archivo CSS.
- Nomenclatura tipo BEM: `workspace-main__header`, `channel-messages__message`.
- El workspace utiliza tema oscuro (`theme-dark`).

---

## 12. Scripts y despliegue

```bash
npm run dev      # Desarrollo
npm run build    # Build de producción en dist/
npm run preview  # Servir el build
npm run lint     # ESLint
```

En Vercel, `vercel.json` redirige todas las rutas a `index.html` para que React Router maneje la navegación:

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

Configurar `VITE_APP_URL_BACKEND` en el panel de Vercel. URL de producción: https://slack-utn-frontend-gamma.vercel.app

---


