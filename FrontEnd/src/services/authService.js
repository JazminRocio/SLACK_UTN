/*
Integracion con la API
*/

import { request } from '../config/api.js'

async function login(email, password) {
    return request('/api/auth/login', {
        method: 'POST',
        body: { email, password }
    })
}



/*
JSON.stringify sirve para transformar un objeto de JS en un JSON
*/

export async function register(username, email, password, invite_token) {
    const request_body = {
        username: username,
        email: email,
        password: password
    }

    /*
        Si el registro viene desde una invitacion, el backend arrastra el
        token hasta el link de verificacion para retomarlo en el login.
    */
    if (invite_token) {
        request_body.invite_token = invite_token
    }

    return request('/api/auth/register', {
        method: 'POST',
        body: request_body
    })
}

/*
Verificacion del email: el token llega por query string desde el mail
y se lo enviamos al backend en la URL
*/
export async function verifyEmail(verification_token) {
    return request(
        '/api/auth/verify-email/' + encodeURIComponent(verification_token),
        { fallback_message: 'No pudimos verificar tu email' }
    )
}

/*
Reenvio del correo de verificacion: el email va en la URL del endpoint
*/
export async function resendVerificationEmail(email) {
    return request(
        '/api/auth/verify-email/' + encodeURIComponent(email) + '/resend',
        { fallback_message: 'No pudimos reenviar el correo' }
    )
}

/*
Solicitud de restablecimiento de contraseña: el backend responde siempre
de forma ambigua para no revelar si la cuenta existe.
*/
export async function forgotPassword(email) {
    return request('/api/auth/forgot-password', {
        method: 'POST',
        body: { email },
        fallback_message: 'No pudimos enviar el correo'
    })
}

/*
Restablecimiento de contraseña: enviamos el token que llego por query string
desde el mail junto con la nueva contraseña.
*/
export async function resetPassword(reset_token, new_password) {
    return request('/api/auth/reset-password', {
        method: 'POST',
        body: { reset_token, new_password },
        fallback_message: 'No pudimos restablecer tu contraseña'
    })
}


export default login
