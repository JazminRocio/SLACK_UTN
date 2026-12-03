/*
    CAPA DE SERVICIOS (email)
    -------------------------
    Encapsula el envio de correos para que el resto de la aplicacion no
    dependa de Nodemailer ni de Gmail. Si mañana se conecta Resend, SendGrid
    o una cola de mensajes, solo cambia esta clase (o se inyecta otra
    implementacion) y los servicios de negocio siguen igual.
*/

import ENVIROMENT from "../config/enviroment.config.js"
import mailer_transporter from "../config/mailer.config.js"
import { buildInvitationTemplate } from "../utils/email-templates/invitation.template.js"

function normalizeBaseUrl(url) {
    return String(url ?? '').replace(/\/+$/, '')
}

class EmailService {
    constructor({
        transporter = mailer_transporter,
        frontend_url = ENVIROMENT.URL_FRONTEND,
        from = ENVIROMENT.GMAIL_USER
    } = {}) {
        this.transporter = transporter
        this.frontend_url = normalizeBaseUrl(frontend_url)
        this.from = from
    }

    /*
        El token viaja al frontend por query string. Si el invitado ya tiene
        cuenta lo mandamos al login; si no, al registro. En ambas pantallas
        el frontend se encarga de enviarlo a POST /api/invitations/accept
        una vez que el usuario tiene sesion.
    */
    buildInvitationUrl(token, email, user_exists = false) {
        const auth_path = user_exists ? 'login' : 'register'
        const params = new URLSearchParams({
            inviteToken: token
        })

        if (email) {
            params.set('email', email)
        }

        return `${this.frontend_url}/${auth_path}?${params.toString()}`
    }

    async sendInvitationEmail({
        to,
        workspace_name,
        role,
        inviter_name,
        token,
        user_exists = false,
        expires_in_days = 7
    }) {
        const invitation_url = this.buildInvitationUrl(token, to, user_exists)

        await this.transporter.sendMail(
            {
                to: to,
                from: this.from,
                subject: `Te invitaron a ${workspace_name}`,
                text: `${inviter_name} te invitó a unirte a ${workspace_name} con el rol ${role}. Aceptá la invitación abriendo este enlace: ${invitation_url}`,
                html: buildInvitationTemplate(
                    {
                        invitation_url: invitation_url,
                        workspace_name: workspace_name,
                        role: role,
                        inviter_name: inviter_name,
                        expires_in_days: expires_in_days
                    }
                )
            }
        )

        return invitation_url
    }
}

export { EmailService }
export default new EmailService()
