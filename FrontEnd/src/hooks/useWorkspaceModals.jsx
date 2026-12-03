import { useState } from 'react'

export default function useWorkspaceModals({
    create_channel,
    update_channel,
    delete_channel,
    delete_direct_messages,
    invite_member,
    update_workspace,
    delete_workspace
}) {
    const [create_modal_open, setCreateModalOpen] = useState(false)
    const [channel_to_edit, setChannelToEdit] = useState(null)
    const [invite_modal_open, setInviteModalOpen] = useState(false)
    const [channel_to_delete, setChannelToDelete] = useState(null)
    const [direct_member_to_delete, setDirectMemberToDelete] = useState(null)
    const [members_modal_open, setMembersModalOpen] = useState(false)
    const [edit_workspace_open, setEditWorkspaceOpen] = useState(false)
    const [delete_workspace_open, setDeleteWorkspaceOpen] = useState(false)

    function openCreateChannel() {
        setCreateModalOpen(true)
    }

    function hideCreateChannel() {
        setCreateModalOpen(false)
    }

    function closeCreateChannel() {
        create_channel.reset()
        hideCreateChannel()
    }

    function openEditChannel(channel) {
        setChannelToEdit(channel)
    }

    function hideEditChannel() {
        setChannelToEdit(null)
    }

    function closeEditChannel() {
        update_channel.reset()
        hideEditChannel()
    }

    function openDeleteChannel(channel) {
        setChannelToDelete(channel)
    }

    function hideDeleteChannel() {
        setChannelToDelete(null)
    }

    function closeDeleteChannel() {
        delete_channel.reset()
        hideDeleteChannel()
    }

    function openDeleteDirectMessage(member) {
        setDirectMemberToDelete(member)
    }

    function hideDeleteDirectMessage() {
        setDirectMemberToDelete(null)
    }

    function closeDeleteDirectMessage() {
        delete_direct_messages.reset()
        hideDeleteDirectMessage()
    }

    function openInviteMember() {
        setInviteModalOpen(true)
    }

    function closeInviteMember() {
        invite_member.reset()
        setInviteModalOpen(false)
    }

    function openMembers() {
        setMembersModalOpen(true)
    }

    function closeMembers() {
        setMembersModalOpen(false)
    }

    function openEditWorkspace() {
        setEditWorkspaceOpen(true)
    }

    function hideEditWorkspace() {
        setEditWorkspaceOpen(false)
    }

    function closeEditWorkspace() {
        update_workspace.reset()
        hideEditWorkspace()
    }

    function openDeleteWorkspace() {
        setDeleteWorkspaceOpen(true)
    }

    function hideDeleteWorkspace() {
        setDeleteWorkspaceOpen(false)
    }

    function closeDeleteWorkspace() {
        delete_workspace.reset()
        hideDeleteWorkspace()
    }

    return {
        create_modal_open,
        channel_to_edit,
        invite_modal_open,
        channel_to_delete,
        direct_member_to_delete,
        members_modal_open,
        edit_workspace_open,
        delete_workspace_open,
        openCreateChannel,
        hideCreateChannel,
        closeCreateChannel,
        openEditChannel,
        hideEditChannel,
        closeEditChannel,
        openDeleteChannel,
        hideDeleteChannel,
        closeDeleteChannel,
        openDeleteDirectMessage,
        hideDeleteDirectMessage,
        closeDeleteDirectMessage,
        openInviteMember,
        closeInviteMember,
        openMembers,
        closeMembers,
        openEditWorkspace,
        hideEditWorkspace,
        closeEditWorkspace,
        openDeleteWorkspace,
        hideDeleteWorkspace,
        closeDeleteWorkspace
    }
}
