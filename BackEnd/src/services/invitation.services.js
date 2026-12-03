/*
    CAPA DE SERVICIOS (invitaciones)
    --------------------------------
    Aca vive la logica de negocio de las invitaciones a espacios de trabajo:
    permisos del invitador, duplicados, expiracion y vinculacion del invitado.
    El controller solo se encarga de HTTP (leer request, armar response).

    Las dependencias se reciben por constructor para poder reemplazarlas en
    las pruebas sin tocar la base de datos ni el proveedor de correo.
*/

import crypto from 'node:crypto'
import ENVIROMENT from '../config/enviroment.config.js'
import invitation_repository from '../repositories/invitation.repository.js'
import member_repository from '../repositories/member.repository.js'
import user_repository from '../repositories/user.repository.js'
import workspace_repository from '../repositories/workspace.repository.js'
import email_service from './email.services.js'
import ServerError from '../utils/error.util.js'
import { CreateInvitationDTO, InvitationResponseDTO } from '../dto/invitation.dto.js'
import { INVITATION_STATUS, INVITABLE_ROLES } from '../models/invitation.model.js'
import { getWorkspacePermissions } from './workspace.services.js'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const DAY_IN_MS = 24 * 60 * 60 * 1000
const DEFAULT_EXPIRATION_DAYS = 7

function getExpirationDays() {
    const configured_days = Number(ENVIROMENT.INVITATION_EXPIRES_IN_DAYS)

    if (Number.isFinite(configured_days) && configured_days > 0) {
        return configured_days
    }

    return DEFAULT_EXPIRATION_DAYS
}

class InvitationService {
    constructor({
        invitation_repository: invitation_repo = invitation_repository,
        member_repository: member_repo = member_repository,
        user_repository: user_repo = user_repository,
        workspace_repository: workspace_repo = workspace_repository,
        email_service: email_srv = email_service,
        now = () => new Date(),
        generate_token = () => crypto.randomBytes(32).toString('hex'),
        expires_in_days = getExpirationDays()
    } = {}) {
        this.invitation_repository = invitation_repo
        this.member_repository = member_repo
        this.user_repository = user_repo
        this.workspace_repository = workspace_repo
        this.email_service = email_srv
        this.now = now
        this.generate_token = generate_token
        this.expires_in_days = expires_in_days
    }

    isExpired(expiration_date) {
        if (!expiration_date) {
            return true
        }

        return new Date(expiration_date).getTime() <= this.now().getTime()
    }

    /*
        CREATE INVITATION (logica del endpoint POST /api/workspaces/:workspace_id/invitations)
        1. valida email y rol
        2. valida que quien invita sea owner/admin y pueda asignar ese rol
        3. valida que el invitado no sea ya miembro activo
        4. evita invitaciones PENDING vigentes (las vencidas se marcan EXPIRED)
        5. crea la invitacion y envia el correo
    */
    async createInvitation({
        email,
        role,
        rol,
        workspace,
        caller_role,
        inviter_id,
        inviter_name
    }) {
        const invitation_data = new CreateInvitationDTO({ email, role, rol })

        if (
            !invitation_data.email ||
            typeof invitation_data.email !== 'string' ||
            !EMAIL_REGEX.test(invitation_data.email)
        ) {
            throw new ServerError('El email del invitado es inválido', 400)
        }

        if (!INVITABLE_ROLES.includes(invitation_data.rol)) {
            throw new ServerError(
                `El rol debe ser uno de: ${INVITABLE_ROLES.join(', ')}`,
                400
            )
        }

        const assignable_roles = getWorkspacePermissions(caller_role).assignable_roles
        if (!assignable_roles) {
            throw new ServerError(
                'No tenés permisos de administrador en este espacio de trabajo',
                403
            )
        }

        if (!assignable_roles.includes(invitation_data.rol)) {
            throw new ServerError(
                `No tenés permisos suficientes para invitar con el rol '${invitation_data.rol}'`,
                403
            )
        }

        const workspace_id = workspace?._id
        const workspace_name = workspace?.nombre

        if (!workspace_id) {
            throw new ServerError('El espacio de trabajo es obligatorio', 400)
        }

        if (!inviter_id) {
            throw new ServerError('No se pudo identificar al usuario que invita', 400)
        }

        //Si el invitado ya tiene cuenta, no se lo invita si ya es miembro activo
        const user_found = await this.user_repository.getUserByEmail(invitation_data.email)

        if (user_found) {
            const active_membership = await this.member_repository.getActiveMembershipByUserAndWorkspace(
                user_found._id,
                workspace_id
            )

            if (active_membership) {
                throw new ServerError(
                    'El invitado ya es miembro activo de este espacio de trabajo',
                    409
                )
            }
        }

        //Solo puede haber una invitacion PENDING vigente por workspace y email
        const pending_invitation = await this.invitation_repository.getPendingByWorkspaceAndEmail(
            workspace_id,
            invitation_data.email
        )

        if (pending_invitation) {
            if (!this.isExpired(pending_invitation.fecha_expiracion)) {
                throw new ServerError(
                    'Ya existe una invitación pendiente para este email en el espacio de trabajo',
                    409
                )
            }

            //La invitacion vieja ya vencio: la cerramos para poder emitir una nueva
            await this.invitation_repository.updateById(
                pending_invitation._id,
                { estado: INVITATION_STATUS.EXPIRED }
            )
        }

        const token = this.generate_token()
        const expiration_date = new Date(
            this.now().getTime() + this.expires_in_days * DAY_IN_MS
        )

        let invitation_created

        try {
            invitation_created = await this.invitation_repository.create(
                invitation_data.email,
                workspace_id,
                inviter_id,
                invitation_data.rol,
                token,
                expiration_date
            )
        } catch (error) {
            //El indice unico parcial tambien protege ante dos requests simultaneas
            if (error?.code === 11000) {
                throw new ServerError(
                    'Ya existe una invitación pendiente para este email en el espacio de trabajo',
                    409
                )
            }

            throw error
        }

        try {
            await this.email_service.sendInvitationEmail(
                {
                    to: invitation_data.email,
                    workspace_name: workspace_name,
                    role: invitation_data.rol,
                    inviter_name: inviter_name,
                    token: token,
                    user_exists: Boolean(user_found),
                    expires_in_days: this.expires_in_days
                }
            )
        } catch (error) {
            console.error('[INVITATION EMAIL ERROR]:', error)

            /*
                Si el correo no se pudo enviar, borramos la invitacion para no
                bloquear un nuevo intento con el error 409 de "pendiente".
            */
            try {
                await this.invitation_repository.deleteById(invitation_created._id)
            } catch (delete_error) {
                console.error('[INVITATION ROLLBACK ERROR]:', delete_error)
            }

            throw new ServerError(
                'No se pudo enviar el correo de invitación. Intentá nuevamente.',
                502
            )
        }

        return new InvitationResponseDTO(invitation_created)
    }

    /*
        VERIFY INVITATION (logica del endpoint publico GET /api/invitations/verify)
        Devuelve solo lo necesario para que el frontend decida si mandar al
        login (el invitado ya tiene cuenta) o al registro (es usuario nuevo).
    */
    async verifyInvitation({ token }) {
        if (!token || typeof token !== 'string' || !token.trim()) {
            throw new ServerError('El token de la invitación es obligatorio', 400)
        }

        const invitation_found = await this.invitation_repository.getByToken(token.trim())

        if (!invitation_found) {
            throw new ServerError('La invitación no existe', 404)
        }

        if (invitation_found.estado === INVITATION_STATUS.ACCEPTED) {
            throw new ServerError('La invitación ya fue aceptada', 409)
        }

        if (invitation_found.estado === INVITATION_STATUS.REVOKED) {
            throw new ServerError('La invitación fue revocada', 400)
        }

        if (
            invitation_found.estado === INVITATION_STATUS.EXPIRED ||
            this.isExpired(invitation_found.fecha_expiracion)
        ) {
            throw new ServerError('La invitación expiró', 400)
        }

        const workspace_found = await this.workspace_repository.getById(
            invitation_found.id_espacio_trabajo
        )

        if (!workspace_found) {
            throw new ServerError('El espacio de trabajo de la invitación ya no existe', 404)
        }

        const user_found = await this.user_repository.getUserByEmail(invitation_found.email)

        return {
            email: invitation_found.email,
            workspace_id: invitation_found.id_espacio_trabajo,
            workspace_name: workspace_found.nombre,
            role: invitation_found.rol,
            userExists: Boolean(user_found),
            expires_at: invitation_found.fecha_expiracion
        }
    }

    /*
        ACCEPT INVITATION (logica del endpoint POST /api/invitations/accept)
        1. valida el token y la vigencia de la invitacion
        2. valida que quien acepta sea el invitado
        3. valida que el espacio de trabajo siga existiendo
        4. crea (o reactiva) la membresia con el rol de la invitacion
        5. marca la invitacion como ACCEPTED
    */
    async acceptInvitation({ token, user_id }) {
        if (!token || typeof token !== 'string' || !token.trim()) {
            throw new ServerError('El token de la invitación es obligatorio', 400)
        }

        const invitation_found = await this.invitation_repository.getByToken(token.trim())

        if (!invitation_found) {
            throw new ServerError('La invitación no existe', 404)
        }

        if (invitation_found.estado === INVITATION_STATUS.ACCEPTED) {
            throw new ServerError('La invitación ya fue aceptada', 409)
        }

        if (invitation_found.estado === INVITATION_STATUS.REVOKED) {
            throw new ServerError('La invitación fue revocada', 400)
        }

        if (invitation_found.estado === INVITATION_STATUS.EXPIRED) {
            throw new ServerError('La invitación expiró', 400)
        }

        if (this.isExpired(invitation_found.fecha_expiracion)) {
            await this.invitation_repository.updateById(
                invitation_found._id,
                { estado: INVITATION_STATUS.EXPIRED }
            )

            throw new ServerError('La invitación expiró', 400)
        }

        const user_found = await this.user_repository.getUserById(user_id)

        if (!user_found) {
            throw new ServerError('Usuario no encontrado', 404)
        }

        if (!user_found.activo) {
            throw new ServerError(
                'Usuario desactivado de la plataforma, contactate con soporte si consideras que este es un error',
                403
            )
        }

        //Solo el destinatario puede aceptar la invitacion
        const invited_email = String(invitation_found.email).trim().toLowerCase()
        const user_email = String(user_found.email).trim().toLowerCase()

        if (invited_email !== user_email) {
            throw new ServerError('Esta invitación no corresponde a tu usuario', 403)
        }

        const workspace_found = await this.workspace_repository.getById(
            invitation_found.id_espacio_trabajo
        )

        if (!workspace_found) {
            throw new ServerError('El espacio de trabajo de la invitación ya no existe', 404)
        }

        const existing_membership = await this.member_repository.getMembershipByUserAndWorkspace(
            user_found._id,
            invitation_found.id_espacio_trabajo
        )

        if (existing_membership && existing_membership.activo !== false) {
            throw new ServerError('Ya sos miembro de este espacio de trabajo', 409)
        }

        let membership
        let membership_created = false

        if (existing_membership) {
            membership = await this.member_repository.reactivateMembership(
                existing_membership._id,
                invitation_found.rol
            )
        } else {
            membership = await this.member_repository.create(
                user_found._id,
                invitation_found.id_espacio_trabajo,
                invitation_found.rol
            )
            membership_created = true
        }

        let invitation_accepted

        try {
            invitation_accepted = await this.invitation_repository.updateById(
                invitation_found._id,
                {
                    estado: INVITATION_STATUS.ACCEPTED,
                    fecha_aceptacion: this.now()
                }
            )
        } catch (error) {
            /*
                Si no pudimos marcar la invitacion como aceptada, deshacemos
                la membresia para que la invitacion pueda reintentarse.
            */
            try {
                if (membership_created) {
                    await this.member_repository.deleteById(membership._id)
                } else {
                    await this.member_repository.deactivateMembership(membership._id)
                }
            } catch (rollback_error) {
                console.error('[INVITATION ACCEPT ROLLBACK ERROR]:', rollback_error)
            }

            throw error
        }

        return {
            membership,
            workspace: workspace_found,
            invitation: new InvitationResponseDTO(
                invitation_accepted ?? {
                    ...invitation_found,
                    estado: INVITATION_STATUS.ACCEPTED
                }
            )
        }
    }
}

export { InvitationService }
export default new InvitationService()
