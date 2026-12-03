import express from 'express'
import channelController from '../controllers/channel.controller.js'
import authMiddleware from '../middleware/auth.middleware.js'
import workspaceMiddleware from '../middleware/workspace.middleware.js'
import channelMiddleware from '../middleware/channel.middleware.js'
import messages_channel_router from './messagesChannel.router.js'

const channel_router = express.Router({ mergeParams: true })

// Crear un canal (POST /api/workspace/:workspace_id/channels)
// Permitido para 'owner' y 'admin' (puedes dejar [] si cualquier miembro puede crear)
channel_router.post(
    '/',
    authMiddleware,
    workspaceMiddleware(['owner', 'admin']),
    channelController.createChannel
)

// Obtener todos los canales de un workspace (GET /api/workspace/:workspace_id/channels)
channel_router.get(
    '/',
    authMiddleware,
    workspaceMiddleware([]),
    channelController.getAllChannelsByWorkspaceId
)

// Obtener un canal por ID (GET /api/workspace/:workspace_id/channels/:channel_id)
channel_router.get(
    '/:channel_id',
    authMiddleware,
    workspaceMiddleware([]),
    channelMiddleware,
    channelController.getChannelById
)

// Actualizar un canal (PUT /api/workspace/:workspace_id/channels/:channel_id)
channel_router.put(
    '/:channel_id',
    authMiddleware,
    workspaceMiddleware(['owner', 'admin']),
    channelMiddleware,
    channelController.updateChannelById
)

// Eliminar un canal (DELETE /api/workspace/:workspace_id/channels/:channel_id)
channel_router.delete(
    '/:channel_id',
    authMiddleware,
    workspaceMiddleware(['owner']),
    channelMiddleware,
    channelController.deleteChannelById
)

// Ruta para mensajes del canal (GET/POST /api/workspaces/:workspace_id/channels/:channel_id/messages)
channel_router.use(
    '/:channel_id/messages',
    authMiddleware,
    workspaceMiddleware([]),
    channelMiddleware,
    messages_channel_router
)

export default channel_router