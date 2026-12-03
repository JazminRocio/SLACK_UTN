import * as channel_services from '../services/channel.services.js'

async function createChannel(request, response) {
    const { workspace_id } = request.params
    const { name, description } = request.body

    const channel_created = await channel_services.createChannel(
        name,
        description,
        workspace_id
    )

    return response.status(201).send({
        ok: true,
        status: 201,
        message: 'Canal creado correctamente',
        data: {
            channel_created
        }
    })
}

async function getChannelById(request, response) {
    // channelMiddleware ya busco el canal y lo dejo en request.channel
    return response.status(200).send({
        ok: true,
        status: 200,
        message: 'Canal obtenido correctamente',
        data: {
            channel_selected: request.channel
        }
    })
}

async function updateChannelById(request, response) {
    const { name, description } = request.body

    const channel_updated = await channel_services.updateChannel(
        request.channel,
        name,
        description
    )

    return response.status(200).send({
        ok: true,
        status: 200,
        message: 'Canal actualizado correctamente',
        data: {
            channel_updated
        }
    })
}

async function deleteChannelById(request, response) {
    const channel_deleted = await channel_services.deleteChannel(request.channel._id)

    return response.status(200).send({
        ok: true,
        status: 200,
        message: 'Canal eliminado correctamente',
        data: {
            channel_deleted
        }
    })
}

async function getAllChannelsByWorkspaceId(request, response) {
    const { workspace_id } = request.params

    const channels = await channel_services.getChannelsByWorkspaceId(workspace_id)

    return response.status(200).send({
        ok: true,
        status: 200,
        message: 'Canales obtenidos correctamente',
        data: {
            channels
        }
    })
}

const channelController = {
    createChannel,
    getChannelById,
    updateChannelById,
    deleteChannelById,
    getAllChannelsByWorkspaceId
}

export default channelController
