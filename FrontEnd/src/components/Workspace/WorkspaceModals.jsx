import { useWorkspaceContext } from '../../context/WorkspaceContext.jsx'
import useWorkspaceActions from '../../hooks/useWorkspaceActions.jsx'
import CreateChannelModal from '../modals/CreateChannelModal.jsx'
import EditChannelModal from '../modals/EditChannelModal.jsx'
import DeleteChannelModal from '../modals/DeleteChannelModal.jsx'
import DeleteDirectMessageModal from '../modals/DeleteDirectMessageModal.jsx'
import InviteMemberModal from '../modals/InviteMemberModal.jsx'
import WorkspaceMembersModal from '../modals/WorkspaceMembersModal.jsx'
import EditWorkspaceModal from '../modals/EditWorkspaceModal.jsx'
import DeleteWorkspaceModal from '../modals/DeleteWorkspaceModal.jsx'

function WorkspaceModals({
    modal_state,
    onChannelCreated,
    onChannelUpdated,
    onChannelDeleted,
    onDirectMessagesDeleted,
    onWorkspaceUpdated,
    onWorkspaceDeleted
}) {
    const {
        workspace_id,
        workspace_response,
        members_response,
        members_loading,
        members_error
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

    const workspace = workspace_response?.data?.workspace_selected
    const workspace_name = workspace?.nombre ?? 'Tu espacio de trabajo'
    const workspace_permissions = workspace_response?.data?.permissions ?? {}
    const members = members_response?.data?.members ?? []

    return (
        <>
            {modal_state.create_modal_open && (
                <CreateChannelModal
                    onClose={modal_state.closeCreateChannel}
                    onCreated={onChannelCreated}
                    onSubmit={create_channel.execute}
                    loading={create_channel.loading}
                    error={create_channel.error}
                />
            )}

            {modal_state.channel_to_edit && (
                <EditChannelModal
                    channel={modal_state.channel_to_edit}
                    onClose={modal_state.closeEditChannel}
                    onUpdated={onChannelUpdated}
                    onSubmit={update_channel.execute}
                    loading={update_channel.loading}
                    error={update_channel.error}
                />
            )}

            {modal_state.channel_to_delete && (
                <DeleteChannelModal
                    channel={modal_state.channel_to_delete}
                    onClose={modal_state.closeDeleteChannel}
                    onDeleted={onChannelDeleted}
                    onConfirm={delete_channel.execute}
                    loading={delete_channel.loading}
                    error={delete_channel.error}
                />
            )}

            {modal_state.direct_member_to_delete && (
                <DeleteDirectMessageModal
                    member={modal_state.direct_member_to_delete}
                    onClose={modal_state.closeDeleteDirectMessage}
                    onDeleted={onDirectMessagesDeleted}
                    onConfirm={delete_direct_messages.execute}
                    loading={delete_direct_messages.loading}
                    error={delete_direct_messages.error}
                />
            )}

            {modal_state.invite_modal_open && (
                <InviteMemberModal
                    assignable_roles={workspace_permissions.assignable_roles ?? []}
                    onClose={modal_state.closeInviteMember}
                    onSubmit={invite_member.execute}
                    loading={invite_member.loading}
                    error={invite_member.error}
                />
            )}

            {modal_state.members_modal_open && (
                <WorkspaceMembersModal
                    members={members}
                    loading={members_loading}
                    error={members_error}
                    onClose={modal_state.closeMembers}
                />
            )}

            {modal_state.edit_workspace_open && workspace && (
                <EditWorkspaceModal
                    workspace={workspace}
                    onClose={modal_state.closeEditWorkspace}
                    onUpdated={onWorkspaceUpdated}
                    onSubmit={update_workspace.execute}
                    loading={update_workspace.loading}
                    error={update_workspace.error}
                />
            )}

            {modal_state.delete_workspace_open && workspace && (
                <DeleteWorkspaceModal
                    workspace_name={workspace_name}
                    onClose={modal_state.closeDeleteWorkspace}
                    onDeleted={onWorkspaceDeleted}
                    onConfirm={delete_workspace.execute}
                    loading={delete_workspace.loading}
                    error={delete_workspace.error}
                />
            )}
        </>
    )
}

export default WorkspaceModals