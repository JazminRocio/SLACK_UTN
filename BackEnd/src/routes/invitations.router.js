import express from 'express'
import authMiddleware from '../middleware/auth.middleware.js'
import {
    acceptInvitation,
    verifyInvitation
} from '../controllers/invitation.controller.js'

/*
    Aceptar una invitacion requiere estar autenticado: el token identifica
    la invitacion, pero el usuario vinculado es el de la sesion.
*/
const invitation_router = express.Router()

/*
    Endpoint publico: permite saber si el invitado ya tiene cuenta para
    redirigirlo al login o al registro sin pedirle credenciales antes.
*/
invitation_router.get(
    '/verify',
    verifyInvitation)

invitation_router.post(
    '/accept',
    authMiddleware,
    acceptInvitation)

export default invitation_router
