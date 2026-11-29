import workspace_repository from '../repositories/workspace.repository.js'
import member_repository from '../repositories/member.repository.js'
import ServerError from '../utils/error.util.js'
import * as workspace_services from "../services/workspace.services.js"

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

export async function getMembersByWorkspaceId(request, response) {
    try {
        const { workspace_id } = request.params

        const members = await member_repository.getAllMembersshipsByWorkspaceId(workspace_id)

        return response.status(200).send({
            ok: true,
            status: 200,
            message: 'Membresías obtenidas correctamente',
            data: {
                members: members.map(m => ({
                    member_id: m._id,
                    member_rol: m.rol,
                    user_id: m.id_usuario._id,
                    username: m.id_usuario.nombre,
                    email: m.id_usuario.email
                }))
            }
        })
    } catch (error) {
        console.error('[GET MEMBERS BY WORKSPACE ERROR]:', error)
        return response.status(500).send({
            ok: false,
            status: 500,
            message: 'Error interno al obtener las membresías',
            error: error.message
        })
    }
}

export async function createWorkspaceMember(request, response) {
    const { email, rol } = request.body
    //El servicio valida el rol permitido segun quien lo crea y que el usuario no sea ya miembro
    const member_created = await workspace_services.createWorkspaceMember(
        email,
        request.workspace._id,
        rol,
        request.membership.rol
    )
    return response.status(201).send({
        ok: true,
        message: "Miembro creado correctamente",
        status: 201,
        data: {
            member_created
        }
    })
}

