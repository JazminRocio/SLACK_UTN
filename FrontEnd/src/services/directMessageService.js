import { request } from '../config/api.js'

function buildMessagesUrl(user_id, message_id) {
    const base_url = `/api/direct-messages/${user_id}/messages`

    return message_id
        ? `${base_url}/${message_id}`
        : base_url
}

export async function getDirectConversationUsers(workspace_id) {
    return request(`/api/workspaces/${workspace_id}/direct-messages`, {
        authenticated: true,
        fallback_message: 'No pudimos obtener las conversaciones directas'
    })
}

export async function getDirectMessages(user_id) {
    return request(buildMessagesUrl(user_id), {
        authenticated: true,
        fallback_message: 'No pudimos obtener los mensajes directos'
    })
}

export async function createDirectMessage(user_id, content) {
    return request(buildMessagesUrl(user_id), {
        method: 'POST',
        authenticated: true,
        body: { content },
        fallback_message: 'No pudimos enviar el mensaje directo'
    })
}

export async function deleteDirectMessages(user_id) {
    return request(buildMessagesUrl(user_id), {
        method: 'DELETE',
        authenticated: true,
        fallback_message: 'No pudimos eliminar la conversación'
    })
}

export async function updateDirectMessage(user_id, message_id, content) {
    return request(buildMessagesUrl(user_id, message_id), {
        method: 'PUT',
        authenticated: true,
        body: { content },
        fallback_message: 'No pudimos actualizar el mensaje'
    })
}
