/*
    El backend actualmente expone capacidades base, no permisos separados
    para editar. Estas equivalencias conservan el comportamiento actual de
    la interfaz hasta que el contrato incluya esas capacidades explícitas.
*/
export function getWorkspaceCapabilities(workspace_permissions = {}) {
    const can_delete_channels = workspace_permissions.can_delete_channels === true
    const can_create_channels = workspace_permissions.can_create_channels === true
    const can_manage_members = workspace_permissions.can_manage_members === true

    return {
        can_delete_channels,
        can_create_channels,
        can_edit_channels: can_create_channels,
        can_manage_members,
        can_edit_workspace: can_manage_members,
        can_delete_workspace: can_delete_channels
    }
}
