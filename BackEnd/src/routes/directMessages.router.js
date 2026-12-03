import express from 'express'
import authMiddleware from '../middleware/auth.middleware.js'
import {
    directMessageMiddleware,
    directMessageTargetMiddleware
} from '../middleware/directMessage.middleware.js'
import directMessageController from '../controllers/directMessage.controller.js'

const direct_messages_router = express.Router()

direct_messages_router.use(
    '/:user_id/messages',
    authMiddleware,
    directMessageTargetMiddleware
)

direct_messages_router.get(
    '/:user_id/messages',
    directMessageController.getMessages
)

direct_messages_router.post(
    '/:user_id/messages',
    directMessageController.createMessage
)

direct_messages_router.delete(
    '/:user_id/messages',
    directMessageController.deleteConversation
)

direct_messages_router.get(
    '/:user_id/messages/:message_id',
    directMessageMiddleware,
    directMessageController.getMessageById
)

direct_messages_router.put(
    '/:user_id/messages/:message_id',
    directMessageMiddleware,
    directMessageController.updateMessageById
)

direct_messages_router.delete(
    '/:user_id/messages/:message_id',
    directMessageMiddleware,
    directMessageController.deleteMessageById
)

export default direct_messages_router
