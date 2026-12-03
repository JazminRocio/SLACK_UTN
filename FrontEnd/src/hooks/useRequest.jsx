import { useCallback, useEffect, useRef, useState } from "react";


/*
    Este hook nos va a permiti manejar mediante estados la respuesta del servidor
*/
function useRequest() {
    const [loading, setLoading] = useState(false)
    const [response, setResponse] = useState(null)
    const [error, setError] = useState(null)
    const [error_status, setErrorStatus] = useState(null)
    const request_id_ref = useRef(0)
    const mounted_ref = useRef(true)

    useEffect(() => {
        mounted_ref.current = true

        return () => {
            mounted_ref.current = false
            request_id_ref.current += 1
        }
    }, [])

    const sendRequest = useCallback(async (requestFn) => {
        const request_id = ++request_id_ref.current

        try {
            setLoading(true)
            const request_response = await requestFn()

            if (!mounted_ref.current || request_id !== request_id_ref.current) {
                return null
            }

            setResponse(request_response)
            setError(null)
            setErrorStatus(null)
            return request_response
        }
        catch (error) {
            if (!mounted_ref.current || request_id !== request_id_ref.current) {
                return null
            }

            setResponse(null)
            setError(error.message)
            /*
                Conservamos el status HTTP para que las pantallas puedan
                distinguir casos como 401 (sesion vencida) o 409 (conflicto).
            */
            setErrorStatus(error.status ?? null)
            return null
        }
        finally {
            if (mounted_ref.current && request_id === request_id_ref.current) {
                setLoading(false)
            }
        }
    }, [])

    return {
        loading,
        response,
        error,
        error_status,
        setResponse,
        sendRequest
    }
}

export default useRequest
