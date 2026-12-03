import express from 'express'
import authMiddleware from '../middleware/auth.middleware.js'
import workspaceMiddleware from '../middleware/workspace.middleware.js'
import channel_router from './channels.router.js'
import {
    getAllWorkspacesByUser,
    createWorkspace,
    getWorkspaceById,
    deleteWorkspaceById,
    updateWorkspaceById,
    getMembersByWorkspaceId,
} from '../controllers/workspace.controller.js'
import { createWorkspaceMember } from '../controllers/workspace.controller.js'
import { createInvitation } from '../controllers/invitation.controller.js'
import directMessageController from '../controllers/directMessage.controller.js'

const workspace_router = express.Router()

workspace_router.get(
    '/',
    authMiddleware,
    getAllWorkspacesByUser)

workspace_router.post(
    '/',
    authMiddleware,
    createWorkspace)

workspace_router.get(
    '/:workspace_id',
    authMiddleware,
    workspaceMiddleware([]),
    getWorkspaceById)

workspace_router.delete(
    '/:workspace_id',
    authMiddleware,
    workspaceMiddleware(['owner']),
    deleteWorkspaceById)

workspace_router.put(
    '/:workspace_id',
    authMiddleware,
    workspaceMiddleware(['owner', 'admin']),
    updateWorkspaceById)

/*
    Consultar el listado de integrantes es una accion de lectura que
    cualquier miembro del espacio puede hacer. La gestion de miembros
    (crear, invitar, cambiar roles) sigue limitada a owner/admin.
*/
workspace_router.get(
    '/:workspace_id/members',
    authMiddleware,
    workspaceMiddleware([]),
    getMembersByWorkspaceId)

workspace_router.get(
    '/:workspace_id/direct-messages',
    authMiddleware,
    workspaceMiddleware([]),
    directMessageController.getConversationUsers
)

workspace_router.use(
    '/:workspace_id/channels',
    channel_router)

workspace_router.post(
    '/:workspace_id/members',
    authMiddleware,
    workspaceMiddleware(['admin', 'owner']),
    createWorkspaceMember
)

/*
    Invitar usuarios por email. Solo owner/admin del espacio de trabajo.
    POST /api/workspaces/:workspace_id/invitations
*/
workspace_router.post(
    '/:workspace_id/invitations',
    authMiddleware,
    workspaceMiddleware(['owner', 'admin']),
    createInvitation
)

export default workspace_router

