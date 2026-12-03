import * as directMessage_services from '../services/directMessage.services.js'

async function getConversationUsers(request, response) {
    const conversations = await directMessage_services.getDirectConversationUsers(
        request.user.id,
        request.params.workspace_id
    )

    return response.status(200).send({
        ok: true,
        status: 200,
        message: 'Conversaciones directas obtenidas correctamente',
        data: {
            conversations
        }
    })
}

async function createMessage(request, response) {
    const { user_id } = request.params
    const content = request.body.content ?? request.body.contenido

    const message_created = await directMessage_services.createDirectMessage(
        content,
        request.user.id,
        user_id
    )

    return response.status(201).send({
        ok: true,
        status: 201,
        message: 'Mensaje directo creado correctamente',
        data: {
            message_created
        }
    })
}

async function getMessages(request, response) {
    const messages = await directMessage_services.getDirectMessages(
        request.user.id,
        request.params.user_id
    )

    return response.status(200).send({
        ok: true,
        status: 200,
        message: 'Mensajes directos obtenidos correctamente',
        data: {
            messages
        }
    })
}

async function getMessageById(request, response) {
    return response.status(200).send({
        ok: true,
        status: 200,
        message: 'Mensaje directo obtenido correctamente',
        data: {
            message_selected: request.direct_message
        }
    })
}

async function updateMessageById(request, response) {
    const content = request.body.content ?? request.body.contenido
    const message_updated = await directMessage_services.updateDirectMessage(
        request.direct_message,
        content,
        request.user.id
    )

    return response.status(200).send({
        ok: true,
        status: 200,
        message: 'Mensaje directo actualizado correctamente',
        data: {
            message_updated
        }
    })
}

async function deleteMessageById(request, response) {
    const message_deleted = await directMessage_services.deleteDirectMessage(
        request.direct_message,
        request.user.id
    )

    return response.status(200).send({
        ok: true,
        status: 200,
        message: 'Mensaje directo eliminado correctamente',
        data: {
            message_deleted
        }
    })
}

async function deleteConversation(request, response) {
    const result = await directMessage_services.deleteDirectConversation(
        request.user.id,
        request.params.user_id
    )

    return response.status(200).send({
        ok: true,
        status: 200,
        message: 'Conversación eliminada correctamente',
        data: {
            deleted_count: result.deletedCount
        }
    })
}

const directMessageController = {
    getConversationUsers,
    createMessage,
    getMessages,
    getMessageById,
    updateMessageById,
    deleteMessageById,
    deleteConversation
}

export default directMessageController
