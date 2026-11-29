import { Link } from 'react-router'
import useWorkspaceList from '../../hooks/useWorkspaceList.jsx'
import Alert from '../Alert/Alert.jsx'
import './WorkspaceList.css'

const WORKSPACE_IMAGE = 'https://a.slack-edge.com/80588/img/avatars-teams/ava_0018-88.png'
const MAX_VISIBLE_MEMBERS = 4

const ROLE_LABELS = {
    owner: 'Propietario',
    admin: 'Administrador',
    user: 'Miembro'
}

function getInitials(username = '') {
    const words = username
        .trim()
        .split(/\s+/)
        .filter(Boolean)

    if (words.length === 0) {
        return '?'
    }

    const initials = words.length === 1
        ? words[0].slice(0, 2)
        : words[0][0] + words[words.length - 1][0]

    return initials.toUpperCase()
}

function getMemberColor(username = '') {
    let hash = 0

    for (let index = 0; index < username.length; index++) {
        hash = (hash * 31 + username.charCodeAt(index)) % 360
    }

    return `hsl(${hash} 45% 42%)`
}

function WorkspaceMembers({ members }) {
    const visible_members = members.slice(0, MAX_VISIBLE_MEMBERS)
    const hidden_members_count = members.length - visible_members.length

    return (
        <div className="workspace-list__members" aria-hidden="true">
            {visible_members.map((member) => (
                <span
                    key={member.member_id}
                    className="workspace-member"
                    style={{ backgroundColor: getMemberColor(member.username) }}
                    title={member.username}
                >
                    {getInitials(member.username)}
                </span>
            ))}

            {hidden_members_count > 0 && (
                <span className="workspace-member workspace-member--more">
                    +{hidden_members_count}
                </span>
            )}
        </div>
    )
}

function WorkspaceList() {
    const {
        workspaces_error,
        workspaces_loading,
        workspaces_response,
        reloadWorkspaces
    } = useWorkspaceList()

    if (workspaces_loading) {
        return (
            <div className="workspace-list__status" role="status" aria-live="polite">
                <span className="workspace-list__spinner" aria-hidden="true" />
                <span>Cargando espacios de trabajo…</span>
            </div>
        )
    }

    if (workspaces_error) {
        return (
            <div className="workspace-list__feedback">
                <Alert variant="error" title="No pudimos cargar tus espacios de trabajo">
                    {workspaces_error}
                </Alert>
                <button
                    type="button"
                    className="workspace-list__retry"
                    onClick={reloadWorkspaces}
                >
                    Recargar
                </button>
            </div>
        )
    }

    if (!workspaces_response) {
        return (
            <div className="workspace-list__feedback">
                <Alert variant="error" title="No pudimos cargar tus espacios de trabajo">
                    Ocurrió un problema al obtener la lista de espacios de trabajo.
                </Alert>
                <button
                    type="button"
                    className="workspace-list__retry"
                    onClick={reloadWorkspaces}
                >
                    Recargar
                </button>
            </div>
        )
    }

    const workspaces = workspaces_response.data?.workspaces ?? []

    if (workspaces.length === 0) {
        return (
            <div className="workspace-list__empty">
                <img
                    className="workspace-list__empty-image"
                    src={WORKSPACE_IMAGE}
                    alt=""
                    width="56"
                    height="56"
                />
                <p className="workspace-list__empty-title">
                    Aún no creaste ningún espacio de trabajo
                </p>
                <p className="workspace-list__empty-text">
                    Cuando crees o te inviten a un espacio de trabajo, va a aparecer acá.
                </p>
            </div>
        )
    }

    return (
        <ul className="workspace-list">
            {workspaces.map((workspace) => {
                const members = workspace.members ?? []
                const members_label = members.length === 1
                    ? '1 miembro'
                    : `${members.length} miembros`
                const role_label = ROLE_LABELS[workspace.member_rol]

                return (
                    <li className="workspace-list__item" key={workspace.workspace_id}>
                        <Link
                            className="workspace-list__link"
                            to={`/workspace/${workspace.workspace_id}`}
                        >
                            <img
                                className="workspace-list__avatar"
                                src={WORKSPACE_IMAGE}
                                alt=""
                                width="44"
                                height="44"
                                loading="lazy"
                            />

                            <span className="workspace-list__content">
                                <span className="workspace-list__name">
                                    {workspace.workspace_nombre}
                                </span>
                                <span className="workspace-list__meta">
                                    {members_label}
                                    {role_label && ` · ${role_label}`}
                                </span>
                            </span>

                            <WorkspaceMembers members={members} />

                            <span className="workspace-list__chevron" aria-hidden="true">
                                ›
                            </span>
                        </Link>
                    </li>
                )
            })}
        </ul>
    )
}

export default WorkspaceList
