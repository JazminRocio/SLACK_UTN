/*
    Utilidades compartidas por el flujo de invitaciones.

    El backend manda al invitado a /login o /register con inviteToken y email.
    Tambien guardamos la invitacion pendiente en localStorage para no perderla
    mientras el usuario verifica su email o navega entre pantallas.
*/

const PENDING_INVITATION_KEY = 'pending_invitation'

function normalizeEmail(email) {
    return typeof email === 'string' ? email.trim().toLowerCase() : ''
}

/*
    El backend responde 404 "Usuario no encontrado" cuando el usuario del
    token de sesion ya no existe (por ejemplo, una sesion vieja despues de
    reiniciar la base de datos). La sesion guardada ya no sirve y hay que
    volver al login para autenticarse con una cuenta valida.
*/
export function isUnknownUserError(error, status) {
    return status === 404 && /usuario no encontrado/i.test(error ?? '')
}

export function clearStoredAuthToken() {
    try {
        localStorage.removeItem('auth_token')
    } catch {
        /* Si el navegador bloquea localStorage seguimos con el flujo normal. */
    }
}

export function readInvitationParams(search_params) {
    const token = search_params?.get('inviteToken')

    if (!token) {
        return null
    }

    return {
        token: token,
        email: normalizeEmail(search_params.get('email'))
    }
}

export function buildInvitationAuthPath(path, invitation) {
    const params = new URLSearchParams({ inviteToken: invitation.token })

    if (invitation.email) {
        params.set('email', invitation.email)
    }

    return `${path}?${params.toString()}`
}

export function getInvitationDestination(response) {
    const workspace_id = response?.data?.workspace?._id

    return workspace_id
        ? `/workspaces/${workspace_id}/channels`
        : '/'
}

export function savePendingInvitation(invitation) {
    if (!invitation?.token) {
        return
    }

    try {
        localStorage.setItem(
            PENDING_INVITATION_KEY,
            JSON.stringify(
                {
                    token: invitation.token,
                    email: normalizeEmail(invitation.email)
                }
            )
        )
    } catch {
        /* Si el navegador bloquea localStorage seguimos con el flujo normal. */
    }
}

export function readPendingInvitation() {
    try {
        const stored = localStorage.getItem(PENDING_INVITATION_KEY)

        if (!stored) {
            return null
        }

        const invitation = JSON.parse(stored)

        if (!invitation?.token) {
            return null
        }

        return {
            token: invitation.token,
            email: normalizeEmail(invitation.email)
        }
    } catch {
        return null
    }
}

export function clearPendingInvitation() {
    try {
        localStorage.removeItem(PENDING_INVITATION_KEY)
    } catch {
        /* Sin acceso a localStorage no hay nada que limpiar. */
    }
}
