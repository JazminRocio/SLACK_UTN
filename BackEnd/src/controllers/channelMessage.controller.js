import * as channelMessage_services from '../services/channelMessage.services.js'

/*
    Mensajes de un canal.
    Todas estas rutas cuelgan de /api/workspaces/:workspace_id/channels/:channel_id/messages
    y llegan hasta aca despues de authMiddleware, workspaceMiddleware y channelMiddleware.
*/

async function createMessage(request, response) {
    const { channel_id } = request.params
    const content = request.body.content ?? request.body.contenido

    const message_created = await channelMessage_services.createChannelMessage(
        content,
        channel_id,
        request.user.id
    )

    return response.status(201).send({
        ok: true,
        status: 201,
        message: 'Mensaje creado correctamente',
        data: {
            message_created
        }
    })
}

async function getMessagesByChannelId(request, response) {
    const { channel_id } = request.params

    const messages = await channelMessage_services.getMessagesByChannelId(channel_id)

    return response.status(200).send({
        ok: true,
        status: 200,
        message: 'Mensajes obtenidos correctamente',
        data: {
            messages
        }
    })
}

async function getMessageById(request, response) {
    return response.status(200).send({
        ok: true,
        status: 200,
        message: 'Mensaje obtenido correctamente',
        data: {
            message_selected: request.channel_message
        }
    })
}

async function updateMessageById(request, response) {
    const content = request.body.content ?? request.body.contenido

    const message_updated = await channelMessage_services.updateChannelMessage(
        request.channel_message,
        content,
        request.user.id,
        request.membership.rol
    )

    return response.status(200).send({
        ok: true,
        status: 200,
        message: 'Mensaje actualizado correctamente',
        data: {
            message_updated
        }
    })
}

async function deleteMessageById(request, response) {
    const message_deleted = await channelMessage_services.deleteChannelMessage(
        request.channel_message,
        request.user.id,
        request.membership.rol
    )

    return response.status(200).send({
        ok: true,
        status: 200,
        message: 'Mensaje eliminado correctamente',
        data: {
            message_deleted
        }
    })
}

const channelMessageController = {
    createMessage,
    getMessagesByChannelId,
    getMessageById,
    updateMessageById,
    deleteMessageById
}

export default channelMessageController
