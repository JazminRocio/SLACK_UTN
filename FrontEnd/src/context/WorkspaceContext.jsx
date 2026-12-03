import React, { createContext, useContext, useEffect } from "react"
import { Outlet, useParams } from "react-router"
import useRequest from "../hooks/useRequest"
import { getWorkspaceById, getWorkspaceMembers } from "../services/workspaceService"
import { getWorkspaceChannels } from "../services/channelService"
import { getDirectConversationUsers } from "../services/directMessageService.js"

/*
Este contexto guarda a nivel de ruta los datos del workspace
determinado por el workspace_id de la url /workspaces/:workspace_id/channels

Consulta cuatro apis:
- /api/workspaces/:workspace_id          -> datos del workspace
- /api/workspaces/:workspace_id/members  -> lista de membresias
- /api/workspaces/:workspace_id/channels -> lista de canales
- /api/workspaces/:workspace_id/direct-messages -> conversaciones directas
*/

const WorkspaceContext = createContext(null)

/*
    El id solo se usa para identificar visualmente al usuario actual en la UI.
    Los permisos llegan calculados por el backend junto con el workspace.
*/
function getCurrentUserId() {
    const auth_token = localStorage.getItem('auth_token')

    if (!auth_token) {
        return null
    }

    try {
        const payload_segment = auth_token.split('.')[1]

        if (!payload_segment) {
            return null
        }

        const base64 = payload_segment
            .replace(/-/g, '+')
            .replace(/_/g, '/')
        const padded_base64 = base64.padEnd(
            Math.ceil(base64.length / 4) * 4,
            '='
        )

        const payload = JSON.parse(atob(padded_base64))

        return payload?.id ?? null
    }
    catch {
        return null
    }
}

export function WorkspaceProvider() {

    const { workspace_id } = useParams()

    const {
        loading: workspace_loading,
        response: workspace_response,
        error: workspace_error,
        sendRequest: sendWorkspaceRequest
    } = useRequest()

    const {
        loading: members_loading,
        response: members_response,
        error: members_error,
        sendRequest: sendMembersRequest
    } = useRequest()

    const {
        loading: channels_loading,
        response: channels_response,
        error: channels_error,
        setResponse: setChannelsResponse,
        sendRequest: sendChannelsRequest
    } = useRequest()

    const {
        loading: direct_conversations_loading,
        response: direct_conversations_response,
        error: direct_conversations_error,
        setResponse: setDirectConversationsResponse,
        sendRequest: sendDirectConversationsRequest
    } = useRequest()

    useEffect(
        () => {
            sendWorkspaceRequest(
                () => getWorkspaceById(workspace_id)
            )
            sendMembersRequest(
                () => getWorkspaceMembers(workspace_id)
            )
            sendChannelsRequest(
                () => getWorkspaceChannels(workspace_id)
            )
            sendDirectConversationsRequest(
                () => getDirectConversationUsers(workspace_id)
            )
        },
        [
            workspace_id,
            sendWorkspaceRequest,
            sendMembersRequest,
            sendChannelsRequest,
            sendDirectConversationsRequest
        ]
    )

    /* Se usa despues de crear un canal para refrescar la barra lateral */
    function reloadChannels() {
        return sendChannelsRequest(
            () => getWorkspaceChannels(workspace_id)
        )
    }

    function reloadWorkspace() {
        return sendWorkspaceRequest(
            () => getWorkspaceById(workspace_id)
        )
    }

    function reloadDirectConversations() {
        return sendDirectConversationsRequest(
            () => getDirectConversationUsers(workspace_id)
        )
    }

    /*
        Actualiza la lista en memoria despues de un DELETE exitoso.
        Asi el canal desaparece de la barra lateral sin esperar otro GET.
    */
    function removeChannelFromList(channel_id) {
        setChannelsResponse(
            (previous_response) => {
                if (!previous_response?.data?.channels) {
                    return previous_response
                }

                return {
                    ...previous_response,
                    data: {
                        ...previous_response.data,
                        channels: previous_response.data.channels.filter(
                            (channel) => channel._id !== channel_id
                        )
                    }
                }
            }
        )
    }

    function removeDirectConversationFromList(user_id) {
        setDirectConversationsResponse(
            (previous_response) => {
                if (!previous_response?.data?.conversations) {
                    return previous_response
                }

                return {
                    ...previous_response,
                    data: {
                        ...previous_response.data,
                        conversations: previous_response.data.conversations.filter(
                            (conversation) => String(conversation.user_id) !== String(user_id)
                        )
                    }
                }
            }
        )
    }

    const workspace_permissions = workspace_response?.data?.permissions ?? {}
    const current_user_id = getCurrentUserId()

    return (
        <WorkspaceContext.Provider
            value={
                {
                    workspace_id,
                    workspace_loading,
                    workspace_response,
                    workspace_error,
                    members_loading,
                    members_response,
                    members_error,
                    channels_loading,
                    channels_response,
                    channels_error,
                    direct_conversations_loading,
                    direct_conversations_response,
                    direct_conversations_error,
                    reloadChannels,
                    reloadWorkspace,
                    reloadDirectConversations,
                    removeChannelFromList,
                    removeDirectConversationFromList,
                    current_user_id,
                    workspace_permissions
                }
            }
        >
            <Outlet />
        </WorkspaceContext.Provider>
    )
}

export function useWorkspaceContext() {
    return useContext(WorkspaceContext)
}
