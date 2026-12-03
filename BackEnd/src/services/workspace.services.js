/*
La capa de servicios concentra la LOGICA DE NEGOCIO de cada endpoint:
aqui decidimos que se puede hacer y que no (validaciones, reglas de membresia, etc).

El controller solo se encarga de HTTP (leer request, responder response)
y delega toda esta logica acá.
*/

import workspace_repository from "../repositories/workspace.repository.js"
import member_repository from "../repositories/member.repository.js"
import channel_repository from "../repositories/channel.repository.js"
import user_repository from "../repositories/user.repository.js"
import ServerError from "../utils/error.util.js"

/*
Canales que se crean por defecto junto con cada espacio de trabajo.
*/
const DEFAULT_CHANNELS = [
    { nombre: 'general', descripcion: 'Conversaciones en Social' },
    { nombre: 'redes-sociales', descripcion: 'Te damos la bienvenida a tu nuevo canal!' }
]

/*
    Capacidades derivadas del rol. El frontend puede usarlas para presentar
    la interfaz, pero la autorizacion real sigue en los middlewares/services.
*/
const WORKSPACE_PERMISSIONS_BY_ROLE = {
    owner: {
        can_create_channels: true,
        can_delete_channels: true,
        can_manage_members: true,
        can_manage_any_message: true,
        assignable_roles: ['admin', 'user']
    },
    admin: {
        can_create_channels: true,
        can_delete_channels: false,
        can_manage_members: true,
        can_manage_any_message: true,
        assignable_roles: ['user']
    },
    user: {
        can_create_channels: false,
        can_delete_channels: false,
        can_manage_members: false,
        can_manage_any_message: false,
        assignable_roles: []
    }
}

export function getWorkspacePermissions(role) {
    const permissions = WORKSPACE_PERMISSIONS_BY_ROLE[role] ?? WORKSPACE_PERMISSIONS_BY_ROLE.user

    return {
        ...permissions,
        assignable_roles: [...permissions.assignable_roles]
    }
}

/*
GET ALL WORKSPACES (lógica del endpoint GET /api/workspace)
1. busca todas las membresias del usuario (sus espacios de trabajo y su rol en cada uno)
2. para cada espacio de trabajo busca su lista de miembros (nombre y rol)
*/
export async function getAllWorkspacesByUserId(user_id) {
    const workspaces_obtenidos = await member_repository.getAllWorkspaceByUserId(user_id)

    //Buscamos los miembros de cada workspace en paralelo
    const workspaces_con_miembros = await Promise.all(
        workspaces_obtenidos.map(async workspace => {
            const members = await member_repository.getAllMembershipsByWorkspaceId(workspace.workspace_id)
            return {
                ...workspace,
                members: members
            }
        })
    )

    return workspaces_con_miembros
}

/*
CREATE WORKSPACE (lógica del endpoint POST /api/workspace)
1. valida los datos
2. crea el workspace
3. crea la membresia 'owner' para el usuario que lo creo
4. crea los canales por defecto ('general' y 'redes-sociales')
Si algo falla despues de crear el workspace, se deshace todo para no dejar datos huerfanos.
*/
export async function createWorkspaceWithOwner(name, description, user_id) {
    if (!name || !name.trim()) {
        throw new ServerError(
            "El nombre del espacio de trabajo es obligatorio.",
            400
        );
    }

    const workspace_created = await workspace_repository.crearEspacioDeTrabajo(
        name.trim(),
        description?.trim() || ''
    );

    //allSettled (y no all) para esperar a TODAS las operaciones antes de limpiar
    const results = await Promise.allSettled([
        member_repository.create(
            user_id,
            workspace_created._id,
            'owner'
        ),
        ...DEFAULT_CHANNELS.map(channel =>
            channel_repository.createChannel(
                channel.nombre,
                channel.descripcion,
                workspace_created._id
            )
        )
    ]);

    const failed = results.find(result => result.status === 'rejected')
    if (failed) {
        //Compensacion: borramos membresias, canales y el workspace ya creado
        await Promise.allSettled([
            member_repository.deleteAllMembershipsByWorkspaceId(workspace_created._id),
            channel_repository.deleteAllChannelsByWorkspaceId(workspace_created._id),
            workspace_repository.deleteById(workspace_created._id)
        ])
        throw failed.reason
    }

    const [owner_membership, ...channels_created] = results.map(result => result.value)

    return {
        workspace_created,
        owner_membership,
        channels_created
    };
}
/*
CREATE MEMBER (lógica del endpoint POST /api/workspaces/:workspace_id/members)
1. valida los datos
2. valida que quien crea la membresia pueda asignar ese rol (sino 403)
3. valida que exista un usuario con ese email
4. valida que el usuario no sea ya miembro del workspace
5. crea la membresia
*/
export async function createWorkspaceMember(email, workspace_id, rol, caller_role) {
    if (!email || !rol) {
        throw new ServerError("email y rol son campos requeridos", 400)
    }

    //owner puede asignar 'admin' o 'user'; admin solo 'user'. Cualquier otro rol se rechaza
    const assignable_roles = getWorkspacePermissions(caller_role).assignable_roles
    if (!assignable_roles.includes(rol)) {
        throw new ServerError(
            `No tienes permisos suficientes para crear un miembro con rol '${rol}'`,
            403
        )
    }

    const user_found = await user_repository.getUserByEmail(email)
    if (!user_found) {
        throw new ServerError("El usuario no existe", 404)
    }

    //Si ya tiene membresia en este workspace no se vuelve a agregar
    const existing_membership = await member_repository.getMembershipByUserAndWorkspace(user_found._id, workspace_id)
    if (existing_membership) {
        throw new ServerError("El usuario ya es miembro de este espacio de trabajo", 409)
    }

    return await member_repository.create(user_found._id, workspace_id, rol)
}

/*
GET MEMBERS (lógica del endpoint GET /api/workspaces/:workspace_id/members)
trae la lista de miembros (membresias) asociadas a un espacio de trabajo
*/
export async function getMembersByWorkspaceId(workspace_id) {
    return await member_repository.getAllMembershipsByWorkspaceId(workspace_id)
}

/*
DELETE WORKSPACE (lógica del endpoint DELETE /api/workspace/:workspace_id)
1. elimina el workspace
2. elimina todas las membresias asociadas a ese workspace
*/
export async function deleteWorkspaceWithMemberships(workspace_id) {
    await workspace_repository.deleteById(workspace_id)
    await member_repository.deleteAllMembershipsByWorkspaceId(workspace_id)
}

/*
UPDATE WORKSPACE (lógica del endpoint PUT /api/workspace/:workspace_id)
1. valida los datos
2. actualiza nombre/descripcion del workspace
*/
export async function updateWorkspace(workspace_id, name, description) {
    if (!name || !description) {
        throw new ServerError("name y description son campos requeridos", 400)
    }

    return await workspace_repository.updateById(
        workspace_id,
        { nombre: name, description }
    )
}
