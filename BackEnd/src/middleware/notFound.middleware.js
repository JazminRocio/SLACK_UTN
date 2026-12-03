import ServerError from '../utils/error.util.js'

/*
    Cualquier ruta no registrada cae aca y se convierte en un error controlado
    (404). Asi la respuesta de "ruta no encontrada" tambien la arma el
    errorHandlerMiddleware y mantiene el mismo formato que el resto de la API.
*/
function notFoundMiddleware(request, response, next) {
    return next(
        new ServerError(
            `Ruta no encontrada: ${request.method} ${request.originalUrl}`,
            404
        )
    )
}

export default notFoundMiddleware
