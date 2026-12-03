import { useState } from 'react'
import { createChannel, deleteChannel, updateChannel } from '../services/channelService.js'
import { deleteWorkspace, updateWorkspace } from '../services/workspaceService.js'
import { deleteDirectMessages } from '../services/directMessageService.js'
import { createInvitation } from '../services/invitationService.js'

function useAsyncAction() {
    const [loading, setLoading] = useState(false)
    const [response, setResponse] = useState(null)
    const [error, setError] = useState(null)

    async function execute(request_fn) {
        if (loading) {
            return null
        }

        setLoading(true)
        setResponse(null)
        setError(null)

        try {
            const request_response = await request_fn()
            setResponse(request_response)
            return request_response
        }
        catch (request_error) {
            setError(request_error.message)
            return null
        }
        finally {
            setLoading(false)
        }
    }

    function reset() {
        setLoading(false)
        setResponse(null)
        setError(null)
    }

    return { loading, response, error, execute, reset }
}

export default function useWorkspaceActions(workspace_id) {
    const create_channel_action = useAsyncAction()
    const update_channel_action = useAsyncAction()
    const delete_channel_action = useAsyncAction()
    const delete_direct_messages_action = useAsyncAction()
    const invite_member_action = useAsyncAction()
    const update_workspace_action = useAsyncAction()
    const delete_workspace_action = useAsyncAction()

    return {
        create_channel: {
            ...create_channel_action,
            execute: (name, description) => create_channel_action.execute(
                () => createChannel(workspace_id, name, description)
            )
        },
        update_channel: {
            ...update_channel_action,
            execute: (channel_id, name, description) => update_channel_action.execute(
                () => updateChannel(workspace_id, channel_id, name, description)
            )
        },
        delete_channel: {
            ...delete_channel_action,
            execute: (channel_id) => delete_channel_action.execute(
                () => deleteChannel(workspace_id, channel_id)
            )
        },
        delete_direct_messages: {
            ...delete_direct_messages_action,
            execute: (user_id) => delete_direct_messages_action.execute(
                () => deleteDirectMessages(user_id)
            )
        },
        invite_member: {
            ...invite_member_action,
            execute: (email, role) => invite_member_action.execute(
                () => createInvitation(workspace_id, email, role)
            )
        },
        update_workspace: {
            ...update_workspace_action,
            execute: (name, description) => update_workspace_action.execute(
                () => updateWorkspace(workspace_id, name, description)
            )
        },
        delete_workspace: {
            ...delete_workspace_action,
            execute: () => delete_workspace_action.execute(
                () => deleteWorkspace(workspace_id)
            )
        }
    }
}
