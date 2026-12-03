import { useState } from 'react'
import { Link } from 'react-router'
import { useWorkspaceContext } from '../../context/WorkspaceContext.jsx'
import { getWorkspaceCapabilities } from '../../utils/workspacePermissions.js'
import WorkspaceSidebarHeader from './WorkspaceSidebarHeader.jsx'
import SidebarChannelsSection from './SidebarChannelsSection.jsx'
import SidebarDirectMessagesSection from './SidebarDirectMessagesSection.jsx'

function WorkspaceSidebar({
    mobile_open = false,
    onCloseMobile,
    selected_channel,
    selected_direct_member,
    direct_member_to_delete,
    onChannelSelected,
    onCreateChannel,
    onDirectMemberSelected,
    onDeleteDirectMessages,
    onInviteMember,
    onEditWorkspace,
    onDeleteWorkspace,
    onNewDirectMessage
}) {
    const {
        workspace_loading,
        workspace_response,
        channels_loading,
        channels_response,
        channels_error,
        direct_conversations_loading,
        direct_conversations_response,
        direct_conversations_error,
        current_user_id,
        workspace_permissions = {}
    } = useWorkspaceContext()

    const [promo_visible, setPromoVisible] = useState(true)
    const [favorites_open, setFavoritesOpen] = useState(true)

    const workspace = workspace_response?.data?.workspace_selected
    const workspace_name = workspace?.nombre ?? 'Tu espacio de trabajo'
    const is_loading = workspace_loading && !workspace

    const channels = channels_response?.data?.channels ?? []
    const direct_conversations = direct_conversations_response?.data?.conversations ?? []

    const {
        can_create_channels,
        can_manage_members,
        can_edit_workspace,
        can_delete_workspace
    } = getWorkspaceCapabilities(workspace_permissions)

    return (
        <aside
            id="workspace-sidebar"
            className={'workspace-sidebar' + (mobile_open ? ' workspace-sidebar--open' : '')}
            aria-label="Navegación del espacio de trabajo"
        >
            <Link className="workspace-sidebar__back-link" to="/">
                <span aria-hidden="true">←</span>
                <span>Volver a mis espacios</span>
            </Link>

            <WorkspaceSidebarHeader
                workspace={workspace}
                workspace_name={workspace_name}
                is_loading={is_loading}
                can_edit_workspace={can_edit_workspace}
                can_delete_workspace={can_delete_workspace}
                onEditWorkspace={onEditWorkspace}
                onDeleteWorkspace={onDeleteWorkspace}
                onNewDirectMessage={onNewDirectMessage}
                onCloseMobile={onCloseMobile}
            />

            {promo_visible && (
                <div className="workspace-sidebar__promo">
                    <div className="workspace-sidebar__promo-badge" aria-hidden="true">🏷️</div>
                    <div className="workspace-sidebar__promo-text">
                        <strong>Consigue un 50 % de descuento en Pro</strong>
                        <span>Solo tienes 6 días para disfrutar de esta oferta</span>
                    </div>
                    <button
                        type="button"
                        className="workspace-sidebar__promo-close"
                        onClick={() => setPromoVisible(false)}
                        aria-label="Cerrar aviso"
                    >
                        ×
                    </button>
                </div>
            )}

            <div className="workspace-sidebar__search">
                <span aria-hidden="true">🔍</span>
                <span>Buscar una conversación...</span>
            </div>

            <nav className="workspace-sidebar__scroll" aria-label="Canales y miembros">
                <ul className="workspace-sidebar__quick-links list-reset">
                    <li className="workspace-sidebar__quick-item">
                        <span className="workspace-sidebar__quick-icon" aria-hidden="true">🎧</span>
                        <span>Juntas</span>
                    </li>
                    <li className="workspace-sidebar__quick-item">
                        <span className="workspace-sidebar__quick-icon" aria-hidden="true">📒</span>
                        <span>Directorios</span>
                    </li>
                </ul>

                <section className="workspace-sidebar__section">
                    <button
                        type="button"
                        className="workspace-sidebar__section-toggle"
                        onClick={() => setFavoritesOpen((previous) => !previous)}
                        aria-expanded={favorites_open}
                    >
                        <span className="workspace-sidebar__caret" aria-hidden="true">
                            {favorites_open ? '▾' : '▸'}
                        </span>
                        <h2 className="workspace-sidebar__section-title">Favoritos</h2>
                    </button>

                    {favorites_open && (
                        <p className="workspace-sidebar__hint">
                            Arrastra y suelta contenido importante aquí
                        </p>
                    )}
                </section>

                <SidebarChannelsSection
                    channels={channels}
                    loading={channels_loading && !channels_response}
                    error={channels_error}
                    selected_channel={selected_channel}
                    can_create_channels={can_create_channels}
                    onChannelSelected={onChannelSelected}
                    onCreateChannel={onCreateChannel}
                />

                <SidebarDirectMessagesSection
                    conversations={direct_conversations}
                    loading={direct_conversations_loading && !direct_conversations_response}
                    error={direct_conversations_error}
                    current_user_id={current_user_id}
                    selected_direct_member={selected_direct_member}
                    direct_member_to_delete={direct_member_to_delete}
                    onDirectMemberSelected={onDirectMemberSelected}
                    onDeleteDirectMessages={onDeleteDirectMessages}
                    onNewDirectMessage={onNewDirectMessage}
                />

                {can_manage_members && (
                    <section className="workspace-sidebar__section workspace-sidebar__member-actions">
                        <button
                            type="button"
                            className="workspace-sidebar__create"
                            onClick={onInviteMember}
                        >
                            <span className="workspace-sidebar__create-icon" aria-hidden="true">
                                +
                            </span>
                            Invitar a otros
                        </button>
                    </section>
                )}
            </nav>
        </aside>
    )
}

export default WorkspaceSidebar