/*
Integracion con la API
*/

const API_URL = import.meta.env.VITE_APP_URL_BACKEND

async function login(email, password) {

    const response_http = await fetch(
        API_URL + '/api/auth/login',
        {
            method: 'POST',
            //le comunicamos al servidor que tipo de datos estamos enviando
            headers: {
                'Content-Type': "application/json"
            },
            body: JSON.stringify({
                email: email,
                password: password
            })
        }
    )

    //leemos el cuerpo de la respuesta como un JSON
    const response_body = await response_http.json()

    if (!response_body.ok) {
        throw new Error(response_body.message || 'Error en la petición')
    }
    else {
        return response_body
    }
}



/*
JSON.stringify sirve para transformar un objeto de JS en un JSON
*/

export async function register(username, email, password) {
    const response_http = await fetch(
        API_URL + '/api/auth/register',
        {
            method: 'POST',
            headers: {
                'Content-Type': "application/json"
            },
            body: JSON.stringify({
                username: username,
                email: email,
                password: password
            })
        }
    )
    const response_body = await response_http.json()

    if (!response_body.ok) {
        throw new Error(response_body.message)
    }
    return response_body
}

/*
Verificacion del email: el token llega por query string desde el mail
y se lo enviamos al backend en la URL
*/
export async function verifyEmail(verification_token) {
    const response_http = await fetch(
        API_URL + '/api/auth/verify-email/' + encodeURIComponent(verification_token)
    )

    const response_body = await response_http.json()

    if (!response_body.ok) {
        const error = new Error(response_body.message || 'No pudimos verificar tu email')
        error.status = response_body.status
        throw error
    }

    return response_body
}

/*
Reenvio del correo de verificacion: el email va en la URL del endpoint
*/
export async function resendVerificationEmail(email) {
    const response_http = await fetch(
        API_URL + '/api/auth/verify-email/' + encodeURIComponent(email) + '/resend'
    )

    const response_body = await response_http.json()

    if (!response_body.ok) {
        throw new Error(response_body.message || 'No pudimos reenviar el correo')
    }

    return response_body
}

/*
Solicitud de restablecimiento de contraseña: el backend responde siempre
de forma ambigua para no revelar si la cuenta existe.
*/
export async function forgotPassword(email) {
    const response_http = await fetch(
        API_URL + '/api/auth/forgot-password',
        {
            method: 'POST',
            headers: {
                'Content-Type': "application/json"
            },
            body: JSON.stringify({
                email: email
            })
        }
    )

    const response_body = await response_http.json()

    if (!response_body.ok) {
        throw new Error(response_body.message || 'No pudimos enviar el correo')
    }

    return response_body
}

/*
Restablecimiento de contraseña: enviamos el token que llego por query string
desde el mail junto con la nueva contraseña.
*/
export async function resetPassword(reset_token, new_password) {
    const response_http = await fetch(
        API_URL + '/api/auth/reset-password',
        {
            method: 'POST',
            headers: {
                'Content-Type': "application/json"
            },
            body: JSON.stringify({
                reset_token: reset_token,
                new_password: new_password
            })
        }
    )

    const response_body = await response_http.json()

    if (!response_body.ok) {
        throw new Error(response_body.message || 'No pudimos restablecer tu contraseña')
    }

    return response_body
}


export default login