import React, { useEffect, useRef } from 'react'
import useRequest from '../../hooks/useRequest.jsx'
import { verifyInvitation } from '../../services/invitationService.js'
import Alert from '../Alert/Alert.jsx'

/*
    Banner reutilizable para /login y /register: consulta el endpoint publico
    de verificacion y muestra a que espacio de trabajo se va a unir el usuario.
    Reutiliza Alert para no sumar estilos nuevos.
*/
function InvitationNotice({ token, mode = 'login' }) {
    const { loading, response, error, sendRequest } = useRequest()
    const request_started = useRef(false)

    useEffect(() => {
        if (!token || request_started.current) {
            return
        }

        request_started.current = true
        sendRequest(() => verifyInvitation(token))
    }, [token])

    if (!token) {
        return null
    }

    if (loading) {
        return (
            <Alert variant="info" title="Verificando invitación">
                Estamos comprobando el enlace, esperá un momento.
            </Alert>
        )
    }

    if (error) {
        return (
            <Alert variant="warning" title="No pudimos verificar la invitación">
                {error}
            </Alert>
        )
    }

    const invitation = response?.data

    if (!invitation) {
        return null
    }

    const account_email = invitation.email
        ? <strong>{invitation.email}</strong>
        : 'esta cuenta'

    return (
        <Alert variant="info" title="Tenés una invitación pendiente">
            {mode === 'register'
                ? 'Al crear tu cuenta con '
                : 'Al iniciar sesión con '}
            {account_email} vas a unirte a{' '}
            <strong>{invitation.workspace_name}</strong> como{' '}
            <strong>{invitation.role}</strong>.
        </Alert>
    )
}

export default InvitationNotice
