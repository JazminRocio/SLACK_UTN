import { useEffect, useRef } from 'react'
import Alert from '../Alert/Alert.jsx'

function DeleteDirectMessageModal({ member, onClose, onDeleted, onConfirm, loading, error }) {
    const cancel_button_ref = useRef(null)

    useEffect(() => {
        cancel_button_ref.current?.focus()
    }, [])

    useEffect(() => {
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

    async function handleConfirm() {
        if (loading) {
            return
        }

        const response = await onConfirm(member.user_id)

        if (response) {
            onDeleted()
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
                className="create-channel delete-channel"
                role="dialog"
                aria-modal="true"
                aria-labelledby="delete-direct-message-title"
                aria-describedby="delete-direct-message-description"
            >
                <header className="create-channel__header">
                    <div>
                        <h2 className="create-channel__title" id="delete-direct-message-title">
                            Eliminar chat
                        </h2>
                        <p className="create-channel__subtitle" id="delete-direct-message-description">
                            Esta acción no se puede deshacer.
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

                <div className="create-channel__form" aria-busy={loading}>
                    <p className="delete-channel__question">
                        ¿Estás seguro de que querés eliminar el chat con{' '}
                        <strong>{member.username}</strong>?
                    </p>
                    <p className="delete-channel__warning">
                        Se eliminarán todos los mensajes de esta conversación.
                    </p>

                    {error && (
                        <Alert variant="error" title="No pudimos eliminar el chat">
                            {error}
                        </Alert>
                    )}

                    <footer className="create-channel__footer">
                        <button
                            ref={cancel_button_ref}
                            type="button"
                            className="create-channel__cancel btn btn--secondary"
                            onClick={onClose}
                            disabled={loading}
                        >
                            Cancelar
                        </button>
                        <button
                            type="button"
                            className="create-channel__submit btn btn--danger"
                            onClick={handleConfirm}
                            disabled={loading}
                        >
                            {loading && <span className="create-channel__spinner spinner" aria-hidden="true" />}
                            <span>{loading ? 'Eliminando…' : 'Eliminar chat'}</span>
                        </button>
                    </footer>
                </div>
            </div>
        </div>
    )
}

export default DeleteDirectMessageModal
