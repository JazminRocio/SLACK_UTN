import { forgotPassword, login, register, resendVerificationEmail, resetPassword, verifyEmail } from "../controllers/auth.controller.js"
import express from 'express'

/*
Validacion del email del usuario
*/
const auth_router = express.Router()

auth_router.post(
    '/register',
    register)

/*
Cuando un usario inicia sesion debemos crear de alguna forma la sesion */
auth_router.post(
    '/login',
    login)

auth_router.get(
    '/verify-email/:email/resend',
    resendVerificationEmail)

auth_router.get(
    '/verify-email/:verify_email_token',
    verifyEmail)

/*
Restablecimiento de contraseña:
- forgot-password recibe el email y envia el link con el token
- reset-password recibe el token y la nueva contraseña
*/
auth_router.post(
    '/forgot-password',
    forgotPassword)

auth_router.post(
    '/reset-password',
    resetPassword)

export default auth_router
