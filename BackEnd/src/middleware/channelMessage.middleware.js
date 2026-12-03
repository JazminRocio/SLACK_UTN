import channelMessage_repository from '../repositories/channelMessage.repository.js'
import ServerError from '../utils/error.util.js'

/*
    Valida que el mensaje exista y que realmente pertenezca al canal de la URL.
    Si todo esta bien, lo deja disponible en request.channel_message.
*/
async function channelMessageMiddleware(request, response, next) {
    try {
        const { message_id, channel_id } = request.params

        // 1. Buscar el mensaje en la base de datos
        const message_selected = await channelMessage_repository.getById(message_id)

        // 2. Validar si el mensaje existe
        if (!message_selected) {
            throw new ServerError('El mensaje no existe', 404)
        }

        // 3. Validar que el mensaje pertenezca al canal de la URL
        if (channel_id && String(message_selected.fk_id_canal) !== String(channel_id)) {
            throw new ServerError('El mensaje no pertenece a este canal', 403)
        }

        // 4. Guardar el mensaje en request para que lo usen los controllers
        request.channel_message = message_selected

        // 5. Continuar hacia el controlador
        return next()
    } catch (error) {
        // El formato de la respuesta lo decide el errorHandlerMiddleware
        return next(error)
    }
}

export default channelMessageMiddleware
