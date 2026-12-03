/*
NO TODOS LOS ERRORES SON IGUALES, EN BACKEND VAMOS A TENER 2 GRANDES TIPOS DE ERROR:
    -Incontrolables-->API RESPONDE 500 INTERNAL SERVER ERROR
    -Controlados--> son errores que estan contemplados, API lanzara el ServerError con mensaje y estatus
*/


/*
Un ServerError son errores contemplados del lado del servidor.
Los vamos a diferenciar de los errores comunes porque tienen status.

Cualquier capa (middleware, controller o service) debe lanzar un ServerError
y dejar que el errorHandlerMiddleware arme la respuesta HTTP. Ninguna capa
debe responder errores por su cuenta.
*/
class ServerError extends Error {
    constructor(message, status = 500) {
        super(message)
        this.name = 'ServerError'
        this.status = status
        this.statusCode = status
        Error.captureStackTrace?.(this, ServerError)
    }
}

export default ServerError


/*
trow sirve para lanzar errores en JS
*/
