
import connectMongoDB from "./config/mongo.config.js";
connectMongoDB()
//testConnection()
import express, { request, response } from 'express'

import errorHandlerMiddleware from "./middleware/error.middleware.js";
import auth_router from "./routes/auth.router.js";
import user_routher from "./routes/users.router.js";
import workspace_router from "./routes/workspace.router.js";
import ENVIROMENT from "./config/enviroment.config.js";
import cors from 'cors'

const PORT = ENVIROMENT.PORT

const app = express()
/*Middleware
configuramos nuestra API para que el body pueda ser tipo de dato JSON
    -Cada vez que llegue una consulta el middleware revisara si el request.header['Content-Type'] es 
    'aplication/json y transformara el JSON recibido y lo guardara en el request.body*/
app.use(express.json())

// Deshabilita la cors policy  = cualquiera puede consultar
app.use(cors())

app.use(async (req, res, next) => {
    try {
        await connectMongoDB();
        next();
    } catch (error) {
        console.error("Error conectado a MongoDB:", error);

        res.status(503).json({
            message: "No se pudo conectar a la base de datos "
        })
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

app.use('/api/workspace', workspace_router)

// Alias en plural para el endpoint POST /api/workspaces
app.use('/api/workspaces', workspace_router)


app.use(
    errorHandlerMiddleware
)

app.listen(
    PORT,
    () => {
        console.log(`El servidor se esta escuchando correctamente en http:/localhost:${PORT}`)
    }
)

