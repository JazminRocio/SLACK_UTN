import React, { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import useForm from '../../hooks/useForm.jsx'
import useRequest from '../../hooks/useRequest.jsx'
import { resetPassword } from '../../services/authService.js'
import AuthCard from '../../components/AuthCard/AuthCard.jsx'
import AuthForm from '../../components/AuthForm/AuthForm.jsx'
import Alert from '../../components/Alert/Alert.jsx'

const MIN_PASSWORD_LENGTH = 8
const REDIRECT_DELAY_MS = 2000

function ResetPasswordScreen() {
    const [searchParams] = useSearchParams()
    const reset_token = searchParams.get('reset_token')

    const initial_state = { password: '', confirm_password: '' }
    const { formState, handleChangeInput } = useForm(initial_state)
    const { loading, response, error, sendRequest } = useRequest()
    const [validation_error, setValidationError] = useState(null)
    const navigate = useNavigate()

    const missing_token = !reset_token
    const success = Boolean(response) && !loading
    const show_error = Boolean(validation_error || error) && !loading && !success

    /*
        Si el restablecimiento fue exitoso mostramos el mensaje un instante
        y redirigimos al login (replace para que "atras" no reenvie el form).
    */
    useEffect(() => {
        if (!success) {
            return
        }

        const timeout = setTimeout(
            () => navigate('/login', { replace: true }),
            REDIRECT_DELAY_MS
        )

        return () => clearTimeout(timeout)
    }, [success, navigate])

    async function handleSubmit(event) {
        event.preventDefault()

        if (loading) {
            return
        }

        setValidationError(null)

        if (formState.password.length < MIN_PASSWORD_LENGTH) {
            setValidationError(`La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres`)
            return
        }

        if (formState.password !== formState.confirm_password) {
            setValidationError('Las contraseñas no coinciden')
            return
        }

        sendRequest(
            () => resetPassword(reset_token, formState.password)
        )
    }

    const feedbackId = 'reset-password-feedback'

    const fields = [
        {
            name: 'password',
            label: 'Nueva contraseña',
            type: 'password',
            placeholder: 'Creá una contraseña segura',
            autoComplete: 'new-password',
            minLength: MIN_PASSWORD_LENGTH,
            required: true,
            hint: `Usá al menos ${MIN_PASSWORD_LENGTH} caracteres.`,
            invalid: Boolean(validation_error),
            describedBy: show_error ? feedbackId : undefined,
        },
        {
            name: 'confirm_password',
            label: 'Confirmar contraseña',
            type: 'password',
            placeholder: 'Repetí la nueva contraseña',
            autoComplete: 'new-password',
            minLength: MIN_PASSWORD_LENGTH,
            required: true,
            invalid: Boolean(validation_error),
            describedBy: show_error ? feedbackId : undefined,
        },
    ]

    let feedback = null

    if (show_error) {
        feedback = (
            <Alert id={feedbackId} variant="error" title="No pudimos restablecer tu contraseña">
                {validation_error || error}
            </Alert>
        )
    } else if (success) {
        feedback = (
            <Alert variant="success" title="Contraseña actualizada">
                Ya podés iniciar sesión con tu nueva contraseña. Te estamos redirigiendo…
            </Alert>
        )
    }

    return (
        <AuthCard
            icon="https://a.slack-edge.com/bv1-13/slack_logo-97f7334.svg"
            title={missing_token ? 'Enlace inválido' : 'Nueva contraseña'}
            subtitle={
                missing_token
                    ? 'El enlace para restablecer la contraseña no incluye un token válido.'
                    : 'Elegí una nueva contraseña para tu cuenta.'
            }
            footer={
                <>
                    <p>
                        {success ? 'Si no sos redirigido automáticamente, ' : '¿Querés volver? '}
                        <Link to="/login">Ir a iniciar sesión</Link>
                    </p>
                    {!missing_token && (
                        <p className="auth-card__footer-hint">
                            ¿El enlace venció? <Link to="/forgot-password">Pedí uno nuevo</Link>.
                        </p>
                    )}
                </>
            }
        >
            {missing_token ? (
                <div className="auth-card__messages">
                    <Alert variant="error" title="Enlace incompleto">
                        El enlace para restablecer la contraseña no incluye un token. Pedí un nuevo correo.
                    </Alert>
                </div>
            ) : (
                <AuthForm
                    fields={fields}
                    values={formState}
                    onChange={handleChangeInput}
                    onSubmit={handleSubmit}
                    loading={loading}
                    submitLabel="Restablecer contraseña"
                    loadingLabel="Actualizando…"
                    feedback={feedback}
                />
            )}
        </AuthCard>
    )
}

export default ResetPasswordScreen
