import { useEffect, useState } from 'react'
import useRequest from './useRequest.jsx'
import {
    createDirectMessage,
    getDirectMessages,
    updateDirectMessage
} from '../services/directMessageService.js'

export default function useDirectMessages(user_id) {
    const { loading, response, error, setResponse, sendRequest } = useRequest()
    const [send_loading, setSendLoading] = useState(false)
    const [editing_message_id, setEditingMessageId] = useState(null)
    const [action_error, setActionError] = useState(null)

    useEffect(
        () => {
            if (!user_id) {
                return
            }

            setResponse(null)
            sendRequest(() => getDirectMessages(user_id))
        },
        [user_id, sendRequest, setResponse]
    )

    const messages = response?.data?.messages ?? []

    async function reloadMessages() {
        if (!user_id) {
            return
        }

        return sendRequest(() => getDirectMessages(user_id))
    }

    async function sendMessage(content) {
        setSendLoading(true)
        setActionError(null)

        try {
            await createDirectMessage(user_id, content)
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
            const response_body = await updateDirectMessage(user_id, message_id, content)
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
                                    ? {
                                        ...message,
                                        contenido: message_updated?.contenido ?? content
                                    }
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

    return {
        messages,
        messages_loading: loading || (!response && !error),
        messages_error: error,
        send_loading,
        editing_message_id,
        action_error,
        sendMessage,
        editMessage
    }
}
