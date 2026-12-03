import * as auth_service from "../services/auth.services.js"

/*
    Los controllers solo se encargan del protocolo HTTP:
    leen la request, llaman al service y arman la response.
    La logica de negocio vive en services/auth.services.js
*/

export async function register(request, response) {
    const { username, email, password, invite_token } = request.body

    await auth_service.register({ username, email, password, invite_token })

    return response.status(201).send(
        {
            ok: true,
            status: 201,
            message: "User registered succesfully"
        }
    )
}

export async function login(request, response) {
    const { email, password } = request.body

    const auth_token = await auth_service.login({ email, password })

    return response.status(200).send(
        {
            ok: true,
            status: 200,
            message: "You have logged in successfully",
            data: {
                auth_token
            }
        }
    )
}

export async function verifyEmail(request, response) {
    const { verify_email_token } = request.params

    const message = await auth_service.verifyEmail(verify_email_token)

    return response.status(200).send(
        {
            ok: true,
            status: 200,
            message
        }
    )
}

export async function resendVerificationEmail(request, response) {
    const { email } = request.params

    const message = await auth_service.resendVerificationEmail(email)

    return response.status(200).send(
        {
            ok: true,
            status: 200,
            message
        }
    )
}

export async function forgotPassword(request, response) {
    const { email } = request.body

    const message = await auth_service.forgotPassword(email)

    return response.status(200).send(
        {
            ok: true,
            status: 200,
            message
        }
    )
}

export async function resetPassword(request, response) {
    const { reset_token, new_password } = request.body

    const message = await auth_service.resetPassword({ reset_token, new_password })

    return response.status(200).send(
        {
            ok: true,
            status: 200,
            message
        }
    )
}
