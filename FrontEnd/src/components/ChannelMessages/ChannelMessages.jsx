import React, { useEffect, useRef, useState } from 'react'
import useChannelMessages from '../../hooks/useChannelMessages.jsx'
import { useWorkspaceContext } from '../../context/WorkspaceContext.jsx'
import { getInitials, getMemberColor } from '../../utils/user.js'
import Alert from '../Alert/Alert.jsx'
import './ChannelMessages.css'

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

/*
    El backend devuelve fk_id_usuario poblado en el GET de la lista,
    pero puede venir solo el id en otras respuestas. Normalizamos ambos casos.
*/
function getMessageAuthor(message) {
    const author = message.fk_id_usuario

    if (author && typeof author === 'object') {
        return {
            id: author._id,
            username: author.username ?? 'Usuario'
        }
    }

    return {
        id: author,
        username: 'Usuario'
    }
}

/*
    Lista de mensajes del canal seleccionado + caja para enviar uno nuevo.
    Los datos del usuario actual salen de WorkspaceContext para saber
    si puede editar/eliminar cada mensaje.
*/
function ChannelMessages({ workspace_id, channel }) {
    const { current_user_id, workspace_permissions } = useWorkspaceContext()

    const {
        messages,
        messages_loading,
        messages_error,
        send_loading,
        editing_message_id,
        deleting_message_id,
        action_error,
        sendMessage,
        editMessage,
        deleteMessage
    } = useChannelMessages(workspace_id, channel._id)

    const [content, setContent] = useState('')
    const [edit_message_id, setEditMessageId] = useState(null)
    const [edit_content, setEditContent] = useState('')
    const [confirm_delete_id, setConfirmDeleteId] = useState(null)

    const scroll_ref = useRef(null)
    const textarea_ref = useRef(null)

    /* Al cambiar de canal o llegar mensajes nuevos, bajamos al final */
    useEffect(
        () => {
            if (!scroll_ref.current) {
                return
            }

            scroll_ref.current.scrollTop = scroll_ref.current.scrollHeight
        },
        [channel._id, messages.length]
    )

    /* Al cambiar de canal cerramos cualquier edicion/confirmacion pendiente */
    useEffect(
        () => {
            setEditMessageId(null)
            setEditContent('')
            setConfirmDeleteId(null)
            setContent('')
        },
        [channel._id]
    )

    function canManageMessage(message) {
        const author_id = getMessageAuthor(message).id
        const is_author = String(author_id) === String(current_user_id)

        return is_author || workspace_permissions?.can_manage_any_message === true
    }

    async function handleSubmit(event) {
        event.preventDefault()

        const clean_content = content.trim()

        if (send_loading || !clean_content || clean_content.length > MAX_MESSAGE_LENGTH) {
            return
        }

        try {
            await sendMessage(clean_content)
            setContent('')
            textarea_ref.current?.focus()
        }
        catch {
            //El error ya se muestra arriba del composer (action_error)
        }
    }

    function handleComposerKeyDown(event) {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault()
            event.currentTarget.form?.requestSubmit()
        }
    }

    function startEditing(message) {
        setConfirmDeleteId(null)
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
            //El error ya se muestra arriba del composer (action_error)
        }
    }

    async function handleDelete(message_id) {
        try {
            await deleteMessage(message_id)
            setConfirmDeleteId(null)
        }
        catch {
            //El error ya se muestra arriba del composer (action_error)
        }
    }

    return (
        <section className="channel-messages" aria-label={`Mensajes del canal ${channel.nombre}`}>
            <div className="workspace-main__body channel-messages__scroll" ref={scroll_ref}>
                {messages_loading && messages.length === 0 && (
                    <p className="channel-messages__hint">Cargando mensajes…</p>
                )}

                {messages_error && (
                    <Alert variant="error" title="No pudimos cargar los mensajes">
                        {messages_error}
                    </Alert>
                )}

                {!messages_loading && !messages_error && messages.length === 0 && (
                    <div className="workspace-main__welcome">
                        <span className="workspace-main__welcome-icon" aria-hidden="true">#</span>
                        <h2 className="workspace-main__welcome-title">
                            Este es el comienzo del canal #{channel.nombre}
                        </h2>
                        <p className="workspace-main__welcome-text">
                            Aún no hay mensajes acá. Cuando el equipo empiece a escribir,
                            los vas a ver en este lugar.
                        </p>
                    </div>
                )}

                {messages.length > 0 && (
                    <ul className="channel-messages__list list-reset">
                        {messages.map(
                            (message) => {
                                const author = getMessageAuthor(message)
                                const can_manage = canManageMessage(message)
                                const is_editing = edit_message_id === message._id
                                const is_saving_edit = editing_message_id === message._id
                                const is_deleting = deleting_message_id === message._id
                                const is_confirming_delete = confirm_delete_id === message._id

                                return (
                                    <li className="channel-messages__message" key={message._id}>
                                        <span
                                            className="channel-messages__avatar avatar"
                                            style={{ backgroundColor: getMemberColor(author.username) }}
                                            aria-hidden="true"
                                        >
                                            {getInitials(author.username)}
                                        </span>

                                        <div className="channel-messages__content">
                                            <div className="channel-messages__meta">
                                                <span className="channel-messages__author">
                                                    {author.username}
                                                </span>
                                                <time
                                                    className="channel-messages__date"
                                                    dateTime={message.fecha_creacion}
                                                >
                                                    {formatMessageDate(message.fecha_creacion)}
                                                </time>
                                            </div>

                                            {is_editing ? (
                                                <form className="channel-messages__edit" onSubmit={handleSaveEdit}>
                                                    <textarea
                                                        className="channel-messages__edit-input input textarea"
                                                        value={edit_content}
                                                        onChange={(event) => setEditContent(event.target.value)}
                                                        maxLength={MAX_MESSAGE_LENGTH}
                                                        rows={3}
                                                        autoFocus
                                                        disabled={is_saving_edit}
                                                        aria-label="Editar mensaje"
                                                    />
                                                    <div className="channel-messages__edit-actions">
                                                        <button
                                                            type="button"
                                                            className="channel-messages__button btn btn--secondary"
                                                            onClick={cancelEditing}
                                                            disabled={is_saving_edit}
                                                        >
                                                            Cancelar
                                                        </button>
                                                        <button
                                                            type="submit"
                                                            className="channel-messages__button btn btn--primary"
                                                            disabled={
                                                                is_saving_edit ||
                                                                !edit_content.trim() ||
                                                                edit_content.trim().length > MAX_MESSAGE_LENGTH
                                                            }
                                                        >
                                                            {is_saving_edit ? 'Guardando…' : 'Guardar'}
                                                        </button>
                                                    </div>
                                                </form>
                                            ) : (
                                                <p className="channel-messages__text">{message.contenido}</p>
                                            )}

                                            {can_manage && !is_editing && (
                                                <div className="channel-messages__actions">
                                                    {is_confirming_delete ? (
                                                        <span className="channel-messages__confirm">
                                                            <span>¿Eliminar mensaje?</span>
                                                            <button
                                                                type="button"
                                                                className="channel-messages__action channel-messages__action--danger"
                                                                onClick={() => handleDelete(message._id)}
                                                                disabled={is_deleting}
                                                            >
                                                                {is_deleting ? 'Eliminando…' : 'Sí, eliminar'}
                                                            </button>
                                                            <button
                                                                type="button"
                                                                className="channel-messages__action"
                                                                onClick={() => setConfirmDeleteId(null)}
                                                                disabled={is_deleting}
                                                            >
                                                                Cancelar
                                                            </button>
                                                        </span>
                                                    ) : (
                                                        <>
                                                            <button
                                                                type="button"
                                                                className="channel-messages__action"
                                                                onClick={() => startEditing(message)}
                                                                title="Editar mensaje"
                                                                aria-label="Editar mensaje"
                                                            >
                                                                Editar
                                                            </button>
                                                            <button
                                                                type="button"
                                                                className="channel-messages__action channel-messages__action--danger"
                                                                onClick={() => setConfirmDeleteId(message._id)}
                                                                title="Eliminar mensaje"
                                                                aria-label="Eliminar mensaje"
                                                            >
                                                                Eliminar
                                                            </button>
                                                        </>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </li>
                                )
                            }
                        )}
                    </ul>
                )}
            </div>

            <form className="channel-messages__composer" onSubmit={handleSubmit} aria-busy={send_loading}>
                {action_error && (
                    <div className="channel-messages__composer-error">
                        <Alert variant="error" title="No pudimos completar la acción">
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
                        onKeyDown={handleComposerKeyDown}
                        placeholder={`Enviar mensaje a #${channel.nombre}`}
                        aria-label={`Escribir un mensaje en #${channel.nombre}`}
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

export default ChannelMessages
