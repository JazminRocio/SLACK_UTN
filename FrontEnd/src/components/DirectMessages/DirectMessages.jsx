import React, { useEffect, useRef, useState } from 'react'
import useDirectMessages from '../../hooks/useDirectMessages.jsx'
import { useWorkspaceContext } from '../../context/WorkspaceContext.jsx'
import { getInitials, getMemberColor } from '../../utils/user.js'
import Alert from '../Alert/Alert.jsx'
import '../ChannelMessages/ChannelMessages.css'

const MAX_MESSAGE_LENGTH = 2000

function formatMessageDate(value) {
    if (!value) {
        return ''
    }

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) {
        return ''
    }

    return date.toLocaleString(
        'es-AR',
        {
            day: '2-digit',
            month: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        }
    )
}

function getUserFromMessage(message, field_name) {
    const user = message[field_name]

    return user && typeof user === 'object'
        ? user
        : { _id: user, username: 'Usuario' }
}

function DirectMessages({ member }) {
    const { current_user_id, reloadDirectConversations } = useWorkspaceContext()
    const {
        messages,
        messages_loading,
        messages_error,
        send_loading,
        editing_message_id,
        action_error,
        sendMessage,
        editMessage
    } = useDirectMessages(member.user_id)

    const [content, setContent] = useState('')
    const [edit_message_id, setEditMessageId] = useState(null)
    const [edit_content, setEditContent] = useState('')
    const scroll_ref = useRef(null)
    const textarea_ref = useRef(null)

    useEffect(
        () => {
            if (scroll_ref.current) {
                scroll_ref.current.scrollTop = scroll_ref.current.scrollHeight
            }
        },
        [member.user_id, messages.length]
    )

    useEffect(
        () => {
            setContent('')
            textarea_ref.current?.focus()
        },
        [member.user_id]
    )

    async function handleSubmit(event) {
        event.preventDefault()

        const clean_content = content.trim()

        if (send_loading || !clean_content || clean_content.length > MAX_MESSAGE_LENGTH) {
            return
        }

        try {
            await sendMessage(clean_content)
            await reloadDirectConversations()
            setContent('')
            textarea_ref.current?.focus()
        }
        catch {
            // El error se muestra arriba del composer.
        }
    }

    function handleKeyDown(event) {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault()
            event.currentTarget.form?.requestSubmit()
        }
    }

    function startEditing(message) {
        setEditMessageId(message._id)
        setEditContent(message.contenido)
    }

    function cancelEditing() {
        setEditMessageId(null)
        setEditContent('')
    }

    async function handleSaveEdit(event) {
        event.preventDefault()

        const clean_content = edit_content.trim()

        if (!edit_message_id || !clean_content || clean_content.length > MAX_MESSAGE_LENGTH) {
            return
        }

        try {
            await editMessage(edit_message_id, clean_content)
            cancelEditing()
        }
        catch {
            // El error se muestra arriba del composer.
        }
    }

    return (
        <section className="channel-messages" aria-label={`Mensajes directos con ${member.username}`}>
            <div className="workspace-main__body channel-messages__scroll" ref={scroll_ref}>
                {messages_loading && messages.length === 0 && (
                    <p className="channel-messages__hint">Cargando mensajes…</p>
                )}

                {messages_error && (
                    <Alert variant="error" title="No pudimos cargar los mensajes directos">
                        {messages_error.message ?? messages_error}
                    </Alert>
                )}

                {!messages_loading && !messages_error && messages.length === 0 && (
                    <div className="workspace-main__welcome">
                        <span className="workspace-main__welcome-icon" aria-hidden="true">@</span>
                        <h2 className="workspace-main__welcome-title">
                            Conversación privada con {member.username}
                        </h2>
                        <p className="workspace-main__welcome-text">
                            Este es el comienzo de su conversación.
                        </p>
                    </div>
                )}

                {messages.length > 0 && (
                    <ul className="channel-messages__list list-reset">
                        {messages.map((message) => {
                            const sender = getUserFromMessage(message, 'fk_id_usuario_emisor')
                            const is_current_user = String(sender._id) === String(current_user_id)

                            return (
                                <li className="channel-messages__message" key={message._id}>
                                    <span
                                        className="channel-messages__avatar avatar"
                                        style={{ backgroundColor: getMemberColor(sender.username) }}
                                        aria-hidden="true"
                                    >
                                        {getInitials(sender.username)}
                                    </span>
                                    <div className="channel-messages__content">
                                        <div className="channel-messages__meta">
                                            <span className="channel-messages__author">
                                                {is_current_user ? 'Vos' : sender.username}
                                            </span>
                                            <time
                                                className="channel-messages__date"
                                                dateTime={message.fecha_creacion}
                                            >
                                                {formatMessageDate(message.fecha_creacion)}
                                            </time>
                                        </div>
                                        {edit_message_id === message._id ? (
                                            <form className="channel-messages__edit" onSubmit={handleSaveEdit}>
                                                <textarea
                                                    className="channel-messages__edit-input input textarea"
                                                    value={edit_content}
                                                    onChange={(event) => setEditContent(event.target.value)}
                                                    maxLength={MAX_MESSAGE_LENGTH}
                                                    rows={3}
                                                    autoFocus
                                                    disabled={editing_message_id === message._id}
                                                    aria-label="Editar mensaje directo"
                                                />
                                                <div className="channel-messages__edit-actions">
                                                    <button
                                                        type="button"
                                                        className="channel-messages__button btn btn--secondary"
                                                        onClick={cancelEditing}
                                                        disabled={editing_message_id === message._id}
                                                    >
                                                        Cancelar
                                                    </button>
                                                    <button
                                                        type="submit"
                                                        className="channel-messages__button btn btn--primary"
                                                        disabled={
                                                            editing_message_id === message._id ||
                                                            !edit_content.trim()
                                                        }
                                                    >
                                                        {editing_message_id === message._id ? 'Guardando…' : 'Guardar'}
                                                    </button>
                                                </div>
                                            </form>
                                        ) : (
                                            <p className="channel-messages__text">{message.contenido}</p>
                                        )}

                                        {is_current_user && edit_message_id !== message._id && (
                                            <div className="channel-messages__actions">
                                                <button
                                                    type="button"
                                                    className="channel-messages__action"
                                                    onClick={() => startEditing(message)}
                                                    title="Editar mensaje"
                                                    aria-label="Editar mensaje"
                                                >
                                                    Editar
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </li>
                            )
                        })}
                    </ul>
                )}
            </div>

            <form className="channel-messages__composer" onSubmit={handleSubmit} aria-busy={send_loading}>
                {action_error && (
                    <div className="channel-messages__composer-error">
                        <Alert variant="error" title="No pudimos enviar el mensaje">
                            {action_error}
                        </Alert>
                    </div>
                )}

                <div className="channel-messages__composer-inner">
                    <textarea
                        ref={textarea_ref}
                        className="channel-messages__textarea"
                        value={content}
                        onChange={(event) => setContent(event.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder={`Enviar mensaje a ${member.username}`}
                        aria-label={`Escribir un mensaje para ${member.username}`}
                        maxLength={MAX_MESSAGE_LENGTH}
                        rows={1}
                        disabled={send_loading}
                    />
                    <span className="channel-messages__counter counter" aria-live="polite">
                        {content.length}/{MAX_MESSAGE_LENGTH}
                    </span>
                    <button
                        type="submit"
                        className="channel-messages__send btn btn--primary"
                        disabled={send_loading || !content.trim()}
                    >
                        {send_loading ? 'Enviando…' : 'Enviar'}
                    </button>
                </div>

                <p className="channel-messages__tip">
                    Enter para enviar · Shift + Enter para salto de línea
                </p>
            </form>
        </section>
    )
}

export default DirectMessages
