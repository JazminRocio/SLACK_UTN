import invitation_service from '../services/invitation.services.js'

/*
    Los controllers solo se encargan del protocolo HTTP:
    leen la request, llaman al service y arman la response.
    La logica de negocio vive en services/invitation.services.js
*/

export async function createInvitation(request, response) {
    const { email, role, rol } = request.body

    const invitation_created = await invitation_service.createInvitation(
        {
            email: email,
            role: role,
            rol: rol,
            workspace: request.workspace,
            caller_role: request.membership?.rol,
            inviter_id: request.user?.id,
            inviter_name: request.user?.name
        }
    )

    return response.status(201).send(
        {
            ok: true,
            status: 201,
            message: 'Invitación creada y enviada correctamente',
            data: {
                invitation_created
            }
        }
    )
}

export async function verifyInvitation(request, response) {
    const { token } = request.query

    const invitation_data = await invitation_service.verifyInvitation(
        {
            token: token
        }
    )

    return response.status(200).send(
        {
            ok: true,
            status: 200,
            message: 'Invitación verificada correctamente',
            data: invitation_data
        }
    )
}

export async function acceptInvitation(request, response) {
    const { token } = request.body

    const {
        membership,
        workspace,
        invitation
    } = await invitation_service.acceptInvitation(
        {
            token: token,
            user_id: request.user?.id
        }
    )

    return response.status(200).send(
        {
            ok: true,
            status: 200,
            message: 'Invitación aceptada correctamente',
            data: {
                membership,
                workspace,
                invitation
            }
        }
    )
}
