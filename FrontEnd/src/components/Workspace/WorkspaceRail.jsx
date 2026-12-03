import { Link } from 'react-router'
import { useState } from 'react'

const RAIL_ITEMS = [
    { id: 'inicio', label: 'Inicio', icon: '⌂' },
    { id: 'mensajes', label: 'Mensajes directos', icon: '💬' },
    { id: 'actividad', label: 'Actividad', icon: '🔔' },
    { id: 'archivos', label: 'Archivos', icon: '📁' },
    { id: 'apps', label: 'Agentes y herramientas', icon: '❖' },
    { id: 'admin', label: 'Administración', icon: '⚙' }
]

function WorkspaceRail({ workspace_initial, can_create_channels, onCreateChannel, onHome }) {
    const [active_rail_tab, setActiveRailTab] = useState('inicio')

    function handleRailItemSelected(item_id) {
        setActiveRailTab(item_id)

        if (item_id === 'inicio') {
            onHome()
        }
    }

    return (
        <nav className="workspace-rail" aria-label="Navegación principal">
            <div className="workspace-rail__top">
                <Link
                    className="workspace-rail__workspace-badge avatar"
                    to="/"
                    title="Volver a mis espacios de trabajo"
                >
                    {workspace_initial}
                </Link>

                <ul className="workspace-rail__nav list-reset">
                    {RAIL_ITEMS.map((item) => {
                        const is_active = active_rail_tab === item.id

                        return (
                            <li key={item.id}>
                                <button
                                    type="button"
                                    className={
                                        'workspace-rail__item' +
                                        (is_active ? ' workspace-rail__item--active' : '')
                                    }
                                    onClick={() => handleRailItemSelected(item.id)}
                                    title={item.label}
                                >
                                    <span className="workspace-rail__icon" aria-hidden="true">
                                        {item.icon}
                                    </span>
                                    <span className="workspace-rail__label">{item.label}</span>
                                </button>
                            </li>
                        )
                    })}
                </ul>
            </div>

            <div className="workspace-rail__bottom">
                <button
                    type="button"
                    className="workspace-rail__circle-btn icon-btn"
                    title="Crear nuevo"
                    onClick={() => can_create_channels && onCreateChannel()}
                >
                    +
                </button>
                <button
                    type="button"
                    className="workspace-rail__circle-btn workspace-rail__circle-btn--ghost icon-btn"
                    title="Actividad reciente"
                >
                    🕒
                </button>
                <div className="workspace-rail__user-avatar avatar" title="Tu perfil">
                    <span>{workspace_initial}</span>
                    <span className="workspace-rail__status-dot" aria-hidden="true" />
                </div>
            </div>
        </nav>
    )
}

export default WorkspaceRail
