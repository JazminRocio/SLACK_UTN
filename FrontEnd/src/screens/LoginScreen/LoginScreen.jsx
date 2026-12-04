import React, { useEffect, useRef } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import useForm from '../../hooks/useForm.jsx'
import useRequest from '../../hooks/useRequest.jsx'
import login from '../../services/authService.js'
import { acceptInvitation } from '../../services/invitationService.js'
import { getSafeRedirect } from '../../utils/redirect.js'
import {
    buildInvitationAuthPath,
    clearPendingInvitation,
    clearStoredAuthToken,
    getInvitationDestination,
    isUnknownUserError,
    readInvitationParams,
    readPendingInvitation
} from '../../utils/invitation.js'
import AuthCard from '../../components/AuthCard/AuthCard.jsx'
import AuthForm from '../../components/AuthForm/AuthForm.jsx'
import Alert from '../../components/Alert/Alert.jsx'
import InvitationNotice from '../../components/InvitationNotice/InvitationNotice.jsx'

function LoginScreen() {
    const [searchParams] = useSearchParams()
    const navigate = useNavigate()

    /*
        La invitacion puede venir en la URL (enlace del correo) o guardada
        como pendiente (por ejemplo, despues de registrarse y verificar).
    */
    const invitation_from_url = readInvitationParams(searchParams)
    const invitation = invitation_from_url ?? readPendingInvitation()
    const invite_token = invitation?.token ?? ''
    const invite_email = invitation?.email ?? ''
    const email_locked = Boolean(invitation_from_url && invite_email)

    const initial_state = { email: invite_email, password: '' }
    const { formState, handleChangeInput } = useForm(initial_state)
    const { loading, response, error, sendRequest } = useRequest()
    const {
        loading: accepting_invitation,
        response: invitation_response,
        error: invitation_error,
        error_status: invitation_error_status,
        sendRequest: sendInvitationRequest
    } = useRequest()

    const accept_started = useRef(false)

    /*
        Si llegamos desde una invitacion, conservamos la ruta original para
        volver a ella despues de iniciar sesion.
    */
    const redirect_to = getSafeRedirect(searchParams.get('redirect'), '/')
    const register_path = invite_token
        ? buildInvitationAuthPath('/register', { token: invite_token, email: invite_email })
        : redirect_to === '/'
            ? '/register'
            : `/register?redirect=${encodeURIComponent(redirect_to)}`

    const login_succeeded = Boolean(response?.data?.auth_token)
    const already_member = invitation_error_status === 409 &&
        /ya (fue aceptada|sos miembro|es miembro)/i.test(invitation_error ?? '')
    const unknown_user = isUnknownUserError(invitation_error, invitation_error_status)

    async function handleSubmit(event) {
        event.preventDefault()

        if (loading || accepting_invitation) {
            return
        }

        sendRequest(
            () => login(formState.email, formState.password)
        )
    }

    /*
        Si el usuario ya tenia una sesion activa al abrir el enlace del correo,
        no le pedimos credenciales: aceptamos la invitacion directamente.
    */
    useEffect(
        () => {
            if (!invite_token || accept_started.current) {
                return
            }

            if (!localStorage.getItem('auth_token')) {
                return
            }

            accept_started.current = true
            sendInvitationRequest(() => acceptInvitation(invite_token))
        },
        [invite_token]
    )

    /*
        Si el backend no encuentra al usuario del token, la sesion guardada
        ya no sirve. La descartamos y dejamos que el login vuelva a aceptar
        la invitacion con una cuenta valida.
    */
    useEffect(
        () => {
            if (!unknown_user) {
                return
            }

            clearStoredAuthToken()
            accept_started.current = false
        },
        [unknown_user]
    )

    /*
        Cuando el login termina guardamos el token y, si hay una invitacion,
        la aceptamos antes de redirigir al espacio de trabajo.
    */
    useEffect(
        () => {
            if (!login_succeeded) {
                return
            }

            localStorage.setItem('auth_token', response.data.auth_token)

            if (!invite_token) {
                navigate(redirect_to, { replace: true })
                return
            }

            if (accept_started.current) {
                return
            }

            accept_started.current = true
            sendInvitationRequest(() => acceptInvitation(invite_token))
        },
        [login_succeeded, response, invite_token, redirect_to, navigate]
    )

    /* Al aceptar la invitacion vamos al workspace recien asignado. */
    useEffect(
        () => {
            if (!invitation_response) {
                return
            }

            clearPendingInvitation()
            navigate(
                getInvitationDestination(invitation_response),
                { replace: true }
            )
        },
        [invitation_response, navigate]
    )

    const show_error = Boolean(error) && !loading
    const show_invitation_error = Boolean(invitation_error) &&
        !accepting_invitation &&
        !already_member
    const feedback_id = 'login-feedback'

    const fields = [
        {
            name: 'email',
            label: 'Email',
            type: 'email',
            placeholder: 'nombre@empresa.com',
            autoComplete: 'email',
            inputMode: 'email',
            required: true,
            readOnly: email_locked,
            hint: email_locked
                ? 'El email está fijado por la invitación.'
                : undefined,
            describedBy: show_error ? feedback_id : undefined,
        },
        {
            name: 'password',
            label: 'Contraseña',
            type: 'password',
            placeholder: 'Tu contraseña',
            autoComplete: 'current-password',
            required: true,
            describedBy: show_error ? feedback_id : undefined,
        },
    ]

    let feedback = null

    if (show_error) {
        feedback = (
            <Alert id={feedback_id} variant="error" title="No pudimos iniciar sesión">
                {error}
            </Alert>
        )
    } else if (login_succeeded && invite_token && !accepting_invitation) {
        feedback = (
            <Alert
                variant={already_member ? 'success' : 'info'}
                title={already_member ? 'Ya tenés acceso' : 'Iniciando sesión'}
            >
                {already_member
                    ? 'Ya sos miembro de este espacio de trabajo.'
                    : 'Estamos vinculando tu cuenta al espacio de trabajo…'}
            </Alert>
        )
    } else if (login_succeeded) {
        feedback = (
            <Alert variant="success" title="Inicio de sesión exitoso">
                {redirect_to === '/'
                    ? 'Redirigiendo a tu espacio de trabajo…'
                    : 'Redirigiendo…'}
            </Alert>
        )
    }

    const footer = login_succeeded ? (
        <p>
            <Link to="/">Ir a mis espacios de trabajo</Link>
        </p>
    ) : (
        <>
            <p>
                ¿No tienes cuenta? <Link to={register_path}>Registrate</Link>
            </p>
            <p>
                ¿No verificaste tu email? <Link to="/resend-email-verification">Reenviar correo</Link>
            </p>
        </>
    )

    return (
        <AuthCard
            icon="https://a.slack-edge.com/bv1-13/slack_logo-97f7334.svg"
            title="Iniciar sesión"
            subtitle="Ingresá a tu espacio de trabajo."
            footer={footer}
        >
            {!login_succeeded && invite_token && (
                <div className="auth-card__messages">
                    {unknown_user && (
                        <Alert variant="error" title="Usuario no encontrado">
                            {invitation_error} Tu sesión anterior ya no es válida. Iniciá sesión nuevamente para continuar.
                        </Alert>
                    )}

                    <InvitationNotice token={invite_token} />
                </div>
            )}

            {!login_succeeded && (
                <AuthForm
                    fields={fields}
                    values={formState}
                    onChange={handleChangeInput}
                    onSubmit={handleSubmit}
                    loading={loading}
                    submitLabel="Iniciar sesión"
                    loadingLabel="Ingresando…"
                    feedback={feedback}
                    secondaryAction={
                        <Link to="/forgot-password">¿Olvidaste tu contraseña?</Link>
                    }
                />
            )}

            {login_succeeded && invite_token && (
                <div className="auth-card__messages">
                    {accepting_invitation && (
                        <Alert variant="info" title="Aceptando invitación">
                            Estamos vinculando tu cuenta al espacio de trabajo…
                        </Alert>
                    )}

                    {already_member && (
                        <Alert variant="success" title="Ya formás parte del espacio">
                            No hace falta aceptar la invitación nuevamente.
                        </Alert>
                    )}

                    {show_invitation_error && (
                        <Alert variant="error" title={unknown_user ? 'Usuario no encontrado' : 'No pudimos aceptar la invitación'}>
                            {invitation_error}
                            {unknown_user && ' Tu sesión ya no es válida, volvé a iniciar sesión.'}
                        </Alert>
                    )}
                </div>
            )}
        </AuthCard>
    )
}

export default LoginScreen
