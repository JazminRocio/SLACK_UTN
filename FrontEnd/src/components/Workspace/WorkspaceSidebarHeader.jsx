import { useEffect, useRef, useState } from 'react'

const WORKSPACE_IMAGE = 'https://a.slack-edge.com/80588/img/avatars-teams/ava_0018-88.png'

function WorkspaceSidebarHeader({
    workspace,
    workspace_name,
    is_loading,
    can_edit_workspace,
    can_delete_workspace,
    onEditWorkspace,
    onDeleteWorkspace,
    onNewDirectMessage,
    onCloseMobile
}) {
    const [menu_open, setMenuOpen] = useState(false)
    const home_ref = useRef(null)

    useEffect(() => {
        if (!menu_open) {
            return
        }

        function handlePointerDown(event) {
            if (!home_ref.current?.contains(event.target)) {
                setMenuOpen(false)
            }
        }

        function handleKeyDown(event) {
            if (event.key === 'Escape') {
                setMenuOpen(false)
            }
        }

        document.addEventListener('mousedown', handlePointerDown)
        document.addEventListener('keydown', handleKeyDown)

        return () => {
            document.removeEventListener('mousedown', handlePointerDown)
            document.removeEventListener('keydown', handleKeyDown)
        }
    }, [menu_open])

    return (
        <header className="workspace-sidebar__header">
            <div className="workspace-sidebar__home-wrapper" ref={home_ref}>
                <button
                    type="button"
                    className="workspace-sidebar__home"
                    onClick={() => setMenuOpen((is_open) => !is_open)}
                    aria-haspopup="menu"
                    aria-expanded={menu_open}
                >
                    <img
                        className="workspace-sidebar__avatar"
                        src={WORKSPACE_IMAGE}
                        alt=""
                        width="28"
                        height="28"
                    />
                    <span className="workspace-sidebar__workspace">
                        <span className="workspace-sidebar__workspace-name">
                            {is_loading ? 'Cargando…' : workspace_name}
                            <span className="workspace-sidebar__chevron" aria-hidden="true">▾</span>
                        </span>
                        {workspace?.descripcion && (
                            <span className="workspace-sidebar__workspace-description">
                                {workspace.descripcion}
                            </span>
                        )}
                    </span>
                </button>

                {menu_open && (
                    <div className="workspace-sidebar__workspace-menu menu" role="menu">
                        {can_edit_workspace && (
                            <button
                                type="button"
                                className="workspace-sidebar__workspace-menu-item"
                                role="menuitem"
                                onClick={() => {
                                    setMenuOpen(false)
                                    onEditWorkspace()
                                }}
                            >
                                Editar espacio de trabajo
                            </button>
                        )}
                        {can_delete_workspace && (
                            <button
                                type="button"
                                className="workspace-sidebar__workspace-menu-item workspace-sidebar__workspace-menu-item--danger"
                                role="menuitem"
                                onClick={() => {
                                    setMenuOpen(false)
                                    onDeleteWorkspace()
                                }}
                            >
                                Eliminar espacio de trabajo
                            </button>
                        )}
                    </div>
                )}
            </div>

            <div className="workspace-sidebar__header-actions">
                <button
                    type="button"
                    className="workspace-sidebar__mobile-close icon-btn"
                    onClick={onCloseMobile}
                    aria-label="Cerrar navegación"
                    title="Cerrar navegación"
                >
                    ×
                </button>
                <button
                    type="button"
                    className="workspace-sidebar__header-icon icon-btn"
                    onClick={onNewDirectMessage}
                    aria-label="Nuevo mensaje"
                    title="Nuevo mensaje"
                >
                    ✎
                </button>
            </div>
        </header>
    )
}

export default WorkspaceSidebarHeader