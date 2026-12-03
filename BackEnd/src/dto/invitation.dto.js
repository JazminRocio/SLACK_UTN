/*
    DTOs de invitaciones.

    CreateInvitationDTO normaliza y unifica el formato de entrada:
    el cliente puede enviar 'role' (nombre usado en la API) o 'rol'
    (nombre interno que ya usan los demas endpoints del proyecto).

    InvitationResponseDTO define que datos de una invitacion salen por HTTP.
    El token nunca se devuelve: solo viaja en el correo al invitado.
*/

class CreateInvitationDTO {
    constructor({ email, role, rol } = {}) {
        this.email = typeof email === 'string'
            ? email.trim().toLowerCase()
            : email

        this.rol = role ?? rol
    }
}

class InvitationResponseDTO {
    constructor(invitation) {
        this._id = invitation._id
        this.email = invitation.email
        this.workspace_id = invitation.id_espacio_trabajo
        this.rol = invitation.rol
        this.estado = invitation.estado
        this.fecha_expiracion = invitation.fecha_expiracion
        this.fecha_creacion = invitation.fecha_creacion
        this.fecha_aceptacion = invitation.fecha_aceptacion
    }
}

export { CreateInvitationDTO, InvitationResponseDTO }
