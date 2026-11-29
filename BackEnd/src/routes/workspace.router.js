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

workspace_router.get(
    '/:workspace_id/members',
    authMiddleware,
    workspaceMiddleware(['owner', 'admin']),
    getMembersByWorkspaceId)

workspace_router.use(
    '/:workspace_id/channels',
    channel_router)

workspace_router.post(
    '/:workspace_id/members',
    authMiddleware,
    workspaceMiddleware(['admin', 'owner']),
    createWorkspaceMember
)

export default workspace_router

