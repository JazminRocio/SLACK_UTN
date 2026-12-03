import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { useWorkspaceContext } from '../../context/WorkspaceContext.jsx'
import WorkspaceRail from '../../components/Workspace/WorkspaceRail.jsx'
import WorkspaceSidebar from '../../components/Workspace/WorkspaceSidebar.jsx'
import WorkspaceMain from '../../components/Workspace/WorkspaceMain.jsx'
import WorkspaceModals from '../../components/Workspace/WorkspaceModals.jsx'
import useWorkspaceActions from '../../hooks/useWorkspaceActions.jsx'
import useWorkspaceModals from '../../hooks/useWorkspaceModals.jsx'
import useWorkspaceNavigation from '../../hooks/useWorkspaceNavigation.jsx'
import { getWorkspaceCapabilities } from '../../utils/workspacePermissions.js'
import './WorkspaceScreen.css'

function WorkspaceScreen() {
    const { channel_id } = useParams()
    const {
        workspace_id,
        workspace_loading,
        workspace_response,
        workspace_error,
        members_loading,
        members_response,
        members_error,
        channels_response,
        reloadChannels,
        reloadWorkspace,
        removeChannelFromList,
        removeDirectConversationFromList,
        workspace_permissions = {}
    } = useWorkspaceContext()

    const {
        create_channel,
        update_channel,
        delete_channel,
        delete_direct_messages,
        invite_member,
        update_workspace,
        delete_workspace
    } = useWorkspaceActions(workspace_id)

    const modal_state = useWorkspaceModals({
        create_channel,
        update_channel,
        delete_channel,
        delete_direct_messages,
        invite_member,
        update_workspace,
        delete_workspace
    })

    const channels = channels_response?.data?.channels ?? []
    const {
        selected_direct_member,
        new_message_open,
        selected_channel_id,
        selected_channel,
        handleChannelSelected,
        handleWorkspaceHome,
        handleDirectMemberSelected,
        handleNewDirectMessage,
        clearSelectedDirectMember,
        navigateToChannel,
        navigateToWorkspaceChannels,
        navigateToWorkspaceHome
    } = useWorkspaceNavigation({
        workspace_id,
        channel_id,
        channels
    })

    const workspace = workspace_response?.data?.workspace_selected
    const members = members_response?.data?.members ?? []
    const workspace_name = workspace?.nombre ?? 'Tu espacio de trabajo'
    const workspace_initial = (workspace_name.trim()[0] ?? 'W').toUpperCase()

    /*
        En mobile (<= 745px) el rail y la barra lateral se convierten en un
        drawer. Este estado controla si esta abierto y se cierra al navegar,
        con Escape o al volver a un ancho de escritorio.
    */
    const [mobile_sidebar_open, setMobileSidebarOpen] = useState(false)

    function closeMobileSidebar() {
        setMobileSidebarOpen(false)
    }

    useEffect(() => {
        if (!mobile_sidebar_open) {
            return
        }

        function handleKeyDown(event) {
            if (event.key === 'Escape') {
                closeMobileSidebar()
            }
        }

        document.addEventListener('keydown', handleKeyDown)

        return () => {
            document.removeEventListener('keydown', handleKeyDown)
        }
    }, [mobile_sidebar_open])

    useEffect(() => {
        const desktop_query = window.matchMedia('(min-width: 746px)')

        function handleBreakpointChange(event) {
            if (event.matches) {
                closeMobileSidebar()
            }
        }

        desktop_query.addEventListener('change', handleBreakpointChange)

        return () => {
            desktop_query.removeEventListener('change', handleBreakpointChange)
        }
    }, [])

    function handleChannelSelectedMobile(selected_id) {
        closeMobileSidebar()
        handleChannelSelected(selected_id)
    }

    function handleDirectMemberSelectedMobile(member) {
        closeMobileSidebar()
        handleDirectMemberSelected(member)
    }

    function handleNewDirectMessageMobile() {
        closeMobileSidebar()
        handleNewDirectMessage()
    }

    const {
        can_delete_channels,
        can_create_channels,
        can_edit_channels,
        can_open_members = true,
        can_edit_workspace,
        can_delete_workspace
    } = getWorkspaceCapabilities(workspace_permissions)

    function handleDirectMessagesDeleted() {
        const deleted_user_id = modal_state.direct_member_to_delete?.user_id

        if (String(selected_direct_member?.user_id) === String(deleted_user_id)) {
            clearSelectedDirectMember()
        }

        removeDirectConversationFromList(deleted_user_id)
        modal_state.hideDeleteDirectMessage()
    }

    function handleChannelCreated(channel_created) {
        modal_state.hideCreateChannel()

        if (channel_created?._id) {
            navigateToChannel(channel_created._id)
        }

        reloadChannels()
    }

    function handleChannelDeleted(deleted_channel_id) {
        modal_state.hideDeleteChannel()
        removeChannelFromList(deleted_channel_id)

        if (String(selected_channel_id) === String(deleted_channel_id)) {
            navigateToWorkspaceChannels()
        }
    }

    function handleChannelUpdated() {
        modal_state.hideEditChannel()
        reloadChannels()
    }

    function handleWorkspaceUpdated() {
        modal_state.hideEditWorkspace()
        reloadWorkspace()
    }

    function handleWorkspaceDeleted() {
        modal_state.hideDeleteWorkspace()
        navigateToWorkspaceHome()
    }

    return (
        <div className="workspace-layout">
            <WorkspaceRail
                workspace_initial={workspace_initial}
                can_create_channels={can_create_channels}
                onCreateChannel={modal_state.openCreateChannel}
                onHome={handleWorkspaceHome}
            />

            <div className="workspace-content-shell">
                <header className="workspace-mobile-bar theme-dark">
                    <button
                        type="button"
                        className="workspace-mobile-bar__toggle icon-btn"
                        onClick={() => setMobileSidebarOpen(true)}
                        aria-label="Abrir navegación del espacio de trabajo"
                        aria-expanded={mobile_sidebar_open}
                        aria-controls="workspace-sidebar"
                    >
                        <span aria-hidden="true">☰</span>
                    </button>

                    <Link
                        className="workspace-mobile-bar__badge avatar"
                        to="/"
                        title="Volver a mis espacios de trabajo"
                    >
                        {workspace_initial}
                    </Link>

                    <span className="workspace-mobile-bar__name truncate">
                        {workspace_name}
                    </span>
                </header>

                {mobile_sidebar_open && (
                    <button
                        type="button"
                        className="workspace-sidebar-overlay"
                        aria-label="Cerrar navegación"
                        onClick={closeMobileSidebar}
                    />
                )}

                <WorkspaceSidebar
                    mobile_open={mobile_sidebar_open}
                    onCloseMobile={closeMobileSidebar}
                    selected_channel={selected_channel}
                    selected_direct_member={selected_direct_member}
                    direct_member_to_delete={modal_state.direct_member_to_delete}
                    onChannelSelected={handleChannelSelectedMobile}
                    onCreateChannel={() => {
                        closeMobileSidebar()
                        modal_state.openCreateChannel()
                    }}
                    onDirectMemberSelected={handleDirectMemberSelectedMobile}
                    onDeleteDirectMessages={(...args) => {
                        closeMobileSidebar()
                        modal_state.openDeleteDirectMessage(...args)
                    }}
                    onInviteMember={() => {
                        closeMobileSidebar()
                        modal_state.openInviteMember()
                    }}
                    onEditWorkspace={() => {
                        closeMobileSidebar()
                        modal_state.openEditWorkspace()
                    }}
                    onDeleteWorkspace={() => {
                        closeMobileSidebar()
                        modal_state.openDeleteWorkspace()
                    }}
                    onNewDirectMessage={handleNewDirectMessageMobile}
                />

                <WorkspaceMain
                    workspace_error={workspace_error}
                    workspace_name={workspace_name}
                    selected_direct_member={selected_direct_member}
                    new_message_open={new_message_open}
                    onClearDirectMember={clearSelectedDirectMember}
                    selected_channel={selected_channel}
                    workspace_id={workspace_id}
                    can_delete_channels={can_delete_channels}
                    can_edit_channels={can_edit_channels}
                    can_create_channels={can_create_channels}
                    onDeleteChannel={modal_state.openDeleteChannel}
                    onEditChannel={modal_state.openEditChannel}
                    onCreateChannel={modal_state.openCreateChannel}
                    onOpenMembers={can_open_members ? modal_state.openMembers : undefined}
                    members={members}
                    members_loading={members_loading && !members_response}
                    members_error={members_error}
                    onSelectNewMessageMember={handleDirectMemberSelected}
                />
            </div>

            <WorkspaceModals
                modal_state={modal_state}
                onChannelCreated={handleChannelCreated}
                onChannelUpdated={handleChannelUpdated}
                onChannelDeleted={handleChannelDeleted}
                onDirectMessagesDeleted={handleDirectMessagesDeleted}
                onWorkspaceUpdated={handleWorkspaceUpdated}
                onWorkspaceDeleted={handleWorkspaceDeleted}
            />
        </div>
    )
}

export default WorkspaceScreen