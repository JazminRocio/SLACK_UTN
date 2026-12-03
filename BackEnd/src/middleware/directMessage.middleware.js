import mongoose from 'mongoose'
import directMessage_repository from '../repositories/directMessage.repository.js'
import member_repository from '../repositories/member.repository.js'
import user_repository from '../repositories/user.repository.js'
import ServerError from '../utils/error.util.js'

export async function directMessageTargetMiddleware(request, response, next) {
    try {
        const { user_id } = request.params

        if (!mongoose.Types.ObjectId.isValid(user_id)) {
            throw new ServerError('El usuario receptor no es valido', 400)
        }

        const user_selected = await user_repository.getUserById(user_id)

        if (!user_selected || user_selected.activo === false) {
            throw new ServerError('El usuario receptor no existe', 404)
        }

        const share_workspace = await member_repository.shareActiveWorkspace(
            request.user.id,
            user_id
        )

        if (!share_workspace) {
            throw new ServerError(
                'Solo podés intercambiar mensajes directos con miembros de tus espacios de trabajo',
                403
            )
        }

        request.direct_message_user = user_selected
        return next()
    }
    catch (error) {
        return next(error)
    }
}
export async function directMessageMiddleware(request, response, next) {
    try {
        const { message_id, user_id } = request.params

        if (!mongoose.Types.ObjectId.isValid(message_id)) {
            throw new ServerError('El mensaje no es valido', 400)
        }

        const message_selected = await directMessage_repository.getById(message_id)

        if (!message_selected) {
            throw new ServerError('El mensaje no existe', 404)
        }

        const is_participant = [
            message_selected.fk_id_usuario_emisor,
            message_selected.fk_id_usuario_receptor
        ].some((participant_id) => String(participant_id) === String(request.user.id))

        const belongs_to_target = [
            message_selected.fk_id_usuario_emisor,
            message_selected.fk_id_usuario_receptor
        ].some((participant_id) => String(participant_id) === String(user_id))

        if (!is_participant || !belongs_to_target) {
            throw new ServerError('El mensaje no pertenece a esta conversacion', 403)
        }

        request.direct_message = message_selected
        return next()
    }
    catch (error) {
        return next(error)
    }
}
