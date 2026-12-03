import member_repository from "../repositories/member.repository.js"
import workspace_repository from "../repositories/workspace.repository.js"
import ServerError from "../utils/error.util.js"

/* 
Valida que el espacio de trabajo exista
Validar que quien consulta sea parte de este espacio de trabajo
    revisar que sea miembro de este workspace (que tenga membresia)
Validar el rol de quien consulta
*/

// valid_roles es un array con los roles permitidos para la consulta. Si esta
// vacio, cualquier miembro activo puede pasar.
function workspaceMiddleware(valid_roles) {
    return async function (request, response, next) {
        try {
            const { workspace_id } = request.params

            const workspace_selected = await workspace_repository.getById(workspace_id)

            if (!workspace_selected) {
                throw new ServerError('Workspace no encontrado', 404)
            }

            const membership = await member_repository.getActiveMembershipByUserAndWorkspace(
                request.user.id,
                workspace_id
            )

            if (!membership) {
                throw new ServerError('No eres miembro de este espacio de trabajo', 403)
            }

            if (valid_roles.length > 0 && !valid_roles.includes(membership.rol)) {
                throw new ServerError(
                    'No tiene permisos suficientes para hacer esta operacion',
                    403
                )
            }

            request.workspace = workspace_selected
            request.membership = membership

            return next()
        }
        catch (error) {
            // El formato de la respuesta lo decide el errorHandlerMiddleware
            return next(error)
        }
    }
}

export default workspaceMiddleware
