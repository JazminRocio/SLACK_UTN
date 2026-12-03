import { useState } from 'react'
import { useNavigate } from 'react-router'

export default function useWorkspaceNavigation({ workspace_id, channel_id, channels }) {
    const navigate = useNavigate()
    const [selected_direct_member, setSelectedDirectMember] = useState(null)
    const [new_message_open, setNewMessageOpen] = useState(false)

    const selected_channel_id = channel_id ?? null
    const selected_channel = channels.find(
        (channel) => channel._id === selected_channel_id
    ) ?? (selected_channel_id ? null : channels[0] ?? null)

    function handleChannelSelected(selected_id) {
        setSelectedDirectMember(null)
        setNewMessageOpen(false)
        navigate(`/workspaces/${workspace_id}/channels/${selected_id}`)
    }

    function handleWorkspaceHome() {
        setSelectedDirectMember(null)
        setNewMessageOpen(false)

        const general_channel = channels.find(
            (channel) => channel.nombre === 'general'
        )

        navigate(
            general_channel
                ? `/workspaces/${workspace_id}/channels/${general_channel._id}`
                : `/workspaces/${workspace_id}/channels`
        )
    }

    function handleDirectMemberSelected(member) {
        setNewMessageOpen(false)
        setSelectedDirectMember(member)
    }

    function handleNewDirectMessage() {
        setSelectedDirectMember(null)
        setNewMessageOpen(true)
    }

    function navigateToChannel(next_channel_id) {
        navigate(`/workspaces/${workspace_id}/channels/${next_channel_id}`)
    }

    function navigateToWorkspaceChannels() {
        navigate(`/workspaces/${workspace_id}/channels`)
    }

    function navigateToWorkspaceHome() {
        navigate('/')
    }

    return {
        selected_direct_member,
        new_message_open,
        selected_channel_id,
        selected_channel,
        handleChannelSelected,
        handleWorkspaceHome,
        handleDirectMemberSelected,
        handleNewDirectMessage,
        clearSelectedDirectMember: () => setSelectedDirectMember(null),
        navigateToChannel,
        navigateToWorkspaceChannels,
        navigateToWorkspaceHome
    }
}
