import Invitation, { INVITATION_STATUS } from "../models/invitation.model.js"

/*
    Un repository es donde manejamos la comunicacion con nuestros datos.
    Toda la persistencia de invitaciones pasa por aca.
*/
class InvitationRepository {
    async create(email, workspace_id, inviter_id, rol, token, expiration_date) {
        return await Invitation.create(
            {
                email: email,
                id_espacio_trabajo: workspace_id,
                id_invitador: inviter_id,
                rol: rol,
                token: token,
                fecha_expiracion: expiration_date
            }
        )
    }

    async getByToken(token) {
        return await Invitation.findOne({ token: token })
    }

    async getPendingByWorkspaceAndEmail(workspace_id, email) {
        return await Invitation.findOne(
            {
                id_espacio_trabajo: workspace_id,
                email: email,
                estado: INVITATION_STATUS.PENDING
            }
        )
    }

    async updateById(invitation_id, update_data) {
        return await Invitation.findByIdAndUpdate(
            invitation_id,
            update_data,
            { new: true }
        )
    }

    async deleteById(invitation_id) {
        return await Invitation.findByIdAndDelete(invitation_id)
    }
}

const invitation_repository = new InvitationRepository()

export default invitation_repository
