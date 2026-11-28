import React, { useEffect } from 'react'
import { Link, useNavigate } from 'react-router'
import useForm from '../../hooks/useform.jsx'
import useRequest from '../../hooks/useRequest.jsx'
import login from '../../services/authService.js'
import AuthCard from '../../components/AuthCard/AuthCard.jsx'
import AuthForm from '../../components/AuthForm/AuthForm.jsx'
import Alert from '../../components/Alert/Alert.jsx'

function LoginScreen() {
    const initial_state = { email: '', password: '' }
    const { formState, handleChangeInput } = useForm(initial_state)
    const { loading, response, error, sendRequest } = useRequest()
    const navigate = useNavigate()

    async function handleSubmit(event) {
        event.preventDefault()

        if (loading) {
            return
        }

        sendRequest(
            () => login(formState.email, formState.password)
        )
    }

    /* Cuando llega la respuesta guardamos el token y redirigimos al home */
    useEffect(
        () => {
            if (response && response.data) {
                localStorage.setItem('auth_token', response.data.auth_token)
                navigate('/')
            }
        },
        [response, navigate]
    )

    const showError = Boolean(error) && !loading
    const showSuccess = Boolean(response) && !loading
    const feedbackId = 'login-feedback'

    const fields = [
        {
            name: 'email',
            label: 'Email',
            type: 'email',
            placeholder: 'nombre@empresa.com',
            autoComplete: 'email',
            inputMode: 'email',
            required: true,
            describedBy: showError ? feedbackId : undefined,
        },
        {
            name: 'password',
            label: 'Contraseña',
            type: 'password',
            placeholder: 'Tu contraseña',
            autoComplete: 'current-password',
            required: true,
            describedBy: showError ? feedbackId : undefined,
        },
    ]

    let feedback = null

    if (showError) {
        feedback = (
            <Alert id={feedbackId} variant="error" title="No pudimos iniciar sesión">
                {error}
            </Alert>
        )
    } else if (showSuccess) {
        feedback = (
            <Alert variant="success" title="Inicio de sesión exitoso">
                Redirigiendo a tu espacio de trabajo…
            </Alert>
        )
    }

    return (
        <AuthCard
            icon="https://a.slack-edge.com/bv1-13/slack_logo-97f7334.svg"
            title="Iniciar sesión"
            subtitle="Ingresá a tu espacio de trabajo."
            footer={
                <>
                    <p>
                        ¿No tienes cuenta? <Link to="/register">Registrate</Link>
                    </p>
                    <p>
                        ¿No verificaste tu email? <Link to="/resend-email-verification">Reenviar correo</Link>
                    </p>
                </>
            }
        >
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
        </AuthCard>
    )
}

export default LoginScreen
