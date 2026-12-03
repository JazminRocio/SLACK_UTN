import express from 'express'
import cors from 'cors'

import ENVIROMENT from './config/enviroment.config.js'
import connectMongoDB from './config/mongo.config.js'

import errorHandlerMiddleware from './middleware/error.middleware.js'
import notFoundMiddleware from './middleware/notFound.middleware.js'
import ServerError from './utils/error.util.js'

import auth_router from './routes/auth.router.js'
import user_routher from './routes/users.router.js'
import workspace_router from './routes/workspace.router.js'
import invitation_router from './routes/invitations.router.js'
import direct_messages_router from './routes/directMessages.router.js'

const PORT = ENVIROMENT.PORT

const app = express()

/*
    Conexion inicial. Si falla, no cortamos el proceso: cada request
    reintenta la conexion y, si sigue fallando, responde por el
    errorHandlerMiddleware con un 503.
*/
connectMongoDB().catch(error => {
    console.error('[MongoDB] Error en la conexion inicial:', error)
})

/* Middleware
   Configuramos la API para que el body pueda ser JSON. */
app.use(express.json())

// CORS habilitado para cualquier origen
app.use(cors())

// Aseguramos que haya conexion a MongoDB antes de atender cada request
app.use(async (request, response, next) => {
    try {
        await connectMongoDB()
        return next()
    }
    catch (error) {
        console.error('[MongoDB] No se pudo conectar:', error)
        return next(
            new ServerError('No se pudo conectar a la base de datos', 503)
        )
    }
})

app.get(
    '/api/status',
    (request, response) => {
        return response.status(200).send('<h1>Request recibida </h1>')
    }
)

app.use('/api/users', user_routher)
app.use('/api/auth', auth_router)

app.use('/api/workspaces', workspace_router)

app.use('/api/invitations', invitation_router)
app.use('/api/direct-messages', direct_messages_router)

// Cualquier ruta no registrada se convierte en un error controlado (404)
app.use(notFoundMiddleware)

// Unico punto donde se arma la respuesta de error de toda la API
app.use(errorHandlerMiddleware)

app.listen(
    PORT,
    () => {
        console.log(`El servidor se esta escuchando correctamente en http://localhost:${PORT}`)
    }
)
