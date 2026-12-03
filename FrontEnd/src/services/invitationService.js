/*
    Servicios de invitaciones.

    - Crear una invitacion cuelga de /api/workspaces/:workspace_id/invitations
    - Aceptar una invitacion cuelga de /api/invitations/accept

    Igual que el resto de los servicios, el token de sesion se lee de
    localStorage y el backend responde siempre con { ok, status, message, data }.
*/

import { request } from '../config/api.js'

export async function createInvitation(workspace_id, email, role) {
    return request(`/api/workspaces/${workspace_id}/invitations`, {
        method: 'POST',
        authenticated: true,
        body: { email, role },
        fallback_message: 'No pudimos enviar la invitación'
    })
}

export async function acceptInvitation(token) {
    return request('/api/invitations/accept', {
        method: 'POST',
        authenticated: true,
        body: { token },
        fallback_message: 'No pudimos aceptar la invitación'
    })
}

export async function verifyInvitation(token) {
    return request(
        `/api/invitations/verify?token=${encodeURIComponent(token)}`,
        {
            headers: { 'Content-Type': 'application/json' },
            fallback_message: 'No pudimos verificar la invitación'
        }
    )
}
