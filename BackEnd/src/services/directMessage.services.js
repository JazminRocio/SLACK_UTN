import mongoose from 'mongoose'
import directMessage_repository from '../repositories/directMessage.repository.js'
import member_repository from '../repositories/member.repository.js'
import user_repository from '../repositories/user.repository.js'
import ServerError from '../utils/error.util.js'

const MAX_MESSAGE_LENGTH = 2000

function validateObjectId(value, field_name) {
    if (!mongoose.Types.ObjectId.isValid(value)) {
        throw new ServerError(`${field_name} no es valido`, 400)
    }
}

function validateContent(contenido) {
    if (!contenido || typeof contenido !== 'string' || !contenido.trim()) {
        throw new ServerError('El contenido del mensaje es obligatorio', 400)
    }

    const clean_content = contenido.trim()

    if (clean_content.length > MAX_MESSAGE_LENGTH) {
        throw new ServerError(
            `El mensaje no puede superar los ${MAX_MESSAGE_LENGTH} caracteres`,
            400
        )
    }

    return clean_content
}

async function assertUsersCanMessage(sender_id, receiver_id) {
    validateObjectId(sender_id, 'El usuario emisor')
    validateObjectId(receiver_id, 'El usuario receptor')

    const receiver = await user_repository.getUserById(receiver_id)

    if (!receiver || receiver.activo === false) {
        throw new ServerError('El usuario receptor no existe', 404)
    }
}

export async function createDirectMessage(contenido, sender_id, receiver_id) {
    const clean_content = validateContent(contenido)

    await assertUsersCanMessage(sender_id, receiver_id)

    return await directMessage_repository.createMessage(
        clean_content,
        sender_id,
        receiver_id
    )
}

export async function getDirectMessages(first_user_id, second_user_id) {
    await assertUsersCanMessage(first_user_id, second_user_id)

    return await directMessage_repository.getAllByUsers(
        first_user_id,
        second_user_id
    )
}

export async function getDirectConversationUsers(user_id, workspace_id) {
    validateObjectId(user_id, 'El usuario autenticado')
    validateObjectId(workspace_id, 'El espacio de trabajo')

    const messages = await directMessage_repository.getAllByUser(user_id)
    const workspace_user_ids = await member_repository.getActiveUserIdsByWorkspaceId(workspace_id)
    const workspace_user_id_set = new Set(
        workspace_user_ids.map((workspace_user_id) => String(workspace_user_id))
    )
    const conversations_by_user = new Map()

    for (const message of messages) {
        const sender = message.fk_id_usuario_emisor
        const receiver = message.fk_id_usuario_receptor
        const participant = String(sender?._id) === String(user_id) ? receiver : sender

        if (!participant || participant.activo === false) {
            continue
        }

        const participant_id = String(participant._id)

        if (!workspace_user_id_set.has(participant_id)) {
            continue
        }

        if (!conversations_by_user.has(participant_id)) {
            conversations_by_user.set(
                participant_id,
                {
                    user_id: participant._id,
                    username: participant.username,
                    email: participant.email,
                    last_message_at: message.fecha_creacion
                }
            )
        }
    }

    return [...conversations_by_user.values()]
}

export async function updateDirectMessage(message, contenido, user_id) {
    if (String(message.fk_id_usuario_emisor) !== String(user_id)) {
        throw new ServerError(
            'Solo el autor puede modificar este mensaje',
            403
        )
    }

    const clean_content = validateContent(contenido)

    return await directMessage_repository.updateById(message._id, clean_content)
}

export async function deleteDirectMessage(message, user_id) {
    if (String(message.fk_id_usuario_emisor) !== String(user_id)) {
        throw new ServerError(
            'Solo el autor puede eliminar este mensaje',
            403
        )
    }

    return await directMessage_repository.deleteById(message._id)
}

export async function deleteDirectConversation(first_user_id, second_user_id) {
    await assertUsersCanMessage(first_user_id, second_user_id)

    return await directMessage_repository.deleteConversation(
        first_user_id,
        second_user_id
    )
}
