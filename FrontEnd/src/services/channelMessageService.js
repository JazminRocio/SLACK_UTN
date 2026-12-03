/*
    Servicios de mensajes de un canal.
    Todas las rutas cuelgan de /api/workspaces/:workspace_id/channels/:channel_id/messages
*/

import { request } from '../config/api.js'

function buildMessagesUrl(workspace_id, channel_id, message_id) {
    const base_url = `/api/workspaces/${workspace_id}/channels/${channel_id}/messages`

    return message_id
        ? `${base_url}/${message_id}`
        : base_url
}

export async function getChannelMessages(workspace_id, channel_id) {
    return request(buildMessagesUrl(workspace_id, channel_id), {
        authenticated: true,
        fallback_message: 'No pudimos obtener los mensajes'
    })
}

export async function createChannelMessage(workspace_id, channel_id, content) {
    return request(buildMessagesUrl(workspace_id, channel_id), {
        method: 'POST',
        authenticated: true,
        body: { content },
        fallback_message: 'No pudimos enviar el mensaje'
    })
}

export async function updateChannelMessage(workspace_id, channel_id, message_id, content) {
    return request(buildMessagesUrl(workspace_id, channel_id, message_id), {
        method: 'PUT',
        authenticated: true,
        body: { content },
        fallback_message: 'No pudimos actualizar el mensaje'
    })
}

export async function deleteChannelMessage(workspace_id, channel_id, message_id) {
    return request(buildMessagesUrl(workspace_id, channel_id, message_id), {
        method: 'DELETE',
        authenticated: true,
        fallback_message: 'No pudimos eliminar el mensaje'
    })
}
