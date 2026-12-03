/*
    Utilidades para preservar a donde volver despues de iniciar sesion.

    Solo aceptamos rutas internas ("/...") para no permitir redirecciones
    a dominios externos desde el parametro ?redirect=.
*/
export function getSafeRedirect(value, fallback = '/') {
    if (typeof value !== 'string') {
        return fallback
    }

    const redirect = value.trim()

    if (
        !redirect.startsWith('/') ||
        redirect.startsWith('//') ||
        redirect.startsWith('/\\')
    ) {
        return fallback
    }

    return redirect
}
