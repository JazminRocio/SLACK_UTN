import { request } from '../config/api.js'

async function getAllWorkspaces() {
    return request('/api/workspaces', {
        authenticated: true
    })
}

export async function createWorkspace(name, description) {
    return request('/api/workspaces', {
        method: 'POST',
        authenticated: true,
        body: { name, description },
        fallback_message: 'No pudimos crear el espacio de trabajo'
    })
}

export async function getWorkspaceById(workspace_id) {
    return request(`/api/workspaces/${workspace_id}`, {
        authenticated: true
    })
}

export async function updateWorkspace(workspace_id, name, description) {
    return request(`/api/workspaces/${workspace_id}`, {
        method: 'PUT',
        authenticated: true,
        body: { name, description },
        fallback_message: 'No pudimos actualizar el espacio de trabajo'
    })
}

export async function deleteWorkspace(workspace_id) {
    return request(`/api/workspaces/${workspace_id}`, {
        method: 'DELETE',
        authenticated: true,
        fallback_message: 'No pudimos eliminar el espacio de trabajo'
    })
}

/*
    Plan B para cuando el backend todavia no permite a los miembros
    consultar /workspaces/:id/members (403). La respuesta de
    /api/workspaces ya trae los miembros de cada espacio, asi que
    armamos la misma estructura con esos datos.
*/
async function getMembersFromWorkspaceList(workspace_id) {
    const workspaces_response = await getAllWorkspaces()
    const workspaces = workspaces_response?.data?.workspaces ?? []
    const workspace = workspaces.find(
        (item) => String(item.workspace_id) === String(workspace_id)
    )

    if (!workspace) {
        throw new Error('No pudimos obtener los miembros del espacio de trabajo')
    }

    return {
        ok: true,
        status: 200,
        message: 'Membresías obtenidas correctamente',
        data: {
            members: workspace.members ?? []
        }
    }
}

export async function getWorkspaceMembers(workspace_id) {
    try {
        return await request(`/api/workspaces/${workspace_id}/members`, {
            authenticated: true
        })
    }
    catch (error) {
        /*
            Un miembro comun recibe 403 en /members. En ese caso
            mostramos igual el listado usando /api/workspaces.
        */
        if (error.status === 403) {
            return getMembersFromWorkspaceList(workspace_id)
        }

        throw error
    }
}

export default getAllWorkspaces
