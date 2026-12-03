import express from 'express'
import channelMessageController from '../controllers/channelMessage.controller.js'
import channelMessageMiddleware from '../middleware/channelMessage.middleware.js'

/*
    Mensajes de un canal.
    Se monta desde channels.router.js con:
    channel_router.use('/:channel_id/messages', authMiddleware, workspaceMiddleware([]), channelMiddleware, messages_channel_router)

    Por eso aca no se repiten los middlewares de auth/workspace/canal:
    cuando la request llega a este router, ya se valido todo eso y existe request.membership.
*/
const messages_channel_router = express.Router({ mergeParams: true })

// Listar los mensajes de un canal (GET /api/workspaces/:workspace_id/channels/:channel_id/messages)
messages_channel_router.get(
    '/',
    channelMessageController.getMessagesByChannelId
)

// Crear un mensaje en un canal (POST /api/workspaces/:workspace_id/channels/:channel_id/messages)
messages_channel_router.post(
    '/',
    channelMessageController.createMessage
)

// Obtener un mensaje por ID (GET /api/workspaces/:workspace_id/channels/:channel_id/messages/:message_id)
messages_channel_router.get(
    '/:message_id',
    channelMessageMiddleware,
    channelMessageController.getMessageById
)

// Actualizar un mensaje (PUT /api/workspaces/:workspace_id/channels/:channel_id/messages/:message_id)
messages_channel_router.put(
    '/:message_id',
    channelMessageMiddleware,
    channelMessageController.updateMessageById
)

// Eliminar un mensaje (DELETE /api/workspaces/:workspace_id/channels/:channel_id/messages/:message_id)
messages_channel_router.delete(
    '/:message_id',
    channelMessageMiddleware,
    channelMessageController.deleteMessageById
)

export default messages_channel_router
