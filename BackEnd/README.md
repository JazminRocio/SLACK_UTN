# Backend — Slack UTN

API REST para un clon de Slack. Desarrollada con Node.js, Express 5 y MongoDB (Mongoose). Incluye autenticación con JWT, espacios de trabajo con roles, canales, mensajes, mensajes directos e invitaciones por correo.

| Entorno | URL |
|---|---|
| Producción | https://slackutnback.vercel.app |
| Local | http://localhost:8080 |

---

## Contenido

1. [Stack](#1-stack)
2. [Arquitectura](#2-arquitectura)
3. [Estructura del proyecto](#3-estructura-del-proyecto)
4. [Instalación](#4-instalación)
5. [Variables de entorno](#5-variables-de-entorno)
6. [Formato de respuestas](#6-formato-de-respuestas)
7. [Autenticación y roles](#7-autenticación-y-roles)
8. [Modelos de datos](#8-modelos-de-datos)
9. [Endpoints](#9-endpoints)
10. [Flujos principales](#10-flujos-principales)
11. [Tests y despliegue](#11-tests-y-despliegue)

---

## 1. Stack

| Tecnología | Uso |
|---|---|
| Node.js 18+ | Runtime |
| Express 5 | Servidor HTTP y ruteo |
| MongoDB / Mongoose 9 | Persistencia |
| JWT | Sesión, verificación de email y reset de contraseña |
| bcrypt | Hash de contraseñas |
| Nodemailer | Envío de correos |
| dotenv | Variables de entorno |
| `node:test` | Tests |

---

## 2. Arquitectura

El proyecto separa responsabilidades en capas:

```
Request HTTP
   → routes       Define la URL y los middlewares
   → middleware   Valida token, membresía, rol y existencia de recursos
   → controller   Lee la request y arma la response
   → service      Lógica de negocio y validaciones
   → repository   Consultas a MongoDB
   → model        Esquemas de Mongoose
```

**Convención:** ninguna capa responde errores directamente. Se lanza `ServerError` y el `errorHandlerMiddleware` genera la respuesta final con un formato único.

```js
throw new ServerError('El canal no existe', 404)
```

---

## 3. Estructura del proyecto

```
BackEnd/
├── src/
│   ├── main.js                  # Express, CORS y montaje de routers
│   ├── config/                  # Entorno, conexión a Mongo y mailer
│   ├── routes/                  # Definición de endpoints
│   ├── middleware/              # Autenticación y autorización
│   ├── controllers/             # Capa HTTP
│   ├── services/                # Reglas de negocio
│   ├── repositories/            # Acceso a datos
│   ├── models/                  # Esquemas de MongoDB
│   ├── dto/                     # Normalización de datos
│   └── utils/                   # Errores, bcrypt y plantillas de email
├── test/                        # Tests con node:test
├── .env.example
├── package.json
└── vercel.json
```

---

## 4. Instalación

```bash
cd BackEnd
npm install
cp .env.example .env      # Windows: Copy-Item .env.example .env
# Completar .env (ver sección 5)
npm run dev               # Desarrollo con recarga automática
npm start                 # Producción
npm test                  # Tests
```

Servidor local: `http://localhost:8080`

Verificación rápida:

```bash
curl http://localhost:8080/api/status
```

---

## 5. Variables de entorno

| Variable | Obligatoria | Descripción |
|---|:---:|---|
| `MONGO_DB_URI` | Sí | URI de MongoDB, sin el nombre de la base |
| `MONGO_DB_NAME` | Sí | Nombre de la base de datos |
| `JWT_SECRET_KEY` | Sí | Clave de firma de los JWT |
| `GMAIL_USER` | Sí | Cuenta que envía los correos |
| `GMAIL_PASSWORD` | Sí | Contraseña de aplicación de Gmail |
| `URL_BACKEND` | Sí | URL pública del backend |
| `URL_FRONTEND` | Sí | URL del frontend, usada en los links de correo |
| `PORT` | No | Puerto local (por defecto 8080) |
| `INVITATION_EXPIRES_IN_DAYS` | No | Vigencia de invitaciones (por defecto 7) |
| `GMAIL_TLS_REJECT_UNAUTHORIZED` | No | Solo desarrollo local; `false` desactiva la validación TLS de Gmail |

La URI final se construye como `${MONGO_DB_URI}/${MONGO_DB_NAME}`.

> `JWT_SECRET_KEY` y `PORT` no están en `.env.example`; deben agregarse manualmente al `.env`.

---

## 6. Formato de respuestas

**Éxito**

```json
{
  "ok": true,
  "status": 200,
  "message": "Canales obtenidos correctamente",
  "data": {}
}
```

**Error**

```json
{
  "ok": false,
  "status": 404,
  "message": "El canal no existe"
}
```

El middleware central traduce errores de JWT, Mongoose, JSON inválido e índices duplicados.

| Código | Uso |
|---|---|
| 200 | Operación exitosa |
| 201 | Recurso creado |
| 400 | Datos inválidos o token vencido |
| 401 | No autenticado |
| 403 | Sin permisos |
| 404 | Recurso inexistente |
| 409 | Conflicto |
| 500 | Error inesperado |
| 502 | Fallo al enviar correo de invitación |
| 503 | Sin conexión a MongoDB |

---

## 7. Autenticación y roles

Las rutas protegidas requieren:

```
Authorization: Bearer <auth_token>
```

El middleware deja disponible `request.user = { id, name, email }`.

### Roles por workspace

| Acción | owner | admin | user |
|---|:---:|:---:|:---:|
| Ver workspace, canales y miembros | Sí | Sí | Sí |
| Crear y editar canales | Sí | Sí | No |
| Eliminar canales | Sí | No | No |
| Editar workspace | Sí | Sí | No |
| Eliminar workspace | Sí | No | No |
| Invitar o agregar miembros | Sí | Sí | No |
| Asignar rol `admin` | Sí | No | No |
| Asignar rol `user` | Sí | Sí | No |
| Editar/eliminar cualquier mensaje de canal | Sí | Sí | No |
| Editar/eliminar mensaje propio | Sí | Sí | Sí |

`GET /api/workspaces/:id` devuelve las capacidades calculadas en `data.permissions`. El frontend las usa solo para la interfaz; la autorización real está en el backend.

---

## 8. Modelos de datos

| Colección | Campos principales |
|---|---|
| `Usuario` | `username`, `email` (único), `password` (hash), `activo`, `email_verficado`, `password_reset_version` |
| `Espacio_de_trabajos` | `nombre`, `descripcion`, `fecha_creacion` |
| `Miembro` | `id_usuario`, `id_espacio_trabajo`, `rol` (`owner`/`admin`/`user`), `activo` |
| `Canal` | `nombre`, `descripcion`, `fk_id_espacio_trabajo` |
| `Mensaje_Canal` | `contenido` (máx. 2000), `fk_id_canal`, `fk_id_usuario` |
| `Mensaje_Directo` | `contenido` (máx. 2000), `fk_id_usuario_emisor`, `fk_id_usuario_receptor` |
| `Invitacion` | `email`, `id_espacio_trabajo`, `id_invitador`, `rol`, `token`, `estado`, `fecha_expiracion` |

Estados de invitación: `PENDING`, `ACCEPTED`, `EXPIRED`, `REVOKED`. Solo puede existir una invitación `PENDING` por workspace y email.

---

## 9. Endpoints

- URL base local: `http://localhost:8080`
- URL base producción: `https://slackutnback.vercel.app`
- Prefijo general: `/api`
- Rol indicado es el mínimo requerido.
- Ejemplo en producción: `https://slackutnback.vercel.app/api/status`

### 9.1 Estado y usuarios

| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| GET | `/api/status` | Público | Health check (HTML) |
| GET | `/api/users` | Público | Lista de usuarios |
| GET | `/api/users/:user_id` | Público | Usuario por ID |

> Estas rutas de usuarios son públicas y devuelven el documento completo, incluido el hash de contraseña.

---

### 9.2 Autenticación

| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| POST | `/api/auth/register` | Público | Registro y envío de verificación |
| POST | `/api/auth/login` | Público | Inicio de sesión |
| GET | `/api/auth/verify-email/:token` | Público | Verificación de email |
| GET | `/api/auth/verify-email/:email/resend` | Público | Reenvío de verificación |
| POST | `/api/auth/forgot-password` | Público | Solicitud de reset |
| POST | `/api/auth/reset-password` | Público | Cambio de contraseña |

**Bodies**

```json
// POST /register
{ "username": "maria", "email": "maria@mail.com", "password": "clave123", "invite_token": "opcional" }

// POST /login
{ "email": "maria@mail.com", "password": "clave123" }

// POST /forgot-password
{ "email": "maria@mail.com" }

// POST /reset-password
{ "reset_token": "token-del-email", "new_password": "nuevaClave123" }
```

**Respuestas**

| Endpoint | `data` |
|---|---|
| register | Sin datos. `201` con mensaje |
| login | `{ auth_token }` |
| verify-email | Sin datos. Mensaje de confirmación |
| resend | Sin datos. Mensaje genérico |
| forgot-password | Sin datos. Mensaje genérico |
| reset-password | Sin datos. Mensaje de confirmación |

Errores relevantes: `400` datos inválidos o token vencido, `401` credenciales incorrectas, `403` email no verificado, `404` usuario inexistente.

---

### 9.3 Workspaces

| Método | Ruta | Auth | Rol | Descripción |
|---|---|---|---|---|
| GET | `/api/workspaces` | Bearer | Autenticado | Workspaces del usuario |
| POST | `/api/workspaces` | Bearer | Autenticado | Crear workspace |
| GET | `/api/workspaces/:workspace_id` | Bearer | Miembro | Detalle y permisos |
| PUT | `/api/workspaces/:workspace_id` | Bearer | Admin | Editar workspace |
| DELETE | `/api/workspaces/:workspace_id` | Bearer | Owner | Eliminar workspace |

**Bodies**

```json
// POST y PUT
{ "name": "Acme", "description": "Equipo de producto" }
```

**Respuestas**

| Endpoint | `data` |
|---|---|
| GET lista | `{ workspaces: [...] }` con `workspace_id`, `workspace_nombre`, `member_rol`, `members` |
| POST | `{ workspace_created, owner_membership, channels_created }` |
| GET detalle | `{ workspace_selected, permissions }` |
| PUT | `{ workspace_updated }` |
| DELETE | `{ workspace_deleted }` |

Al crear un workspace se generan automáticamente la membresía `owner` y los canales `general` y `redes-sociales`. Si falla un paso, se revierte todo.

---

### 9.4 Miembros

| Método | Ruta | Auth | Rol | Descripción |
|---|---|---|---|---|
| GET | `/api/workspaces/:workspace_id/members` | Bearer | Miembro | Listar miembros |
| POST | `/api/workspaces/:workspace_id/members` | Bearer | Admin | Agregar usuario existente |

**Body de POST**

```json
{ "email": "usuario@mail.com", "rol": "user" }
```

El rol `owner` puede asignar `admin` o `user`; `admin` solo puede asignar `user`.

**Respuesta**

- GET: `{ members: [{ member_id, member_rol, user_id, username, email }] }`
- POST: `{ member_created }`

Errores: `403` rol no permitido, `404` usuario inexistente, `409` ya es miembro.

---

### 9.5 Invitaciones

| Método | Ruta | Auth | Rol | Descripción |
|---|---|---|---|---|
| POST | `/api/workspaces/:workspace_id/invitations` | Bearer | Admin | Crear y enviar invitación |
| GET | `/api/invitations/verify?token=...` | Público | — | Verificar invitación |
| POST | `/api/invitations/accept` | Bearer | Invitado | Aceptar invitación |

**Bodies**

```json
// POST /api/workspaces/:id/invitations  (se acepta role o rol)
{ "email": "invitado@mail.com", "role": "user" }

// POST /api/invitations/accept
{ "token": "token-de-la-invitacion" }
```

**Respuestas**

| Endpoint | `data` |
|---|---|
| Crear | `{ invitation_created }` sin token |
| Verificar | `{ email, workspace_id, workspace_name, role, userExists, expires_at }` |
| Aceptar | `{ membership, workspace, invitation }` |

Reglas:

- Solo se invita con rol `admin` o `user`.
- Un `admin` solo puede invitar con rol `user`.
- El token es opaco, se envía únicamente por correo y vence a los 7 días por defecto.
- Si el invitado ya tiene cuenta, el correo dirige al login; si no, al registro.
- Si falla el envío del correo, la invitación se elimina para permitir reintentar.

---

### 9.6 Canales

| Método | Ruta | Auth | Rol | Descripción |
|---|---|---|---|---|
| GET | `/api/workspaces/:workspace_id/channels` | Bearer | Miembro | Listar canales |
| POST | `/api/workspaces/:workspace_id/channels` | Bearer | Admin | Crear canal |
| GET | `/api/workspaces/:workspace_id/channels/:channel_id` | Bearer | Miembro | Obtener canal |
| PUT | `/api/workspaces/:workspace_id/channels/:channel_id` | Bearer | Admin | Editar canal |
| DELETE | `/api/workspaces/:workspace_id/channels/:channel_id` | Bearer | Owner | Eliminar canal y sus mensajes |

**Body de POST y PUT**

```json
{ "name": "diseño", "description": "Canal del equipo de diseño" }
```

Límites: nombre 100 caracteres, descripción 1000 caracteres. El nombre no puede repetirse dentro del mismo workspace.

**Respuestas:** `{ channels }`, `{ channel_created }`, `{ channel_selected }`, `{ channel_updated }`, `{ channel_deleted }`.

---

### 9.7 Mensajes de canal

Ruta base: `/api/workspaces/:workspace_id/channels/:channel_id/messages`

| Método | Ruta | Auth | Rol | Descripción |
|---|---|---|---|---|
| GET | `.../messages` | Bearer | Miembro | Listar mensajes |
| POST | `.../messages` | Bearer | Miembro | Crear mensaje |
| GET | `.../messages/:message_id` | Bearer | Miembro | Obtener mensaje |
| PUT | `.../messages/:message_id` | Bearer | Autor / Admin | Editar mensaje |
| DELETE | `.../messages/:message_id` | Bearer | Autor / Admin | Eliminar mensaje |

**Body de POST y PUT** (se acepta `content` o `contenido`)

```json
{ "content": "Hola equipo" }
```

Límite: 2000 caracteres.

**Respuestas:** `{ messages }` (autor poblado), `{ message_created }`, `{ message_selected }`, `{ message_updated }`, `{ message_deleted }`.

---

### 9.8 Mensajes directos

Ruta base: `/api/direct-messages/:user_id/messages`, donde `user_id` es el otro participante.

Requisito: ambos usuarios deben compartir al menos un workspace activo. Si no, responde `403`.

| Método | Ruta | Auth | Permiso | Descripción |
|---|---|---|---|---|
| GET | `/api/direct-messages/:user_id/messages` | Bearer | Workspace compartido | Listar conversación |
| POST | `/api/direct-messages/:user_id/messages` | Bearer | Workspace compartido | Enviar mensaje |
| DELETE | `/api/direct-messages/:user_id/messages` | Bearer | Workspace compartido | Eliminar conversación |
| GET | `/api/direct-messages/:user_id/messages/:message_id` | Bearer | Participante | Obtener mensaje |
| PUT | `/api/direct-messages/:user_id/messages/:message_id` | Bearer | Autor | Editar mensaje |
| DELETE | `/api/direct-messages/:user_id/messages/:message_id` | Bearer | Autor | Eliminar mensaje |

**Body de POST y PUT**

```json
{ "content": "Hola, ¿cómo va?" }
```

**Respuestas:** `{ messages }` (emisor y receptor poblados), `{ message_created }`, `{ message_selected }`, `{ message_updated }`, `{ message_deleted }`, `{ deleted_count }`.

---

## 10. Flujos principales

**Registro y verificación:** el registro crea el usuario con `email_verficado: false` y envía un token de 7 días. El usuario abre el link, el frontend llama al endpoint de verificación y recién entonces puede iniciar sesión.

**Login:** valida credenciales con bcrypt, exige email verificado y devuelve un `auth_token` firmado con `{ id, name, email }`.

**Reset de contraseña:** se envía un token de 1 hora con `password_reset_version`. Al cambiar la contraseña se incrementa esa versión, por lo que el token queda inutilizable.

**Invitación:** un `owner` o `admin` crea la invitación, se envía el token por correo, el invitado se autentica o registra y luego acepta. El backend crea o reactiva la membresía y marca la invitación como `ACCEPTED`.

**Mensajes directos:** solo se permiten entre usuarios que comparten un workspace activo.

---

## 11. Tests y despliegue

```bash
npm test
```

Tests existentes:

- `test/email.services.test.js`: construcción del link y escapado de HTML.
- `test/invitation.services.test.js`: creación, verificación y aceptación de invitaciones, permisos, duplicados, expiración y rollbacks.

Los tests inyectan repositorios y servicio de email falsos, sin acceder a MongoDB ni Gmail.

**Despliegue en Vercel:** `vercel.json` publica `src/main.js` como función serverless. URL de producción: https://slackutnback.vercel.app. Configurar todas las variables de entorno en el panel y no definir `GMAIL_TLS_REJECT_UNAUTHORIZED` en producción.

---

