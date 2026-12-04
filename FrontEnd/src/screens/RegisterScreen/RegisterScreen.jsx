import React, { useEffect, useRef } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import useForm from '../../hooks/useForm.jsx'
import useRequest from '../../hooks/useRequest.jsx'
import { register } from '../../services/authService.js'
import { acceptInvitation } from '../../services/invitationService.js'
import { getSafeRedirect } from '../../utils/redirect.js'
import {
    buildInvitationAuthPath,
    clearPendingInvitation,
    clearStoredAuthToken,
    getInvitationDestination,
    isUnknownUserError,
    readInvitationParams,
    readPendingInvitation,
    savePendingInvitation
} from '../../utils/invitation.js'
import AuthCard from '../../components/AuthCard/AuthCard.jsx'
import AuthForm from '../../components/AuthForm/AuthForm.jsx'
import Alert from '../../components/Alert/Alert.jsx'
import InvitationNotice from '../../components/InvitationNotice/InvitationNotice.jsx'

const REDIRECT_DELAY_MS = 2200

function RegisterScreen() {
    const [searchParams] = useSearchParams()
    const navigate = useNavigate()

    const invitation_from_url = readInvitationParams(searchParams)
    const invitation = invitation_from_url ?? readPendingInvitation()
    const invite_token = invitation?.token ?? ''
    const invite_email = invitation?.email ?? ''
    const email_locked = Boolean(invitation_from_url && invite_email)
    const authenticated = Boolean(localStorage.getItem('auth_token'))

    const initial_state = { name: '', email: invite_email, password: '' }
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

    /* Conservamos la ruta de la invitacion para despues de verificar el email */
    const redirect_to = getSafeRedirect(searchParams.get('redirect'), '/')
    const login_path = invite_token
        ? buildInvitationAuthPath('/login', { token: invite_token, email: invite_email })
        : redirect_to === '/'
            ? '/login'
            : `/login?redirect=${encodeURIComponent(redirect_to)}`

    const show_error = Boolean(error) && !loading
    const show_success = Boolean(response) && !loading
    const unknown_user = isUnknownUserError(invitation_error, invitation_error_status)
    const feedback_id = 'register-feedback'

    /*
        Si el usuario ya tiene sesion, el enlace del correo no debe pedirle
        que se registre de nuevo: aceptamos la invitacion directamente.
    */
    useEffect(
        () => {
            if (!invite_token || !authenticated || accept_started.current) {
                return
            }

            accept_started.current = true
            sendInvitationRequest(() => acceptInvitation(invite_token))
        },
        [invite_token, authenticated]
    )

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

    /*
        Si el token de sesion pertenece a un usuario que ya no existe,
        descartamos esa sesion y volvemos al login conservando la invitacion
        para poder aceptarla con una cuenta valida.
    */
    useEffect(
        () => {
            if (!unknown_user) {
                return
            }

            clearStoredAuthToken()

            const login_target = buildInvitationAuthPath(
                '/login',
                {
                    token: invite_token,
                    email: invite_email || formState.email
                }
            )

            const timeout = setTimeout(
                () => navigate(login_target, { replace: true }),
                REDIRECT_DELAY_MS
            )

            return () => clearTimeout(timeout)
        },
        [unknown_user, invite_token, invite_email, formState.email, navigate]
    )

    /*
        El registro no inicia sesion (primero hay que verificar el email),
        asi que guardamos la invitacion para retomarla en el login. Ademas el
        backend agrega el token al link de verificacion para no depender del navegador.
    */
    useEffect(
        () => {
            if (!show_success || !invite_token) {
                return
            }

            savePendingInvitation(
                {
                    token: invite_token,
                    email: formState.email
                }
            )
        },
        [show_success, invite_token, formState.email]
    )

    async function handleSubmit(event) {
        event.preventDefault()

        if (loading || accepting_invitation) {
            return
        }

        sendRequest(
            () => register(
                formState.name,
                formState.email,
                formState.password,
                invite_token
            )
        )
    }

    const fields = [
        {
            name: 'name',
            label: 'Nombre completo',
            type: 'text',
            placeholder: 'Tu nombre',
            autoComplete: 'name',
            required: true,
            describedBy: show_error ? feedback_id : undefined,
        },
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
            placeholder: 'Creá una contraseña segura',
            autoComplete: 'new-password',
            minLength: 8,
            required: true,
            hint: 'Usá al menos 8 caracteres.',
            describedBy: show_error ? feedback_id : undefined,
        },
    ]

    let feedback = null

    if (show_error) {
        feedback = (
            <Alert id={feedback_id} variant="error" title="No pudimos crear tu cuenta">
                {error}
            </Alert>
        )
    } else if (show_success) {
        feedback = (
            <Alert variant="success" title="Registro exitoso">
                Revisá tu correo electrónico para verificar tu cuenta.
                {invite_token
                    ? ' Cuando verifiques tu email e inicies sesión, vas a unirte automáticamente al espacio de trabajo.'
                    : ''}
            </Alert>
        )
    }

    const footer = authenticated && invite_token ? (
        <p>
            <Link to="/">Ir a mis espacios de trabajo</Link>
        </p>
    ) : (
        <>
            <p>
                ¿Ya tienes cuenta? <Link to={login_path}>Inicia sesión</Link>
            </p>
            <p className="auth-card__footer-hint">
                Te enviaremos un correo para verificar tu cuenta.
            </p>
        </>
    )

    return (
        <AuthCard
            icon="https://a.slack-edge.com/bv1-13/slack_logo-97f7334.svg"
            title="Crear tu cuenta"
            subtitle="Es gratis y solo te tomará un minuto."
            footer={footer}
        >
            {invite_token && !authenticated && (
                <div className="auth-card__messages">
                    <InvitationNotice token={invite_token} mode="register" />
                </div>
            )}

            {authenticated && invite_token ? (
                <div className="auth-card__messages">
                    {accepting_invitation && (
                        <Alert variant="info" title="Aceptando invitación">
                            Estamos vinculando tu cuenta al espacio de trabajo…
                        </Alert>
                    )}

                    {invitation_error && !accepting_invitation && (
                        <Alert variant="error" title={unknown_user ? 'Usuario no encontrado' : 'No pudimos aceptar la invitación'}>
                            {invitation_error}
                            {unknown_user && ' Tu sesión ya no es válida, te estamos redirigiendo al inicio de sesión.'}
                        </Alert>
                    )}
                </div>
            ) : (
                <AuthForm
                    fields={fields}
                    values={formState}
                    onChange={handleChangeInput}
                    onSubmit={handleSubmit}
                    loading={loading}
                    submitLabel="Registrarse"
                    loadingLabel="Creando cuenta…"
                    feedback={feedback}
                />
            )}
        </AuthCard>
    )
}

export default RegisterScreen
