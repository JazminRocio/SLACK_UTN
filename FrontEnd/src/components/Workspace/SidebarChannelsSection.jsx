import { useState } from 'react'

function SidebarChannelsSection({
    channels,
    loading,
    error,
    selected_channel,
    can_create_channels,
    onChannelSelected,
    onCreateChannel
}) {
    const [channels_open, setChannelsOpen] = useState(true)

    return (
        <section className="workspace-sidebar__section">
            <button
                type="button"
                className="workspace-sidebar__section-toggle"
                onClick={() => setChannelsOpen((previous) => !previous)}
                aria-expanded={channels_open}
            >
                <span className="workspace-sidebar__caret" aria-hidden="true">
                    {channels_open ? '▾' : '▸'}
                </span>
                <h2 className="workspace-sidebar__section-title">Canales</h2>
            </button>

            {channels_open && (
                <>
                    {loading && (
                        <p className="workspace-sidebar__hint">Cargando canales…</p>
                    )}

                    {error && (
                        <p className="workspace-sidebar__hint workspace-sidebar__hint--error">
                            {error}
                        </p>
                    )}

                    {!loading && !error && channels.length === 0 && (
                        <p className="workspace-sidebar__hint">
                            Todavía no hay canales en este espacio.
                        </p>
                    )}

                    {channels.length > 0 && (
                        <ul className="workspace-sidebar__list list-reset">
                            {channels.map((channel) => {
                                const is_active = channel._id === selected_channel?._id

                                return (
                                    <li key={channel._id}>
                                        <button
                                            type="button"
                                            className={
                                                'workspace-sidebar__channel' +
                                                (is_active ? ' workspace-sidebar__channel--active' : '')
                                            }
                                            onClick={() => onChannelSelected(channel._id)}
                                            aria-current={is_active ? 'true' : undefined}
                                            title={channel.descripcion || channel.nombre}
                                        >
                                            <span className="workspace-sidebar__channel-icon" aria-hidden="true">
                                                #
                                            </span>
                                            <span className="workspace-sidebar__channel-name">
                                                {channel.nombre}
                                            </span>
                                        </button>
                                    </li>
                                )
                            })}
                        </ul>
                    )}

                    {can_create_channels && (
                        <button
                            type="button"
                            className="workspace-sidebar__create"
                            onClick={onCreateChannel}
                        >
                            <span className="workspace-sidebar__create-icon" aria-hidden="true">
                                +
                            </span>
                            Añadir canales
                        </button>
                    )}
                </>
            )}
        </section>
    )
}

export default SidebarChannelsSection