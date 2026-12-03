/*
    Configuracion y cliente HTTP de la API.

    API_URL sale de la variable de entorno VITE_APP_URL_BACKEND, por lo que
    el valor real se define en el archivo .env (local) o en el panel del
    proveedor de deploy (Vercel).
*/

export const API_URL = import.meta.env.VITE_APP_URL_BACKEND

export async function request(path, {
    method = 'GET',
    body,
    authenticated = false,
    headers = {},
    fallback_message = 'Error en la petición'
} = {}) {
    const request_headers = { ...headers }

    if (authenticated) {
        const auth_token = localStorage.getItem('auth_token')
        request_headers.Authorization = `Bearer ${auth_token}`
    }

    if (body !== undefined && !request_headers['Content-Type']) {
        request_headers['Content-Type'] = 'application/json'
    }

    const response_http = await fetch(
        API_URL + path,
        {
            method,
            headers: request_headers,
            body: body === undefined ? undefined : JSON.stringify(body)
        }
    )

    let response_body = null

    try {
        response_body = await response_http.json()
    }
    catch {
        response_body = null
    }

    if (!response_http.ok || !response_body?.ok) {
        const error = new Error(response_body?.message || fallback_message)
        error.status = response_body?.status ?? response_http.status ?? null
        error.code = response_body?.code ?? null
        throw error
    }

    return response_body
}
