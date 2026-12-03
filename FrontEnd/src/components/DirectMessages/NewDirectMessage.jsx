import { getInitials, getMemberColor } from '../../utils/user.js'
import Alert from '../Alert/Alert.jsx'

function NewDirectMessage({ members, loading, error, onSelectMember }) {
    return (
        <section className="workspace-main__new-message" aria-labelledby="new-message-title">
            <header className="workspace-main__header">
                <div className="workspace-main__title-group">
                    <h1 className="workspace-main__title" id="new-message-title">
                        Nuevo mensaje
                    </h1>
                    <p className="workspace-main__description">
                        Elegí una persona para iniciar una conversación directa.
                    </p>
                </div>
            </header>

            <div className="workspace-main__new-message-body">
                <p className="workspace-main__new-message-label">Para:</p>

                {loading && (
                    <p className="workspace-main__new-message-hint">Cargando miembros…</p>
                )}

                {error && (
                    <Alert variant="error" title="No pudimos cargar los miembros">
                        {error}
                    </Alert>
                )}

                {!loading && !error && members.length === 0 && (
                    <p className="workspace-main__new-message-hint">
                        No hay miembros disponibles.
                    </p>
                )}

                {!error && members.length > 0 && (
                    <ul className="workspace-main__new-message-list list-reset">
                        {members.map((member) => (
                            <li key={member.member_id}>
                                <button
                                    type="button"
                                    className="workspace-main__new-message-member"
                                    onClick={() => onSelectMember(member)}
                                >
                                    <span
                                        className="workspace-sidebar__member-avatar avatar"
                                        style={{ backgroundColor: getMemberColor(member.username) }}
                                        aria-hidden="true"
                                    >
                                        {getInitials(member.username)}
                                    </span>
                                    <span className="workspace-main__new-message-member-info">
                                        <strong>{member.username}</strong>
                                        <span>{member.email ?? 'Email no disponible'}</span>
                                    </span>
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </section>
    )
}

export default NewDirectMessage
