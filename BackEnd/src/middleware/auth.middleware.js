import jwt from 'jsonwebtoken'
import ENVIROMENT from '../config/enviroment.config.js'
import ServerError from '../utils/error.util.js'

/*
    Valida el header Authorization y deja el usuario autenticado en request.user.
    No responde errores por su cuenta: lanza/deriva siempre al errorHandlerMiddleware.
*/
function authMiddleware(request, response, next) {
    try {
        const auth_header = request.headers.authorization // 'Bearer token_value'
        if (!auth_header) {
            throw new ServerError('Auth header is required', 400)
        }

        // auth_header.split(' ') = ['Bearer', 'token_value']
        const auth_token = auth_header.split(' ')[1] // token_value
        if (!auth_token) {
            throw new ServerError('Auth header is malformed', 400)
        }

        // Verificamos la firma; si falla, jwt.verify lanza el error
        const { id, name, email } = jwt.verify(auth_token, ENVIROMENT.JWT_SECRET_KEY)

        request.user = {
            id,
            name,
            email
        }

        return next()
    }
    catch (error) {
        if (error instanceof jwt.TokenExpiredError) {
            return next(new ServerError('Auth token has expired', 401))
        }

        if (error instanceof jwt.JsonWebTokenError || error instanceof jwt.NotBeforeError) {
            return next(new ServerError('Auth token is invalid!', 401))
        }

        return next(error)
    }
}

export default authMiddleware
