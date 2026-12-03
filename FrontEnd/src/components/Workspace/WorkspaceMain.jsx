import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import Alert from '../Alert/Alert.jsx'
import ChannelMessages from '../ChannelMessages/ChannelMessages.jsx'
import DirectMessages from '../DirectMessages/DirectMessages.jsx'
import NewDirectMessage from '../DirectMessages/NewDirectMessage.jsx'

function WorkspaceMain({
    workspace_error,
    workspace_name,
    selected_direct_member,
    new_message_open,
    onClearDirectMember,
    selected_channel,
    workspace_id,
    can_delete_channels,
    can_edit_channels,
    can_create_channels,
    onDeleteChannel,
    onEditChannel,
    onCreateChannel,
    onOpenMembers,
    members,
    members_loading,
    members_error,
    onSelectNewMessageMember
}) {
    const [channel_menu_open, setChannelMenuOpen] = useState(false)
    const channel_menu_ref = useRef(null)

    useEffect(() => {
        setChannelMenuOpen(false)
    }, [selected_channel?._id])

    useEffect(() => {
        if (!channel_menu_open) {
            return
        }

        function handlePointerDown(event) {
            if (!channel_menu_ref.current?.contains(event.target)) {
                setChannelMenuOpen(false)
            }
        }

        function handleKeyDown(event) {
            if (event.key === 'Escape') {
                setChannelMenuOpen(false)
            }
        }

        document.addEventListener('mousedown', handlePointerDown)
        document.addEventListener('keydown', handleKeyDown)

        return () => {
            document.removeEventListener('mousedown', handlePointerDown)
            document.removeEventListener('keydown', handleKeyDown)
        }
    }, [channel_menu_open])

    return (
        <main className="workspace-main theme-dark">
            {workspace_error && (
                <div className="workspace-main__feedback">
                    <Alert variant="error" title="No pudimos cargar el espacio de trabajo">
                        {workspace_error}
                    </Alert>
                    <Link className="workspace-main__back" to="/">
                        Volver a mis espacios de trabajo
                    </Link>
                </div>
            )}

            {!workspace_error && new_message_open && (
                <NewDirectMessage
                    members={members}
                    loading={members_loading}
                    error={members_error}
                    onSelectMember={onSelectNewMessageMember}
                />
            )}

            {!workspace_error && !new_message_open && selected_direct_member && (
                <>
                    <header className="workspace-main__header">
                        <div className="workspace-main__title-group">
                            <h1 className="workspace-main__title" id="workspace-main-title">
                                <span className="workspace-main__hash" aria-hidden="true">@</span>
                                {selected_direct_member.username}
                            </h1>
                            <p className="workspace-main__description truncate">Mensaje directo privado</p>
                        </div>
                        <button
                            type="button"
                            className="workspace-main__dm-back btn btn--secondary"
                            onClick={onClearDirectMember}
                        >
                            Volver al canal
                        </button>
                    </header>
                    <DirectMessages member={selected_direct_member} />
                </>
            )}

            {!workspace_error && !new_message_open && !selected_direct_member && selected_channel && (
                <>
                    <header className="workspace-main__header">
                        <div className="workspace-main__title-group">
                            <h1 className="workspace-main__title" id="workspace-main-title">
                                <span className="workspace-main__hash" aria-hidden="true">#</span>
                                {selected_channel.nombre}
                            </h1>
                            {selected_channel.descripcion && (
                                <p className="workspace-main__description truncate">
                                    {selected_channel.descripcion}
                                </p>
                            )}
                        </div>

                        <div className="workspace-main__actions" ref={channel_menu_ref}>
                            <button
                                type="button"
                                className="workspace-main__menu-button icon-btn"
                                onClick={onOpenMembers}
                                aria-label="Ver miembros del espacio de trabajo"
                                title="Ver miembros del espacio de trabajo"
                            >
                                👥
                            </button>

                            {(can_edit_channels || can_delete_channels) && (
                                <>
                                    <button
                                        type="button"
                                        className="workspace-main__menu-button icon-btn"
                                        onClick={() => setChannelMenuOpen((is_open) => !is_open)}
                                        aria-label="Opciones del canal"
                                        aria-haspopup="menu"
                                        aria-expanded={channel_menu_open}
                                        title="Opciones del canal"
                                    >
                                        <svg
                                            viewBox="0 0 24 24"
                                            width="20"
                                            height="20"
                                            aria-hidden="true"
                                            focusable="false"
                                        >
                                            <circle cx="5" cy="12" r="2" fill="currentColor" />
                                            <circle cx="12" cy="12" r="2" fill="currentColor" />
                                            <circle cx="19" cy="12" r="2" fill="currentColor" />
                                        </svg>
                                    </button>

                                    {channel_menu_open && (
                                        <div className="workspace-main__menu menu" role="menu">
                                            {can_edit_channels && (
                                                <button
                                                    type="button"
                                                    className="workspace-main__menu-item menu__item"
                                                    role="menuitem"
                                                    onClick={() => {
                                                        setChannelMenuOpen(false)
                                                        onEditChannel(selected_channel)
                                                    }}
                                                >
                                                    <span>Editar canal</span>
                                                </button>
                                            )}

                                            {can_delete_channels && (
                                                <button
                                                    type="button"
                                                    className="workspace-main__menu-item menu__item menu__item--danger"
                                                    role="menuitem"
                                                    onClick={() => {
                                                        setChannelMenuOpen(false)
                                                        onDeleteChannel(selected_channel)
                                                    }}
                                                >
                                                    <svg
                                                        className="workspace-main__menu-item-icon"
                                                        viewBox="0 0 24 24"
                                                        width="16"
                                                        height="16"
                                                        aria-hidden="true"
                                                        focusable="false"
                                                    >
                                                        <path
                                                            fill="currentColor"
                                                            d="M9 3h6l1 2h4v2H4V5h4l1-2Zm-3 6h12l-1 12H7L6 9Zm4 2v8h2v-8h-2Zm4 0v8h2v-8h-2Z"
                                                        />
                                                    </svg>
                                                    <span>Eliminar canal</span>
                                                </button>
                                            )}
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    </header>

                    <ChannelMessages
                        workspace_id={workspace_id}
                        channel={selected_channel}
                    />
                </>
            )}

            {!workspace_error && !new_message_open && !selected_channel && (
                <section className="workspace-main__empty">
                    <span className="workspace-main__empty-icon" aria-hidden="true">#</span>
                    <h1 className="workspace-main__empty-title" id="workspace-main-title">
                        Bienvenido a {workspace_name}
                    </h1>
                    <p className="workspace-main__empty-text">
                        Este espacio de trabajo todavía no tiene canales.
                        {can_create_channels
                            ? ' Creá el primero para empezar a conversar con tu equipo.'
                            : ' Un administrador del espacio puede crear el primero.'}
                    </p>
                    {can_create_channels && (
                        <button
                            type="button"
                            className="workspace-main__empty-action btn btn--primary"
                            onClick={onCreateChannel}
                        >
                            Crear un canal
                        </button>
                    )}
                </section>
            )}
        </main>
    )
}

export default WorkspaceMain
