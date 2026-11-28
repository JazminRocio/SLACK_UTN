/*
    CAPA DE SERVICIOS (auth)
    ------------------------
    Aca vive la logica de negocio de la autenticacion, independiente del
    protocolo HTTP. Cada funcion representa la operacion de un endpoint:
    valida los datos, consulta los repositorios, encripta/compara passwords,
    firma tokens, envia mails y lanza ServerError cuando algo no corresponde.

    Los controllers solo se encargan de leer la request y armar la response,
    mientras que esta capa no conoce req/res. Eso permite reutilizar la misma
    logica desde otro transporte (por ejemplo, un job o un test) y mantiene
    las rutas y los controllers delgados.
*/

import ENVIROMENT from "../config/enviroment.config.js"
import mailer_transporter from "../config/mailer.config.js"
import user_repository from "../repositories/user.repository.js"
import { compareHash, generateHash } from "../utils/bcrypt.util.js"
import ServerError from "../utils/error.util.js"
import { buildVerifyEmailTemplate } from "../utils/email-templates/verifyEmail.template.js"
import jwt from 'jsonwebtoken'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/*
    Genera un token nuevo y envia el correo de verificacion.
    Se usa tanto en el registro como en el reenvio del correo.
*/
async function sendVerificationEmail(email) {
    const verify_email_token = jwt.sign(
        {
            email: email
        },
        ENVIROMENT.JWT_SECRET_KEY,
        {
            expiresIn: '7d' //expira en 7 dias
        }
    )

    //El link apunta al frontend y le pasamos el token por query string
    const frontend_url = ENVIROMENT.URL_FRONTEND.replace(/\/+$/, '')
    const verify_email_url = `${frontend_url}/verify-email?verification_token=${encodeURIComponent(verify_email_token)}`

    await mailer_transporter.sendMail(
        {
            to: email,
            from: ENVIROMENT.GMAIL_USER,
            subject: 'Verificá tu cuenta',
            text: `Verificá tu correo abriendo este enlace: ${verify_email_url}`,
            html: buildVerifyEmailTemplate({ verify_url: verify_email_url })
        }
    )
}

/*
    Registro de usuario: valida los datos, encripta la password,
    crea el usuario y envia el correo de verificacion.
*/
export async function register({ username, email, password }) {
    if (!username || !email || !password) {
        throw new ServerError(
            "Email, password and username is required",
            400
        )
    }

    if (!EMAIL_REGEX.test(email)) {
        throw new ServerError(
            "Email is incorrect",
            400
        )
    }

    //Validar si email ya esta registrada
    const user_already_exist = await user_repository.getUserByEmail(email)
    if (user_already_exist) {
        throw new ServerError(
            'Email is already used',
            400
        )
    }

    /*Encriptamos la password para que en DB se guarde un dato irreversible
    viendo el dato irreversible es improbable que sepa el dato orginal */
    const password_hash = await generateHash(password)

    await user_repository.crearUsuario(username, email, password_hash)

    await sendVerificationEmail(email)
}

/*
    Login: valida credenciales, verifica que el email este confirmado
    y devuelve el token de acceso firmado.
*/
export async function login({ email, password }) {
    if (
        !email || !password || typeof email !== "string" || typeof password !== "string"
    ) {
        throw new ServerError(
            "Email and password are required",
            400
        )
    }

    if (!EMAIL_REGEX.test(email)) {
        throw new ServerError(
            "Email is incorrect",
            400
        )
    }

    const user = await user_repository.getUserByEmail(email)
    if (!user) {
        throw new ServerError(
            "Invalid email or password", // Mensaje genérico por seguridad
            401
        )
    }

    // Compara el hash guardado en DB contra la contraseña que nos envió por body el cliente
    const isPasswordValid = await compareHash(password, user.password)
    if (!isPasswordValid) {
        throw new ServerError(
            "Invalid email or password",
            401
        )
    }

    if (!user.email_verficado) {
        throw new ServerError(
            'Email no verificado', 403
        )
    }

    /* CREAR UN TOKEN FIRMADO DE SESION */
    const auth_token = jwt.sign(
        {
            //Aca va la informacion que queres guardar en la credencial
            id: user._id,
            name: user.username,
            email: user.email
        },
        ENVIROMENT.JWT_SECRET_KEY //Firmamos con esto
    )

    return auth_token
}

/*
    Verificacion del email a partir del token que llega desde el link del correo.
*/
export async function verifyEmail(verify_email_token) {
    //Verificar el token (si expiro o es invalido, jwt.verify lanza un error)
    let payload
    try {
        payload = jwt.verify(
            verify_email_token,
            ENVIROMENT.JWT_SECRET_KEY
        )
    }
    catch (error) {
        throw new ServerError('El enlace de verificación es inválido o expiró', 400)
    }

    const email = payload && payload.email
    if (!email) {
        throw new ServerError('El enlace de verificación es inválido o expiró', 400)
    }

    const user_found = await user_repository.getUserByEmail(email)

    //Si no existe el usuario, error
    if (!user_found) {
        throw new ServerError('Usuario no encontrado', 404)
    }

    if (!user_found.activo) {
        throw new ServerError('Usuario desactivado de la plataforma, contactate con soporte si consideras que este es un error', 403)
    }

    //Si ya estas verificado deja de intentar de verificar
    if (user_found.email_verficado) {
        throw new ServerError('Ya estas verificado', 400)
    }

    //Actualizamos el usuario para verificarlo
    await user_repository.updateById(
        user_found._id,
        {
            email_verficado: true
        }
    )

    return 'usuario verificado exitosamente'
}

/*
    Reenvio del correo de verificacion.
    La respuesta es ambigua a proposito: no revelamos si la cuenta existe,
    si ya esta verificada o si esta desactivada.
*/
export async function resendVerificationEmail(email) {
    if (!EMAIL_REGEX.test(email)) {
        throw new ServerError('Email is incorrect', 400)
    }

    const user_found = await user_repository.getUserByEmail(email)

    //Solo enviamos el correo cuando corresponde
    if (user_found && user_found.activo && !user_found.email_verficado) {
        await sendVerificationEmail(email)
    }

    return 'Se enviará un mail con los pasos para verificar en caso de que esta cuenta sea real'
}
