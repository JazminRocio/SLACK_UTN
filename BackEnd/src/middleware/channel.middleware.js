import channel_repository from '../repositories/channel.repository.js'
import ServerError from '../utils/error.util.js'

async function channelMiddleware(request, response, next) {
    try {
        const { channel_id, workspace_id } = request.params

        // 1. Buscar el canal en la base de datos
        const channel_selected = await channel_repository.getById(channel_id)

        // 2. Validar si el canal existe
        if (!channel_selected) {
            throw new ServerError('El canal no existe', 404)
        }

        // 3. Validar que el canal realmente pertenezca al workspace de la URL
        if (workspace_id && channel_selected.fk_id_espacio_trabajo.toString() !== workspace_id) {
            throw new ServerError('El canal no pertenece a este espacio de trabajo', 403)
        }

        // 4. Guardar el canal en request para que getChannelById (y los demás) lo usen
        request.channel = channel_selected

        // 5. Continuar hacia el controlador o siguiente router
        return next()
    } catch (error) {
        // El formato de la respuesta lo decide el errorHandlerMiddleware
        return next(error)
    }
}

export default channelMiddleware