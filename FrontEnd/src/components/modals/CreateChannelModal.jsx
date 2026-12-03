import { useEffect, useRef } from 'react'
import useForm from '../../hooks/useForm.jsx'
import Alert from '../Alert/Alert.jsx'

const MAX_CHANNEL_NAME_LENGTH = 80
const MAX_CHANNEL_DESCRIPTION_LENGTH = 1000

function CreateChannelModal({ onClose, onCreated, onSubmit, loading, error }) {
    const initial_state = { name: '', description: '' }
    const { formState, handleChangeInput } = useForm(initial_state)
    const name_input_ref = useRef(null)

    useEffect(() => {
        name_input_ref.current?.focus()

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

        if (loading || !formState.name.trim()) {
            return
        }

        const response = await onSubmit(
            formState.name.trim(),
            formState.description.trim()
        )

        if (response) {
            onCreated(response.data?.channel_created ?? null)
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
                className="create-channel"
                role="dialog"
                aria-modal="true"
                aria-labelledby="create-channel-title"
                aria-describedby="create-channel-description"
            >
                <header className="create-channel__header">
                    <div>
                        <h2 className="create-channel__title" id="create-channel-title">
                            Crear un canal
                        </h2>
                        <p className="create-channel__subtitle" id="create-channel-description">
                            Los canales son el lugar donde tu equipo se reúne para conversar.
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

                <form className="create-channel__form" onSubmit={handleSubmit} aria-busy={loading}>
                    <div className="create-channel__field field">
                        <label className="create-channel__label field__label" htmlFor="channel-name">
                            Nombre del canal
                        </label>
                        <input
                            ref={name_input_ref}
                            className="create-channel__input input"
                            id="channel-name"
                            name="name"
                            type="text"
                            value={formState.name}
                            onChange={handleChangeInput}
                            placeholder="Por ejemplo: planificación"
                            maxLength={MAX_CHANNEL_NAME_LENGTH}
                            required
                            disabled={loading}
                            aria-invalid={error ? 'true' : undefined}
                        />
                        <p className="create-channel__hint hint">
                            Se recomienda usar nombres cortos y en minúsculas.
                        </p>
                    </div>

                    <div className="create-channel__field field">
                        <label className="create-channel__label field__label" htmlFor="channel-description">
                            Descripción <span className="create-channel__optional">(opcional)</span>
                        </label>
                        <textarea
                            className="create-channel__input create-channel__textarea input textarea"
                            id="channel-description"
                            name="description"
                            value={formState.description}
                            onChange={handleChangeInput}
                            placeholder="¿De qué va a tratar este canal?"
                            maxLength={MAX_CHANNEL_DESCRIPTION_LENGTH}
                            rows={4}
                            disabled={loading}
                            aria-invalid={error ? 'true' : undefined}
                        />
                        <p className="create-channel__counter counter" aria-live="polite">
                            {formState.description.length}/{MAX_CHANNEL_DESCRIPTION_LENGTH}
                        </p>
                    </div>

                    {error && (
                        <Alert variant="error" title="No pudimos crear el canal">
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
                            disabled={loading || !formState.name.trim()}
                        >
                            {loading && <span className="create-channel__spinner spinner" aria-hidden="true" />}
                            <span>{loading ? 'Creando canal…' : 'Crear'}</span>
                        </button>
                    </footer>
                </form>
            </div>
        </div>
    )
}

export default CreateChannelModal
