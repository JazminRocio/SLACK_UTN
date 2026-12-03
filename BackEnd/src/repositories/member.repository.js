/* Un repository es donde manejamos la comunicacion con nuestros datos (Generalmente la DB) */

import Member from "../models/member.model.js"
import Workspace from "../models/workspace.model.js"

class MemberRepository {
    async create(id_usuario, id_espacio_trabajo, rol) {
        return Member.create({
            id_usuario: id_usuario,
            id_espacio_trabajo: id_espacio_trabajo,
            rol: rol,
            activo: true
        })
    }

    async deleteById(member_id) {
        const result = await Member.findByIdAndDelete(member_id)
        console.log(result)
        return result
    }

    async updateRoleByID(member_id, new_role) {
        const result = await Member.findByIdAndUpdate(member_id, { rol: new_role }, { new: true })
        console.log(result)
        return result
    }

    async getAllWorkspaceByUserId(user_id) {
        //Traer todas las membresias de un usuario
        const memberships = await Member
            .find({ id_usuario: user_id })
            .select('rol fecha_creacion id_espacio_trabajo')
            .populate(
                'id_espacio_trabajo',
                'nombre descripcion fecha_creacion'
            )
            .lean()

        const workspace_ids = memberships
            .filter(membership => membership.id_espacio_trabajo)
            .map(membership => membership.id_espacio_trabajo._id)

        //Traer todos los miembros de esos espacios de trabajo
        const workspace_members = await Member
            .find({ id_espacio_trabajo: { $in: workspace_ids } })
            .select('rol fecha_creacion id_usuario id_espacio_trabajo')
            .populate('id_usuario', 'username email')
            .lean()

        const members_by_workspace = workspace_members.reduce(
            (accumulator, membership) => {
                const workspace_key = String(membership.id_espacio_trabajo)

                if (!accumulator[workspace_key]) {
                    accumulator[workspace_key] = []
                }

                accumulator[workspace_key].push({
                    member_id: membership._id,
                    member_rol: membership.rol,
                    user_id: membership.id_usuario?._id ?? null,
                    username: membership.id_usuario?.username ?? 'Usuario',
                    email: membership.id_usuario?.email ?? null
                })

                return accumulator
            },
            {}
        )

        return memberships
            .filter(membership => membership.id_espacio_trabajo)
            .map(
                membership => {
                    return {
                        member_id: membership._id,
                        member_rol: membership.rol,
                        workspace_id: membership.id_espacio_trabajo._id,
                        workspace_nombre: membership.id_espacio_trabajo.nombre,
                        workspace_descripcion: membership.id_espacio_trabajo.descripcion,
                        workspace_fecha_creacion: membership.id_espacio_trabajo.fecha_creacion,
                        members: members_by_workspace[String(membership.id_espacio_trabajo._id)] ?? []
                    }
                }
            )
    }

    async getAllMembersshipsByWorkspaceId(id_espacio_trabajo) {
        //Traer todas las membresias de un espacio de trabajo

        try {
            const result = await Member
                .find({ id_espacio_trabajo: id_espacio_trabajo })
                .populate('id_usuario',
                    'username email'
                )
            console.log(result)
            return result
        } catch (error) {
            console.error('[GET MEMBERSHIPS BY WORKSPACE ID ERROR]:', error)
            throw error
        }
    }

    async getMembershipByUserAndWorkspace(user_id, workspace_id) {
        return await Member.findOne({ id_usuario: user_id, id_espacio_trabajo: workspace_id })
    }

    /*
        Igual que getMembershipByUserAndWorkspace, pero solo devuelve
        membresias activas. Las membresias viejas sin el campo 'activo'
        se consideran activas.
    */
    async getActiveMembershipByUserAndWorkspace(user_id, workspace_id) {
        return await Member.findOne(
            {
                id_usuario: user_id,
                id_espacio_trabajo: workspace_id,
                activo: { $ne: false }
            }
        )
    }

    async getActiveUserIdsByWorkspaceId(workspace_id) {
        const memberships = await Member
            .find({
                id_espacio_trabajo: workspace_id,
                activo: { $ne: false }
            })
            .select('id_usuario')
            .lean()

        return memberships.map((membership) => membership.id_usuario)
    }

    //Reactiva una membresia existente con el rol de la invitacion
    async reactivateMembership(member_id, rol) {
        return await Member.findByIdAndUpdate(
            member_id,
            {
                activo: true,
                rol: rol
            },
            { new: true }
        )
    }

    //Desactiva una membresia (usado como compensacion si falla la aceptacion)
    async deactivateMembership(member_id) {
        return await Member.findByIdAndUpdate(
            member_id,
            { activo: false },
            { new: true }
        )
    }

    //Borrar la membresia asociada al espacio de trabajo
    async deleteAllMembershipsByWorkspaceId(workspace_id) {
        await Member.deleteMany({ id_espacio_trabajo: workspace_id })
    }

    async shareActiveWorkspace(first_user_id, second_user_id) {
        if (String(first_user_id) === String(second_user_id)) {
            return true
        }

        const first_workspaces = await Member.distinct('id_espacio_trabajo', {
            id_usuario: first_user_id,
            activo: { $ne: false }
        })

        if (first_workspaces.length === 0) {
            return false
        }

        const shared = await Member.exists({
            id_usuario: second_user_id,
            id_espacio_trabajo: { $in: first_workspaces },
            activo: { $ne: false }
        })

        return Boolean(shared)
    }
}

const member_repository = new MemberRepository()

export default member_repository
