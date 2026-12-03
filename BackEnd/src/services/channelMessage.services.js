/*
    CAPA DE SERVICIOS (mensajes de canal)
    -------------------------------------
    Aca vive la logica de negocio de los mensajes: validar el contenido,
    decidir quien puede editar/eliminar un mensaje y coordinar el repositorio.
    El controller solo se encarga de HTTP (leer request, armar response).
*/

import channelMessage_repository from "../repositories/channelMessage.repository.js"
import ServerError from "../utils/error.util.js"

const MAX_MESSAGE_LENGTH = 2000

/*
    Roles que pueden editar o eliminar mensajes de otras personas.
    El autor siempre puede hacerlo con sus propios mensajes.
*/
const ROLES_THAT_CAN_MANAGE_ANY_MESSAGE = ['owner', 'admin']

/*
    Valida que el contenido exista y devuelve el texto limpio (sin espacios sobrantes).
*/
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

/*
    Un mensaje solo puede modificarlo su autor o alguien con rol owner/admin.
*/
function assertCanManageMessage(message, user_id, membership_role) {
    const is_author = String(message.fk_id_usuario) === String(user_id)

    if (!is_author && !ROLES_THAT_CAN_MANAGE_ANY_MESSAGE.includes(membership_role)) {
        throw new ServerError(
            'No tienes permisos suficientes para modificar este mensaje',
            403
        )
    }
}

/*
    CREATE MESSAGE (logica del endpoint POST .../channels/:channel_id/messages)
*/
export async function createChannelMessage(contenido, channel_id, user_id) {
    const clean_content = validateContent(contenido)

    return await channelMessage_repository.createMessage(
        clean_content,
        channel_id,
        user_id
    )
}

/*
    GET MESSAGES (logica del endpoint GET .../channels/:channel_id/messages)
*/
export async function getMessagesByChannelId(channel_id) {
    return await channelMessage_repository.getAllByChannelId(channel_id)
}

/*
    GET MESSAGE (logica del endpoint GET .../messages/:message_id)
    El middleware ya valido que exista y que pertenezca al canal.
*/
export async function getChannelMessage(message) {
    return message
}

/*
    UPDATE MESSAGE (logica del endpoint PUT .../messages/:message_id)
    1. valida que quien lo pide sea el autor o tenga rol owner/admin
    2. valida el nuevo contenido
    3. actualiza el mensaje
*/
export async function updateChannelMessage(message, contenido, user_id, membership_role) {
    assertCanManageMessage(message, user_id, membership_role)

    const clean_content = validateContent(contenido)

    return await channelMessage_repository.updateById(message._id, clean_content)
}

/*
    DELETE MESSAGE (logica del endpoint DELETE .../messages/:message_id)
    1. valida que quien lo pide sea el autor o tenga rol owner/admin
    2. elimina el mensaje
*/
export async function deleteChannelMessage(message, user_id, membership_role) {
    assertCanManageMessage(message, user_id, membership_role)

    return await channelMessage_repository.deleteById(message._id)
}
