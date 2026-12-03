import React, { useEffect } from 'react'
import { Link, useNavigate } from 'react-router'
import useForm from '../../hooks/useForm.jsx'
import useRequest from '../../hooks/useRequest.jsx'
import { createWorkspace } from '../../services/workspaceService.js'
import AuthCard from '../../components/AuthCard/AuthCard.jsx'
import AuthForm from '../../components/AuthForm/AuthForm.jsx'
import Alert from '../../components/Alert/Alert.jsx'

const MAX_DESCRIPTION_LENGTH = 500

function NewWorkspaceScreen() {
    const initial_state = { name: '', description: '' }
    const { formState, handleChangeInput } = useForm(initial_state)
    const { loading, response, error, sendRequest } = useRequest()
    const navigate = useNavigate()

    async function handleSubmit(event) {
        event.preventDefault()

        if (loading) {
            return
        }

        sendRequest(
            () => createWorkspace(formState.name.trim(), formState.description.trim())
        )
    }

    /* Cuando el espacio de trabajo se crea, volvemos al home para verlo en la lista */
    useEffect(
        () => {
            if (response && response.data) {
                navigate('/')
            }
        },
        [response, navigate]
    )

    const showError = Boolean(error) && !loading
    const feedbackId = 'new-workspace-feedback'

    const fields = [
        {
            name: 'name',
            label: 'Nombre del espacio de trabajo',
            type: 'text',
            placeholder: 'Por ejemplo: Acme o Equipo de marketing',
            autoComplete: 'organization',
            required: true,
            describedBy: showError ? feedbackId : undefined,
        },
        {
            name: 'description',
            label: 'Descripción',
            type: 'textarea',
            placeholder: '¿De qué trata tu equipo?',
            rows: 5,
            maxLength: MAX_DESCRIPTION_LENGTH,
            showCounter: true,
            describedBy: showError ? feedbackId : undefined,
        },
    ]

    let feedback = null

    if (showError) {
        feedback = (
            <Alert id={feedbackId} variant="error" title="No pudimos crear tu espacio de trabajo">
                {error}
            </Alert>
        )
    }

    return (
        <AuthCard
            icon="https://a.slack-edge.com/bv1-13/slack_logo-97f7334.svg"
            title="Asigna un nombre a tu espacio de trabajo de Slack"
            subtitle="Elige algo que tu equipo reconozca fácilmente, como el nombre de la empresa o del equipo. Puedes modificarlo cuando quieras."
            footer={
                <p>
                    <Link to="/">Volver a tus espacios de trabajo</Link>
                </p>
            }
        >
            <AuthForm
                fields={fields}
                values={formState}
                onChange={handleChangeInput}
                onSubmit={handleSubmit}
                loading={loading}
                submitLabel="Crear espacio de trabajo"
                loadingLabel="Creando espacio de trabajo…"
                feedback={feedback}
            />
        </AuthCard>
    )
}

export default NewWorkspaceScreen
