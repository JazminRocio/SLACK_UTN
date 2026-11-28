import React from 'react'
import { Link } from 'react-router'
import useForm from '../../hooks/useform.jsx'
import useRequest from '../../hooks/useRequest.jsx'
import { register } from '../../services/authService.js'
import AuthCard from '../../components/AuthCard/AuthCard.jsx'
import AuthForm from '../../components/AuthForm/AuthForm.jsx'
import Alert from '../../components/Alert/Alert.jsx'

function RegisterScreen() {
    const initial_state = { name: '', email: '', password: '' }
    const { formState, handleChangeInput } = useForm(initial_state)
    const { loading, response, error, sendRequest } = useRequest()

    async function handleSubmit(event) {
        event.preventDefault()

        if (loading) {
            return
        }

        sendRequest(
            () => register(formState.name, formState.email, formState.password)
        )
    }

    const showError = Boolean(error) && !loading
    const showSuccess = Boolean(response) && !loading
    const feedbackId = 'register-feedback'

    const fields = [
        {
            name: 'name',
            label: 'Nombre completo',
            type: 'text',
            placeholder: 'Tu nombre',
            autoComplete: 'name',
            required: true,
            describedBy: showError ? feedbackId : undefined,
        },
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
            placeholder: 'Creá una contraseña segura',
            autoComplete: 'new-password',
            minLength: 8,
            required: true,
            hint: 'Usá al menos 8 caracteres.',
            describedBy: showError ? feedbackId : undefined,
        },
    ]

    let feedback = null

    if (showError) {
        feedback = (
            <Alert id={feedbackId} variant="error" title="No pudimos crear tu cuenta">
                {error}
            </Alert>
        )
    } else if (showSuccess) {
        feedback = (
            <Alert variant="success" title="Registro exitoso">
                Revisá tu correo electrónico para verificar tu cuenta.
            </Alert>
        )
    }

    return (
        <AuthCard
            icon="https://a.slack-edge.com/bv1-13/slack_logo-97f7334.svg"
            title="Crear tu cuenta"
            subtitle="Es gratis y solo te tomará un minuto."
            footer={
                <>
                    <p>
                        ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
                    </p>
                    <p className="auth-card__footer-hint">
                        Te enviaremos un correo para verificar tu cuenta.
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
                submitLabel="Registrarse"
                loadingLabel="Creando cuenta…"
                feedback={feedback}
            />
        </AuthCard>
    )
}

export default RegisterScreen
