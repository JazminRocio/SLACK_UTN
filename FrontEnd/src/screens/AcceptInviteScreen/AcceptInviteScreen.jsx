import React, { useEffect, useRef } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import useRequest from '../../hooks/useRequest.jsx'
import {
    acceptInvitation,
    verifyInvitation
} from '../../services/invitationService.js'
import {
    buildInvitationAuthPath,
    clearStoredAuthToken,
    getInvitationDestination,
    isUnknownUserError
} from '../../utils/invitation.js'
import AuthCard from '../../components/AuthCard/AuthCard.jsx'
import AuthForm from '../../components/AuthForm/AuthForm.jsx'
import Alert from '../../components/Alert/Alert.jsx'

const REDIRECT_DELAY_MS = 2200

function AcceptInviteScreen() {
    const [searchParams] = useSearchParams()
    const navigate = useNavigate()
    const token = searchParams.get('token')

    const { loading, response, error, error_status, sendRequest } = useRequest()
    const {
        loading: verifying,
        response: verification_response,
        error: verification_error,
        sendRequest: sendVerificationRequest
    } = useRequest()

    const auth_token = localStorage.getItem('auth_token')
    const authenticated = Boolean(auth_token)
    const missing_token = !token
    const success = Boolean(response)
    const session_expired = error_status === 401

    const already_member = error_status === 409 &&
        /ya (fue aceptada|sos miembro|es miembro)/i.test(error ?? '')

    const unknown_user = isUnknownUserError(error, error_status)

    const requires_login = !missing_token && (!authenticated || session_expired)
    const show_error = Boolean(error) && !loading && !success && !already_member && !session_expired
    const show_action = Boolean(token) && authenticated && !success && !already_member && !session_expired && !unknown_user

    const accept_started = useRef(false)
    const verification_started = useRef(false)

    const workspace = response?.data?.workspace
    const workspace_id = workspace?._id
    const workspace_name = workspace?.nombre

    const destination = workspace_id
        ? `/workspaces/${workspace_id}/channels`
        : '/'

    useEffect(
        () => {
            if (!success) {
                return
            }

            const timeout = setTimeout(
                () => navigate(destination, { replace: true }),
                REDIRECT_DELAY_MS
            )

            return () => clearTimeout(timeout)
        },
        [success, destination, navigate]
    )

    /*
        Si la sesion guardada apunta a un usuario que ya no existe, la
        descartamos y llevamos al login conservando la invitacion para que
        se pueda aceptar despues de autenticarse.
    */
    useEffect(
        () => {
            if (!unknown_user) {
                return
            }

            clearStoredAuthToken()

            const login_target = token
                ? buildInvitationAuthPath('/login', { token })
                : '/login'

            const timeout = setTimeout(
                () => navigate(login_target, { replace: true }),
                REDIRECT_DELAY_MS
            )

            return () => clearTimeout(timeout)
        },
        [unknown_user, token, navigate]
    )

    /*
        Si el usuario ya tiene una sesion activa, aceptamos la invitacion
        directamente sin pedirle credenciales.
    */
    useEffect(
        () => {
            if (
                missing_token ||
                !authenticated ||
                accept_started.current
            ) {
                return
            }

            accept_started.current = true
            sendRequest(() => acceptInvitation(token))
        },
        [missing_token, authenticated, token]
    )

    /*
        Si no esta autenticado, consultamos el endpoint publico para saber si
        el invitado ya tiene cuenta y lo mandamos al login o al registro.
    */
    useEffect(
        () => {
            if (
                missing_token ||
                authenticated ||
                verification_started.current
            ) {
                return
            }

            verification_started.current = true
            sendVerificationRequest(() => verifyInvitation(token))
        },
        [missing_token, authenticated, token]
    )

    useEffect(
        () => {
            if (!verification_response) {
                return
            }

            const invitation = verification_response.data
            navigate(
                buildInvitationAuthPath(
                    invitation.userExists ? '/login' : '/register',
                    {
                        token: token,
                        email: invitation.email
                    }
                ),
                { replace: true }
            )
        },
        [verification_response, token, navigate]
    )

    async function handleSubmit(event) {
        event.preventDefault()

        if (loading || !token) {
            return
        }

        sendRequest(() => acceptInvitation(token))
    }

    let title = 'Aceptar invitación'
    let subtitle = 'Vas a unirte al espacio de trabajo con el rol que te asignaron.'

    if (missing_token) {
        title = 'Enlace inválido'
        subtitle = 'El enlace de invitación no incluye un token válido.'
    } else if (success) {
        title = 'Invitación aceptada'
        subtitle = workspace_name
            ? `Ya formás parte de ${workspace_name}.`
            : 'Ya formás parte del espacio de trabajo.'
    } else if (already_member) {
        title = 'Ya tenés acceso'
        subtitle = 'Ya sos miembro de este espacio de trabajo.'
    } else if (session_expired) {
        title = 'Tu sesión venció'
        subtitle = 'Volvé a iniciar sesión para aceptar la invitación.'
    } else if (verifying) {
        title = 'Verificando invitación'
        subtitle = 'Estamos comprobando el enlace, esperá un momento.'
    } else if (verification_error) {
        title = 'No pudimos verificar la invitación'
        subtitle = 'El enlace puede haber expirado o ya haber sido usado.'
    } else if (requires_login) {
        title = 'Te invitaron a un espacio de trabajo'
        subtitle = 'Iniciá sesión con la cuenta invitada para aceptar.'
    } else if (unknown_user) {
        title = 'Usuario no encontrado'
        subtitle = 'Tu sesión ya no es válida. Te estamos llevando al inicio de sesión.'
    } else if (show_error) {
        title = 'No pudimos aceptar la invitación'
        subtitle = 'El enlace puede haber expirado o ya haber sido usado.'
    }

    const accept_path = token
        ? `/accept-invite?token=${encodeURIComponent(token)}`
        : '/accept-invite'
    const encoded_redirect = encodeURIComponent(accept_path)
    const login_path = `/login?redirect=${encoded_redirect}`
    const register_path = `/register?redirect=${encoded_redirect}`

    const footer = requires_login || verification_error || unknown_user ? (
        <>
            <p>
                Para aceptar, <Link to={login_path}>iniciá sesión</Link> o{' '}
                <Link to={register_path}>creá una cuenta</Link> con el email invitado.
            </p>
            <p className="auth-card__footer-hint">
                Si ya iniciaste sesión con otra cuenta, volvé a entrar con la cuenta correcta.
            </p>
        </>
    ) : (
        <>
            <p>
                <Link to="/">Ir a mis espacios de trabajo</Link>
            </p>
            {show_error && error_status === 403 && (
                <p className="auth-card__footer-hint">
                    ¿La invitación es para otro email?{' '}
                    <Link to={login_path}>Iniciá sesión con esa cuenta</Link>.
                </p>
            )}
        </>
    )

    return (
        <AuthCard
            icon="https://a.slack-edge.com/bv1-13/slack_logo-97f7334.svg"
            title={title}
            subtitle={subtitle}
            footer={footer}
        >
            <div className="auth-card__messages">
                {loading && (
                    <Alert variant="info" title="Aceptando invitación">
                        Estamos vinculando tu usuario al espacio de trabajo.
                    </Alert>
                )}

                {missing_token && (
                    <Alert variant="error" title="Enlace incompleto">
                        El enlace de invitación no incluye un token. Pedí que te envíen una nueva invitación.
                    </Alert>
                )}

                {session_expired && (
                    <Alert variant="warning" title="Sesión vencida">
                        Tu sesión ya no es válida. Iniciá sesión nuevamente para continuar.
                    </Alert>
                )}

                {!session_expired && requires_login && (
                    <Alert variant="info" title="Necesitás iniciar sesión">
                        Para aceptar la invitación tenés que ingresar con el email al que fue enviada.
                    </Alert>
                )}

                {verifying && !authenticated && (
                    <Alert variant="info" title="Verificando invitación">
                        Estamos comprobando el enlace, esperá un momento.
                    </Alert>
                )}

                {verification_error && !authenticated && (
                    <Alert variant="error" title="No pudimos verificar la invitación">
                        {verification_error}
                    </Alert>
                )}

                {success && (
                    <Alert variant="success" title="Invitación aceptada">
                        Ya podés entrar al espacio de trabajo. Te estamos redirigiendo…
                    </Alert>
                )}

                {already_member && (
                    <Alert variant="success" title="Ya formás parte del espacio">
                        No hace falta aceptar la invitación nuevamente.
                    </Alert>
                )}

                {show_error && (
                    <Alert variant="error" title={unknown_user ? 'Usuario no encontrado' : 'No pudimos aceptar la invitación'}>
                        {error}
                        {unknown_user && ' Tu sesión ya no es válida, te estamos redirigiendo al inicio de sesión.'}
                    </Alert>
                )}
            </div>

            {show_action && (
                <AuthForm
                    fields={[]}
                    values={{}}
                    onSubmit={handleSubmit}
                    loading={loading}
                    submitLabel="Aceptar invitación"
                    loadingLabel="Aceptando…"
                />
            )}
        </AuthCard>
    )
}

export default AcceptInviteScreen
