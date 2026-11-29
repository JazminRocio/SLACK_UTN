import workspace_repository from '../repositories/workspace.repository.js'
import member_repository from '../repositories/member.repository.js'
import ServerError from '../utils/error.util.js'

export async function getAllWorkspacesByUser(request, response) {
    const workspaces_obtenidos = await member_repository.getAllWorkspaceByUserId(
        request.user.id
    )

    return response.status(200).send({
        ok: true,
        status: 200,
        message: 'Obtenidos todos los datos',
        data: {
            workspaces: workspaces_obtenidos
        }
    })
}

export async function createWorkspace(request, response) {
    console.log('[CREATE WORKSPACE]', request.user)
    const { name, description } = request.body

    if (!name || !name.trim()) {
        throw new ServerError('El nombre del espacio de trabajo es obligatorio', 400)
    }

    const workspace_created = await workspace_repository.crearEspacioDeTrabajo(
        name.trim(),
        description
    )
    const owner_membership = await member_repository.create(
        request.user.id,
        workspace_created._id,
        'owner'
    )

    return response.status(201).send({
        ok: true,
        status: 201,
        message: 'Espacio de trabajo creado correctamente',
        data: {
            workspace_created,
            owner_membership
        }
    })
}

export async function getWorkspaceById(request, response) {
    return response.status(200).send({
        ok: true,
        status: 200,
        message: 'Workspace obtenido correctamente',
        data: {
            workspace_selected: request.workspace
        }
    })
}

export async function deleteWorkspaceById(request, response) {
    await workspace_repository.deleteById(request.workspace._id)
    await member_repository.deleteAllMembershipsByWorkspaceId(request.workspace._id)

    return response.status(200).send({
        ok: true,
        status: 200,
        message: 'Workspace eliminado correctamente',
        data: {
            workspace_deleted: request.workspace
        }
    })
}

export async function updateWorkspaceById(request, response) {
    const { workspace_id } = request.params
    const { name, description } = request.body

    const workspace_updated = await workspace_repository.updateById(workspace_id, {
        nombre: name,
        descripcion: description
    })

    return response.status(200).send({
        ok: true,
        status: 200,
        message: 'Workspace actualizado correctamente',
        data: {
            workspace_updated
        }
    })
}