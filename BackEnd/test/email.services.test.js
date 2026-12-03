import test, { describe } from 'node:test'
import assert from 'node:assert/strict'
import { EmailService } from '../src/services/email.services.js'

/*
    Pruebas del servicio de email desacoplado. Se inyecta un transporter
    falso para verificar el contenido del correo sin enviar nada real.
*/

function buildTransporter() {
    const sent = []

    return {
        sent,
        async sendMail(mail) {
            sent.push(mail)
            return { messageId: 'fake-message-id' }
        }
    }
}

describe('EmailService.sendInvitationEmail', () => {
    test('arma el enlace al frontend y envia el correo de invitacion', async () => {
        const transporter = buildTransporter()
        const email_service = new EmailService(
            {
                transporter,
                frontend_url: 'http://localhost:5173/',
                from: 'no-reply@test.com'
            }
        )

        const invitation_url = await email_service.sendInvitationEmail(
            {
                to: 'invitee@mail.com',
                workspace_name: 'Equipo de producto',
                role: 'admin',
                inviter_name: 'Owner',
                token: 'token con espacios',
                expires_in_days: 7
            }
        )

        assert.equal(
            invitation_url,
            'http://localhost:5173/register?inviteToken=token+con+espacios&email=invitee%40mail.com'
        )

        assert.equal(transporter.sent.length, 1)
        assert.equal(transporter.sent[0].to, 'invitee@mail.com')
        assert.equal(transporter.sent[0].from, 'no-reply@test.com')
        assert.match(transporter.sent[0].html, /register\?inviteToken=token\+con\+espacios/)
        assert.match(transporter.sent[0].html, /Equipo de producto/)
        assert.match(transporter.sent[0].html, /admin/)
    })

    test('escapa caracteres HTML de los datos del workspace y del invitador', async () => {
        const transporter = buildTransporter()
        const email_service = new EmailService(
            {
                transporter,
                frontend_url: 'http://localhost:5173',
                from: 'no-reply@test.com'
            }
        )

        await email_service.sendInvitationEmail(
            {
                to: 'invitee@mail.com',
                workspace_name: '<script>alert(1)</script>',
                role: 'user',
                inviter_name: '<b>Owner</b>',
                token: 'token_seguro'
            }
        )

        assert.doesNotMatch(transporter.sent[0].html, /<script>alert\(1\)<\/script>/)
        assert.match(transporter.sent[0].html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/)
        assert.doesNotMatch(transporter.sent[0].html, /<b>Owner<\/b>/)
    })

    test('mantiene la URL del frontend normalizada sin doble barra', () => {
        const email_service = new EmailService(
            {
                transporter: buildTransporter(),
                frontend_url: 'https://app.ejemplo.com///',
                from: 'no-reply@test.com'
            }
        )

        assert.equal(
            email_service.buildInvitationUrl('abc', 'invitee@mail.com', false),
            'https://app.ejemplo.com/register?inviteToken=abc&email=invitee%40mail.com'
        )
    })

    test('manda al login cuando el invitado ya tiene cuenta', () => {
        const email_service = new EmailService(
            {
                transporter: buildTransporter(),
                frontend_url: 'https://app.ejemplo.com',
                from: 'no-reply@test.com'
            }
        )

        assert.equal(
            email_service.buildInvitationUrl('abc', 'invitee@mail.com', true),
            'https://app.ejemplo.com/login?inviteToken=abc&email=invitee%40mail.com'
        )
    })
})
