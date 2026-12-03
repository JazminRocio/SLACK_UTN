/*
    Servicios de canales.
    Todas las rutas cuelgan de /api/workspaces/:workspace_id/channels
*/

import { request } from '../config/api.js'

export async function getWorkspaceChannels(workspace_id) {
    return request(`/api/workspaces/${workspace_id}/channels`, {
        authenticated: true,
        fallback_message: 'No pudimos obtener los canales'
    })
}

export async function deleteChannel(workspace_id, channel_id) {
    return request(`/api/workspaces/${workspace_id}/channels/${channel_id}`, {
        method: 'DELETE',
        authenticated: true,
        fallback_message: 'No pudimos eliminar el canal'
    })
}

export async function createChannel(workspace_id, name, description) {
    return request(`/api/workspaces/${workspace_id}/channels`, {
        method: 'POST',
        authenticated: true,
        body: { name, description },
        fallback_message: 'No pudimos crear el canal'
    })
}

export async function updateChannel(workspace_id, channel_id, name, description) {
    return request(`/api/workspaces/${workspace_id}/channels/${channel_id}`, {
        method: 'PUT',
        authenticated: true,
        body: { name, description },
        fallback_message: 'No pudimos actualizar el canal'
    })
}
