import { useEffect, useRef, useState } from 'react'
import useForm from '../../hooks/useForm.jsx'
import Alert from '../Alert/Alert.jsx'

const ROLE_LABELS = {
    owner: 'Owner',
    admin: 'Admin',
    user: 'User'
}

const ROLE_METADATA = {
    admin: {
        value: 'admin',
        label: 'Administrador',
        description: 'Puede gestionar canales, miembros e invitaciones.'
    },
    user: {
        value: 'user',
        label: 'Miembro',
        description: 'Puede ver los canales y participar en las conversaciones.'
    }
}

const MAX_EMAIL_LENGTH = 254

function InviteMemberModal({ assignable_roles = [], onClose, onSubmit, loading, error }) {
    const role_options = assignable_roles
        .map((role) => ROLE_METADATA[role])
        .filter(Boolean)
    const initial_state = {
        email: '',
        role: role_options[0]?.value ?? 'user'
    }

    const { formState, handleChangeInput } = useForm(initial_state)
    const email_input_ref = useRef(null)
    const [invitation_created, setInvitationCreated] = useState(null)

    const success = Boolean(invitation_created)
    const selected_role = role_options.find(
        (role) => role.value === formState.role
    ) ?? role_options[0]

    useEffect(() => {
        email_input_ref.current?.focus()

        function handleKeyDown(event) {
            if (event.key === 'Escape' && !loading) {
                onClose()
            }
        }

        document.addEventListener('keydown', handleKeyDown)

        return () => {
            document.removeEventListener('keydown', handleKeyDown)
        }
    }, [loading, onClose])

    async function handleSubmit(event) {
        event.preventDefault()

        if (loading || !formState.email.trim()) {
            return
        }

        const response = await onSubmit(
            formState.email.trim(),
            formState.role
        )

        if (response?.data?.invitation_created) {
            setInvitationCreated(response.data.invitation_created)
        }
    }

    return (
        <div
            className="create-channel__overlay"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget && !loading) {
                    onClose()
                }
            }}
        >
            <div
                className="create-channel invite-member"
                role="dialog"
                aria-modal="true"
                aria-labelledby="invite-member-title"
                aria-describedby="invite-member-description"
            >
                <header className="create-channel__header">
                    <div>
                        <h2 className="create-channel__title" id="invite-member-title">
                            Invitar personas
                        </h2>
                        <p className="create-channel__subtitle" id="invite-member-description">
                            Enviá una invitación por correo para que se una a este espacio de trabajo.
                        </p>
                    </div>

                    <button
                        type="button"
                        className="create-channel__close icon-btn"
                        onClick={onClose}
                        disabled={loading}
                        aria-label="Cerrar"
                    >
                        ×
                    </button>
                </header>

                {success ? (
                    <div className="create-channel__form">
                        <Alert variant="success" title="Invitación enviada">
                            Enviamos un correo a{' '}
                            <strong>{invitation_created?.email ?? formState.email}</strong>{' '}
                            para que se una como {ROLE_LABELS[formState.role] ?? formState.role}.
                        </Alert>

                        <p className="create-channel__hint hint">
                            El enlace vence en unos días. Si la persona no lo acepta, podés volver a invitarla.
                        </p>

                        <footer className="create-channel__footer">
                            <button
                                type="button"
                                className="create-channel__submit btn btn--primary"
                                onClick={onClose}
                            >
                                Listo
                            </button>
                        </footer>
                    </div>
                ) : (
                    <form className="create-channel__form" onSubmit={handleSubmit} aria-busy={loading}>
                        <div className="create-channel__field field">
                            <label className="create-channel__label field__label" htmlFor="invite-member-email">
                                Email
                            </label>
                            <input
                                ref={email_input_ref}
                                className="create-channel__input input"
                                id="invite-member-email"
                                name="email"
                                type="email"
                                value={formState.email}
                                onChange={handleChangeInput}
                                placeholder="persona@empresa.com"
                                autoComplete="email"
                                maxLength={MAX_EMAIL_LENGTH}
                                required
                                disabled={loading}
                                aria-invalid={error ? 'true' : undefined}
                            />
                            <p className="create-channel__hint hint">
                                Le enviaremos un enlace para unirse con el rol seleccionado.
                            </p>
                        </div>

                        <div className="create-channel__field field">
                            <label className="create-channel__label field__label" htmlFor="invite-member-role">
                                Rol
                            </label>
                            <select
                                className="create-channel__input create-channel__select input"
                                id="invite-member-role"
                                name="role"
                                value={formState.role}
                                onChange={handleChangeInput}
                                disabled={loading}
                            >
                                {role_options.map((role) => (
                                    <option key={role.value} value={role.value}>
                                        {role.label}
                                    </option>
                                ))}
                            </select>
                            {selected_role && (
                                <p className="create-channel__hint hint">
                                    {selected_role.description}
                                </p>
                            )}
                        </div>

                        {error && (
                            <Alert variant="error" title="No pudimos enviar la invitación">
                                {error}
                            </Alert>
                        )}

                        <footer className="create-channel__footer">
                            <button
                                type="button"
                                className="create-channel__cancel btn btn--secondary"
                                onClick={onClose}
                                disabled={loading}
                            >
                                Cancelar
                            </button>
                            <button
                                type="submit"
                                className="create-channel__submit btn btn--primary"
                                disabled={loading || !formState.email.trim()}
                            >
                                {loading && <span className="create-channel__spinner spinner" aria-hidden="true" />}
                                <span>{loading ? 'Enviando…' : 'Enviar invitación'}</span>
                            </button>
                        </footer>
                    </form>
                )}
            </div>
        </div>
    )
}

export default InviteMemberModal
