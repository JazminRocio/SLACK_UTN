/*
    CAPA DE SERVICIOS (canales)
    ---------------------------
    Aca vive la logica de negocio de los canales: validar los datos,
    evitar nombres repetidos dentro del mismo espacio de trabajo y
    limpiar los mensajes cuando se elimina un canal.
    El controller solo se encarga de HTTP (leer request, armar response).
*/

import channel_repository from "../repositories/channel.repository.js"
import channelMessage_repository from "../repositories/channelMessage.repository.js"
import ServerError from "../utils/error.util.js"

const MAX_NAME_LENGTH = 100
const MAX_DESCRIPTION_LENGTH = 1000

/*
    Valida el nombre del canal y devuelve el texto limpio.
*/
function validateName(name) {
    if (!name || typeof name !== 'string' || !name.trim()) {
        throw new ServerError('El nombre del canal es obligatorio', 400)
    }

    const clean_name = name.trim()

    if (clean_name.length > MAX_NAME_LENGTH) {
        throw new ServerError(
            `El nombre del canal no puede superar los ${MAX_NAME_LENGTH} caracteres`,
            400
        )
    }

    return clean_name
}

/*
    Valida la descripcion (opcional) y devuelve el texto limpio.
*/
function validateDescription(description) {
    if (description === undefined || description === null) {
        return ''
    }

    if (typeof description !== 'string') {
        throw new ServerError('La descripción del canal es inválida', 400)
    }

    const clean_description = description.trim()

    if (clean_description.length > MAX_DESCRIPTION_LENGTH) {
        throw new ServerError(
            `La descripción no puede superar los ${MAX_DESCRIPTION_LENGTH} caracteres`,
            400
        )
    }

    return clean_description
}

/*
    CREATE CHANNEL (logica del endpoint POST .../channels)
    1. valida los datos
    2. evita canales repetidos dentro del mismo espacio de trabajo
    3. crea el canal
*/
export async function createChannel(name, description, workspace_id) {
    if (!workspace_id) {
        throw new ServerError('El espacio de trabajo es obligatorio', 400)
    }

    const clean_name = validateName(name)
    const clean_description = validateDescription(description)

    const channel_already_exists = await channel_repository.getByNameAndWorkspaceId(
        clean_name,
        workspace_id
    )
    if (channel_already_exists) {
        throw new ServerError(
            'Ya existe un canal con ese nombre en este espacio de trabajo',
            409
        )
    }

    return await channel_repository.createChannel(
        clean_name,
        clean_description,
        workspace_id
    )
}

/*
    GET CHANNELS (logica del endpoint GET .../channels)
*/
export async function getChannelsByWorkspaceId(workspace_id) {
    return await channel_repository.getAllChannelsByWorkspaceId(workspace_id)
}

/*
    GET CHANNEL (logica del endpoint GET .../channels/:channel_id)
    El channelMiddleware ya valido que exista y que pertenezca al workspace.
*/
export async function getChannel(channel) {
    return channel
}

/*
    UPDATE CHANNEL (logica del endpoint PUT .../channels/:channel_id)
    1. valida los datos
    2. si cambia el nombre, evita que se repita con otro canal del workspace
    3. actualiza el canal
*/
export async function updateChannel(channel, name, description) {
    const clean_name = validateName(name)
    const clean_description = validateDescription(description)

    const channel_with_same_name = await channel_repository.getByNameAndWorkspaceId(
        clean_name,
        channel.fk_id_espacio_trabajo
    )
    if (channel_with_same_name && String(channel_with_same_name._id) !== String(channel._id)) {
        throw new ServerError(
            'Ya existe un canal con ese nombre en este espacio de trabajo',
            409
        )
    }

    return await channel_repository.updateById(
        channel._id,
        clean_name,
        clean_description
    )
}

/*
    DELETE CHANNEL (logica del endpoint DELETE .../channels/:channel_id)
    1. elimina el canal
    2. elimina todos los mensajes que le pertenecian
*/
export async function deleteChannel(channel_id) {
    const channel_deleted = await channel_repository.deleteById(channel_id)

    await channelMessage_repository.deleteAllMessagesByChannelId(channel_id)

    return channel_deleted
}
