import { useEffect, useState } from 'react'
import useRequest from './useRequest.jsx'
import {
    getChannelMessages,
    createChannelMessage,
    updateChannelMessage,
    deleteChannelMessage
} from '../services/channelMessageService.js'

/*
    Carga y administra los mensajes de un canal.
    Se apoya en useRequest para el estado de la lista y maneja aparte
    los estados de las acciones (enviar, editar y eliminar).

    Uso:
    const { messages, sendMessage } = useChannelMessages(workspace_id, channel_id)
*/
export default function useChannelMessages(workspace_id, channel_id) {
    const { loading, response, error, setResponse, sendRequest } = useRequest()

    const [send_loading, setSendLoading] = useState(false)
    const [editing_message_id, setEditingMessageId] = useState(null)
    const [deleting_message_id, setDeletingMessageId] = useState(null)
    const [action_error, setActionError] = useState(null)

    useEffect(
        () => {
            if (!workspace_id || !channel_id) {
                return
            }

            //Limpia los mensajes del canal anterior antes de pedir los nuevos
            setResponse(null)
            sendRequest(
                () => getChannelMessages(workspace_id, channel_id)
            )
        },
        [workspace_id, channel_id, sendRequest, setResponse]
    )

    const messages = response?.data?.messages ?? []

    //Mientras no llego ninguna respuesta y no hay error, seguimos cargando
    const messages_loading = loading || (!response && !error)

    function reloadMessages() {
        if (!workspace_id || !channel_id) {
            return
        }

        return sendRequest(
            () => getChannelMessages(workspace_id, channel_id)
        )
    }

    async function sendMessage(content) {
        setSendLoading(true)
        setActionError(null)

        try {
            await createChannelMessage(workspace_id, channel_id, content)
            //Recargamos para traer el autor ya populado por el backend
            await reloadMessages()
        }
        catch (request_error) {
            setActionError(request_error.message)
            throw request_error
        }
        finally {
            setSendLoading(false)
        }
    }

    async function editMessage(message_id, content) {
        setEditingMessageId(message_id)
        setActionError(null)

        try {
            const response_body = await updateChannelMessage(
                workspace_id,
                channel_id,
                message_id,
                content
            )
            const message_updated = response_body.data?.message_updated

            setResponse(
                (previous_response) => {
                    if (!previous_response?.data?.messages) {
                        return previous_response
                    }

                    return {
                        ...previous_response,
                        data: {
                            ...previous_response.data,
                            messages: previous_response.data.messages.map(
                                (message) => message._id === message_id
                                    ? { ...message, contenido: message_updated?.contenido ?? content }
                                    : message
                            )
                        }
                    }
                }
            )
        }
        catch (request_error) {
            setActionError(request_error.message)
            throw request_error
        }
        finally {
            setEditingMessageId(null)
        }
    }

    async function deleteMessage(message_id) {
        setDeletingMessageId(message_id)
        setActionError(null)

        try {
            await deleteChannelMessage(workspace_id, channel_id, message_id)

            setResponse(
                (previous_response) => {
                    if (!previous_response?.data?.messages) {
                        return previous_response
                    }

                    return {
                        ...previous_response,
                        data: {
                            ...previous_response.data,
                            messages: previous_response.data.messages.filter(
                                (message) => message._id !== message_id
                            )
                        }
                    }
                }
            )
        }
        catch (request_error) {
            setActionError(request_error.message)
            throw request_error
        }
        finally {
            setDeletingMessageId(null)
        }
    }

    return {
        messages,
        messages_loading,
        messages_error: error,
        send_loading,
        editing_message_id,
        deleting_message_id,
        action_error,
        sendMessage,
        editMessage,
        deleteMessage,
        reloadMessages
    }
}
