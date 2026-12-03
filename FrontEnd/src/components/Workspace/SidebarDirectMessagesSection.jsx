import { useState } from 'react'
import { getInitials, getMemberColor } from '../../utils/user.js'

function SidebarDirectMessagesSection({
    conversations,
    loading,
    error,
    current_user_id,
    selected_direct_member,
    direct_member_to_delete,
    onDirectMemberSelected,
    onDeleteDirectMessages,
    onNewDirectMessage
}) {
    const [dms_open, setDmsOpen] = useState(true)

    function handleDeleteClick(event, member) {
        event.stopPropagation()
        onDeleteDirectMessages(member)
    }

    return (
        <section className="workspace-sidebar__section">
            <div className="workspace-sidebar__section-heading">
                <button
                    type="button"
                    className="workspace-sidebar__section-toggle"
                    onClick={() => setDmsOpen((previous) => !previous)}
                    aria-expanded={dms_open}
                >
                    <span className="workspace-sidebar__caret" aria-hidden="true">
                        {dms_open ? '▾' : '▸'}
                    </span>
                    <h2 className="workspace-sidebar__section-title">Mensajes directos</h2>
                </button>
                <button
                    type="button"
                    className="workspace-sidebar__create-icon workspace-sidebar__section-new-message"
                    onClick={onNewDirectMessage}
                    aria-label="Nuevo mensaje"
                    title="Nuevo mensaje"
                >
                    +
                </button>
            </div>

            {dms_open && (
                <>
                    {loading && (
                        <p className="workspace-sidebar__hint">Cargando conversaciones…</p>
                    )}

                    {error && (
                        <p className="workspace-sidebar__hint workspace-sidebar__hint--error">
                            {error}
                        </p>
                    )}

                    {!loading && !error && conversations.length === 0 && (
                        <p className="workspace-sidebar__hint">
                            Todavía no hay conversaciones directas.
                        </p>
                    )}

                    {conversations.length > 0 && (
                        <ul className="workspace-sidebar__members list-reset">
                            {conversations.map((conversation) => {
                                const is_current_member = String(conversation.user_id) === String(current_user_id)
                                const is_selected = selected_direct_member?.user_id === conversation.user_id

                                return (
                                    <li key={conversation.user_id}>
                                        <div className="workspace-sidebar__member-row">
                                            <button
                                                type="button"
                                                className={
                                                    'workspace-sidebar__member' +
                                                    (is_selected ? ' workspace-sidebar__member--active' : '')
                                                }
                                                onClick={() => onDirectMemberSelected(conversation)}
                                                title={
                                                    is_current_member
                                                        ? 'Abrir tu conversación'
                                                        : `Abrir conversación con ${conversation.username}`
                                                }
                                            >
                                                <span
                                                    className="workspace-sidebar__member-avatar avatar"
                                                    style={{ backgroundColor: getMemberColor(conversation.username) }}
                                                    aria-hidden="true"
                                                >
                                                    {getInitials(conversation.username)}
                                                </span>
                                                <span className="workspace-sidebar__member-info">
                                                    <span className="workspace-sidebar__member-name">
                                                        {is_current_member
                                                            ? `${conversation.username} (vos)`
                                                            : conversation.username}
                                                    </span>
                                                </span>
                                            </button>
                                            <button
                                                type="button"
                                                className="workspace-sidebar__member-delete icon-btn"
                                                onClick={(event) => handleDeleteClick(event, conversation)}
                                                disabled={direct_member_to_delete?.user_id === conversation.user_id}
                                                aria-label={`Eliminar conversación con ${conversation.username}`}
                                                title="Eliminar conversación"
                                            >
                                                ×
                                            </button>
                                        </div>
                                    </li>
                                )
                            })}
                        </ul>
                    )}
                </>
            )}
        </section>
    )
}

export default SidebarDirectMessagesSection