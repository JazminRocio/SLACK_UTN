import React, { useEffect, useRef } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import useRequest from '../../hooks/useRequest.jsx'
import { verifyEmail } from '../../services/authService.js'
import AuthCard from '../../components/AuthCard/AuthCard.jsx'
import Alert from '../../components/Alert/Alert.jsx'

const REDIRECT_DELAY_MS = 1500

/*
    El backend responde 400 si la cuenta ya estaba verificada
    (por ejemplo, si el usuario refresca la pantalla o abre el link dos veces).
    Para la experiencia del usuario eso es un exito, no un error.
*/
function isAlreadyVerified(error) {
    return Boolean(error) && /ya est[aá]s verificado/i.test(error)
}

function VerifyEmailScreen() {
    const [searchParams] = useSearchParams()
    const verification_token = searchParams.get('verification_token')

    const { loading, response, error, sendRequest } = useRequest()
    const navigate = useNavigate()
    const request_started = useRef(false)

    /*
        Si el registro vino desde una invitacion, el link de verificacion
        trae el token. Al terminar mandamos al login con ese token para que
        la invitacion se acepte automaticamente.
    */
    const missing_token = !verification_token
    const verified = Boolean(response) || isAlreadyVerified(error)
    const show_error = Boolean(error) && !verified && !missing_token

    /*
        Verificamos una sola vez al montar la pantalla.
        El ref evita disparar dos veces la peticion si el efecto se vuelve a ejecutar.
    */
    useEffect(() => {
        if (request_started.current) {
            return
        }
        request_started.current = true

        if (!verification_token) {
            return
        }

        sendRequest(
            () => verifyEmail(verification_token)
        )
    }, [verification_token, sendRequest])

    /*
        Si la verificacion fue exitosa mostramos el mensaje un instante
        y redirigimos al login (replace para que "atras" no reabra el link).
    */
    useEffect(() => {
        if (!verified) {
            return
        }

        const timeout = setTimeout(
            () => navigate('/login', { replace: true }),
            REDIRECT_DELAY_MS
        )

        return () => clearTimeout(timeout)
    }, [verified, navigate])

    let title = 'Verificando tu email'
    let subtitle = 'Esto toma solo un momento.'

    if (missing_token) {
        title = 'Enlace inválido'
        subtitle = 'El enlace de verificación no incluye un token válido.'
    } else if (verified) {
        title = 'Email verificado'
        subtitle = 'Tu cuenta ya está lista.'
    } else if (show_error) {
        title = 'No pudimos verificarte'
        subtitle = 'El enlace puede haber expirado o ya haber sido usado.'
    }

    return (
        <AuthCard
            icon="https://a.slack-edge.com/bv1-13/slack_logo-97f7334.svg"
            title={title}
            subtitle={subtitle}
            footer={
                <>
                    <p>
                        {verified ? 'Si no sos redirigido automáticamente, ' : '¿Querés volver? '}
                        <Link to="/login">Ir a iniciar sesión</Link>
                    </p>
                    <p className="auth-card__footer-hint">
                        ¿El enlace venció? <Link to="/resend-email-verification">Pedí uno nuevo</Link>.
                    </p>
                </>
            }
        >
            <div className="auth-card__messages">
                {loading && (
                    <Alert variant="info" title="Verificando tu enlace">
                        Estamos confirmando tu cuenta, esperá un momento.
                    </Alert>
                )}

                {missing_token && (
                    <Alert variant="error" title="Enlace incompleto">
                        El enlace de verificación no incluye un token. Pedí un nuevo correo de verificación.
                    </Alert>
                )}

                {verified && (
                    <Alert variant="success" title="Email verificado">
                        Tu cuenta fue verificada correctamente. Te estamos redirigiendo al inicio de sesión…
                    </Alert>
                )}

                {show_error && (
                    <Alert variant="error" title="No pudimos verificar tu email">
                        {error}
                    </Alert>
                )}
            </div>
        </AuthCard>
    )
}

export default VerifyEmailScreen
