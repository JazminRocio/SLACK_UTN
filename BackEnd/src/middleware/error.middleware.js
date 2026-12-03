import jwt from 'jsonwebtoken'
import ServerError from '../utils/error.util.js'

/*
    Middleware central de errores.

    REGLA DEL PROYECTO:
    Ningun middleware, controller ni service debe responder errores por su
    cuenta. Todos deben lanzar un ServerError (o llamar a next(error)) y este
    unico middleware se encarga de armar SIEMPRE la misma respuesta:

        { ok: false, status: <numero>, message: <texto> }

    Tambien traduce errores conocidos de librerias (JWT, Mongoose, body-parser)
    a respuestas HTTP coherentes.
*/

function normalizeError(error) {
    // 1. JSON invalido en el body (express.json)
    if (
        error?.type === 'entity.parse.failed' ||
        (error instanceof SyntaxError && error.status === 400 && 'body' in error)
    ) {
        return {
            status: 400,
            message: 'El cuerpo de la peticion no es un JSON valido'
        }
    }

    // 2. Errores de JWT (por si alguna capa no los tradujo antes)
    if (error instanceof jwt.TokenExpiredError) {
        return {
            status: 401,
            message: 'El token de autenticacion expiro'
        }
    }
    if (error instanceof jwt.JsonWebTokenError || error instanceof jwt.NotBeforeError) {
        return {
            status: 401,
            message: 'El token de autenticacion no es valido'
        }
    }

    // 3. Errores controlados: ServerError o cualquier error con status HTTP
    if (error instanceof ServerError || Number.isInteger(error?.status)) {
        return {
            status: error.status,
            message: error.message
        }
    }

    // 4. Errores de validacion de Mongoose
    if (error?.name === 'ValidationError' && error.errors) {
        const details = Object.values(error.errors)
            .map(item => item.message)
            .filter(Boolean)
            .join(', ')

        return {
            status: 400,
            message: details || 'Los datos enviados no son validos'
        }
    }

    // 5. CastError: un id u otro dato no respeta el tipo esperado
    if (error?.name === 'CastError') {
        return {
            status: 400,
            message: `El valor enviado para "${error.path}" no es valido`
        }
    }

    // 6. Indice unico duplicado de MongoDB
    if (error?.code === 11000) {
        return {
            status: 409,
            message: 'Ya existe un registro con esos datos'
        }
    }

    // 7. Cualquier otra cosa es un error inesperado
    return {
        status: 500,
        message: 'Internal server error',
        unexpected: true
    }
}

function errorHandlerMiddleware(error, request, response, next) {
    // Si la respuesta ya empezo a enviarse, no podemos reescribirla
    if (response.headersSent) {
        return next(error)
    }

    const { status, message, unexpected } = normalizeError(error)

    if (unexpected) {
        console.error('[Error inesperado]:', error)
    }

    return response.status(status).json({
        ok: false,
        status,
        message
    })
}

export default errorHandlerMiddleware
