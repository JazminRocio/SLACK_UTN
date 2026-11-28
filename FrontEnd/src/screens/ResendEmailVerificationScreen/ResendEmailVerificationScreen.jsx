import React from 'react'
import { Link } from 'react-router'
import useForm from '../../hooks/useform.jsx'
import useRequest from '../../hooks/useRequest.jsx'
import { resendVerificationEmail } from '../../services/authService.js'
import AuthCard from '../../components/AuthCard/AuthCard.jsx'
import AuthForm from '../../components/AuthForm/AuthForm.jsx'
import Alert from '../../components/Alert/Alert.jsx'

function ResendEmailVerificationScreen() {
    const initial_state = { email: '' }
    const { formState, handleChangeInput } = useForm(initial_state)
    const { loading, response, error, sendRequest } = useRequest()

    /*
        El backend responde siempre lo mismo para no revelar si la cuenta
        existe o esta verificada. Solo mostramos error ante fallos reales
        de la peticion (formato invalido, red, servidor).
    */
    const show_error = Boolean(error) && !loading
    const show_success = Boolean(response) && !loading

    async function handleSubmit(event) {
        event.preventDefault()

        if (loading) {
            return
        }

        sendRequest(
            () => resendVerificationEmail(formState.email)
        )
    }

    const feedbackId = 'resend-email-feedback'

    const fields = [
        {
            name: 'email',
            label: 'Email',
            type: 'email',
            placeholder: 'nombre@empresa.com',
            autoComplete: 'email',
            inputMode: 'email',
            required: true,
            describedBy: show_error ? feedbackId : undefined,
        },
    ]

    let feedback = null

    if (show_error) {
        feedback = (
            <Alert id={feedbackId} variant="error" title="No pudimos reenviar el correo">
                {error}
            </Alert>
        )
    } else if (show_success) {
        feedback = (
            <Alert variant="success" title="Revisá tu correo">
                Si la cuenta existe y está pendiente de verificación, te enviamos un mail con los pasos para verificar.
            </Alert>
        )
    }

    return (
        <AuthCard
            icon="https://a.slack-edge.com/bv1-13/slack_logo-97f7334.svg"
            title="Reenviar verificación"
            subtitle="Ingresá tu email y te enviamos un nuevo enlace para verificar tu cuenta."
            footer={
                <>
                    <p>
                        ¿Ya verificaste tu cuenta? <Link to="/login">Inicia sesión</Link>
                    </p>
                    <p className="auth-card__footer-hint">
                        Revisá la carpeta de spam si no encontrás el correo.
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
                submitLabel="Reenviar correo"
                loadingLabel="Enviando…"
                feedback={feedback}
            />
        </AuthCard>
    )
}

export default ResendEmailVerificationScreen
