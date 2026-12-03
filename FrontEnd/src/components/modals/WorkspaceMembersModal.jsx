import { useEffect, useRef } from 'react'
import { getInitials, getMemberColor } from '../../utils/user.js'
import Alert from '../Alert/Alert.jsx'

const ROLE_LABELS = {
    owner: 'Owner',
    admin: 'Admin',
    user: 'User'
}

function WorkspaceMembersModal({ members, loading, error, onClose }) {
    const close_button_ref = useRef(null)

    useEffect(() => {
        close_button_ref.current?.focus()

        function handleKeyDown(event) {
            if (event.key === 'Escape') {
                onClose()
            }
        }

        document.addEventListener('keydown', handleKeyDown)

        return () => {
            document.removeEventListener('keydown', handleKeyDown)
        }
    }, [onClose])

    return (
        <div
            className="create-channel__overlay"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                    onClose()
                }
            }}
        >
            <div
                className="create-channel workspace-members-modal theme-dark"
                role="dialog"
                aria-modal="true"
                aria-labelledby="workspace-members-title"
            >
                <header className="create-channel__header">
                    <div>
                        <h2 className="create-channel__title" id="workspace-members-title">
                            Miembros del espacio de trabajo
                        </h2>
                        <p className="create-channel__subtitle">
                            Personas que forman parte de este espacio.
                        </p>
                    </div>

                    <button
                        ref={close_button_ref}
                        type="button"
                        className="create-channel__close icon-btn"
                        onClick={onClose}
                        aria-label="Cerrar"
                    >
                        ×
                    </button>
                </header>

                <div className="create-channel__form">
                    {loading && <p className="workspace-sidebar__hint">Cargando miembros…</p>}

                    {error && (
                        <Alert variant="error" title="No pudimos cargar los miembros">
                            {error}
                        </Alert>
                    )}

                    {!loading && !error && members.length === 0 && (
                        <p className="workspace-sidebar__hint">
                            No hay miembros para mostrar.
                        </p>
                    )}

                    {!error && members.length > 0 && (
                        <ul className="workspace-sidebar__members list-reset">
                            {members.map((member) => (
                                <li key={member.member_id}>
                                    <div className="workspace-sidebar__member-row">
                                        <div className="workspace-sidebar__member">
                                            <span
                                                className="workspace-sidebar__member-avatar avatar"
                                                style={{ backgroundColor: getMemberColor(member.username) }}
                                                aria-hidden="true"
                                            >
                                                {getInitials(member.username)}
                                            </span>
                                            <span className="workspace-members-modal__details">
                                                <span className="workspace-members-modal__name">
                                                    {member.username}
                                                </span>
                                                <span className="workspace-members-modal__email">
                                                    {member.email ?? 'Email no disponible'}
                                                </span>
                                                <span className="workspace-members-modal__role">
                                                    {ROLE_LABELS[member.member_rol] ?? member.member_rol}
                                                </span>
                                            </span>
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </div>
    )
}

export default WorkspaceMembersModal
