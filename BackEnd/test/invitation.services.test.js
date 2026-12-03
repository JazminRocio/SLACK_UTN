import test, { describe } from 'node:test'
import assert from 'node:assert/strict'
import { InvitationService } from '../src/services/invitation.services.js'
import { INVITATION_STATUS } from '../src/models/invitation.model.js'

/*
    Pruebas unitarias del InvitationService.
    Se inyectan repositorios y servicio de email falsos para no depender
    de MongoDB ni de un proveedor de correo real.
*/

const NOW = new Date('2026-01-01T00:00:00.000Z')
const FUTURE_DATE = new Date('2026-01-08T00:00:00.000Z')
const PAST_DATE = new Date('2025-12-01T00:00:00.000Z')

const WORKSPACE = {
    _id: 'workspace_1',
    nombre: 'Equipo de producto'
}

const USER = {
    _id: 'user_invitee',
    username: 'Invitada',
    email: 'invitee@mail.com',
    activo: true
}

function buildInvitation(overrides = {}) {
    return {
        _id: 'invitation_1',
        email: 'invitee@mail.com',
        id_espacio_trabajo: 'workspace_1',
        id_invitador: 'user_owner',
        rol: 'user',
        token: 'token_seguro',
        estado: INVITATION_STATUS.PENDING,
        fecha_expiracion: FUTURE_DATE,
        fecha_creacion: NOW,
        fecha_aceptacion: null,
        ...overrides
    }
}

function buildInvitationRepository(initial_invitations = []) {
    const invitations = initial_invitations.map(invitation => ({ ...invitation }))

    return {
        invitations,
        async create(email, workspace_id, inviter_id, rol, token, expiration_date) {
            const invitation = buildInvitation(
                {
                    _id: `invitation_${invitations.length + 1}`,
                    email,
                    id_espacio_trabajo: workspace_id,
                    id_invitador: inviter_id,
                    rol,
                    token,
                    fecha_expiracion: expiration_date,
                    fecha_creacion: NOW
                }
            )
            invitations.push(invitation)
            return invitation
        },
        async getByToken(token) {
            return invitations.find(invitation => invitation.token === token) ?? null
        },
        async getPendingByWorkspaceAndEmail(workspace_id, email) {
            return invitations.find(
                invitation => (
                    String(invitation.id_espacio_trabajo) === String(workspace_id) &&
                    invitation.email === email &&
                    invitation.estado === INVITATION_STATUS.PENDING
                )
            ) ?? null
        },
        async updateById(invitation_id, update_data) {
            const invitation = invitations.find(item => item._id === invitation_id)
            if (!invitation) {
                return null
            }
            Object.assign(invitation, update_data)
            return invitation
        },
        async deleteById(invitation_id) {
            const index = invitations.findIndex(item => item._id === invitation_id)
            if (index === -1) {
                return null
            }
            return invitations.splice(index, 1)[0]
        }
    }
}

function buildMemberRepository({ active_membership = null, membership = null } = {}) {
    const calls = {
        create: [],
        reactivateMembership: [],
        deactivateMembership: [],
        deleteById: []
    }

    return {
        calls,
        async getActiveMembershipByUserAndWorkspace() {
            return active_membership
        },
        async getMembershipByUserAndWorkspace() {
            return membership
        },
        async create(user_id, workspace_id, rol) {
            calls.create.push({ user_id, workspace_id, rol })
            return {
                _id: 'membership_created',
                id_usuario: user_id,
                id_espacio_trabajo: workspace_id,
                rol,
                activo: true
            }
        },
        async reactivateMembership(member_id, rol) {
            calls.reactivateMembership.push({ member_id, rol })
            return {
                _id: member_id,
                rol,
                activo: true
            }
        },
        async deactivateMembership(member_id) {
            calls.deactivateMembership.push({ member_id })
            return { _id: member_id, activo: false }
        },
        async deleteById(member_id) {
            calls.deleteById.push({ member_id })
            return { _id: member_id }
        }
    }
}

function buildEmailService({ should_fail = false } = {}) {
    const sent = []

    return {
        sent,
        async sendInvitationEmail(payload) {
            sent.push(payload)

            if (should_fail) {
                throw new Error('SMTP no disponible')
            }

            return `http://localhost:5173/accept-invite?token=${payload.token}`
        }
    }
}

function buildService(overrides = {}) {
    const invitation_repository = overrides.invitation_repository ?? buildInvitationRepository()
    const member_repository = overrides.member_repository ?? buildMemberRepository()
    const user_repository = overrides.user_repository ?? {
        async getUserByEmail() {
            return null
        },
        async getUserById() {
            return USER
        }
    }
    const workspace_repository = overrides.workspace_repository ?? {
        async getById() {
            return WORKSPACE
        }
    }
    const email_service = overrides.email_service ?? buildEmailService()

    const service = new InvitationService(
        {
            invitation_repository,
            member_repository,
            user_repository,
            workspace_repository,
            email_service,
            now: () => NOW,
            generate_token: () => 'token_generado',
            expires_in_days: 7
        }
    )

    return {
        service,
        invitation_repository,
        member_repository,
        user_repository,
        workspace_repository,
        email_service
    }
}

function createInvitationPayload(overrides = {}) {
    return {
        email: 'invitee@mail.com',
        role: 'user',
        workspace: WORKSPACE,
        caller_role: 'owner',
        inviter_id: 'user_owner',
        inviter_name: 'Owner',
        ...overrides
    }
}

describe('InvitationService.createInvitation', () => {
    test('crea la invitacion, normaliza el email y envia el correo', async () => {
        const context = buildService()

        const invitation = await context.service.createInvitation(
            createInvitationPayload({ email: '  Invitee@Mail.com ' })
        )

        assert.equal(invitation.email, 'invitee@mail.com')
        assert.equal(invitation.rol, 'user')
        assert.equal(invitation.estado, INVITATION_STATUS.PENDING)
        assert.equal(invitation.workspace_id, 'workspace_1')
        assert.equal(invitation.token, undefined, 'el token no debe exponerse por HTTP')

        assert.equal(context.email_service.sent.length, 1)
        assert.equal(context.email_service.sent[0].to, 'invitee@mail.com')
        assert.equal(context.email_service.sent[0].token, 'token_generado')
        assert.equal(context.email_service.sent[0].workspace_name, 'Equipo de producto')
        assert.equal(context.email_service.sent[0].user_exists, false)
    })

    test('indica al servicio de email que el invitado ya tiene cuenta', async () => {
        const context = buildService(
            {
                user_repository: {
                    async getUserByEmail() {
                        return USER
                    },
                    async getUserById() {
                        return USER
                    }
                }
            }
        )

        await context.service.createInvitation(createInvitationPayload())

        assert.equal(context.email_service.sent[0].user_exists, true)
    })

    test('rechaza un email invalido con 400', async () => {
        const context = buildService()

        await assert.rejects(
            () => context.service.createInvitation(
                createInvitationPayload({ email: 'no-es-un-email' })
            ),
            error => error.status === 400
        )

        assert.equal(context.email_service.sent.length, 0)
    })

    test('rechaza un rol invalido o no invitables con 400', async () => {
        const context = buildService()

        await assert.rejects(
            () => context.service.createInvitation(
                createInvitationPayload({ role: 'owner' })
            ),
            error => error.status === 400
        )

        await assert.rejects(
            () => context.service.createInvitation(
                createInvitationPayload({ role: 'superadmin' })
            ),
            error => error.status === 400
        )
    })

    test('rechaza con 403 si quien invita no es administrador', async () => {
        const context = buildService()

        await assert.rejects(
            () => context.service.createInvitation(
                createInvitationPayload({ caller_role: 'user' })
            ),
            error => error.status === 403
        )
    })

    test('rechaza con 403 si un admin intenta invitar con rol admin', async () => {
        const context = buildService()

        await assert.rejects(
            () => context.service.createInvitation(
                createInvitationPayload({ caller_role: 'admin', role: 'admin' })
            ),
            error => error.status === 403
        )
    })

    test('rechaza con 409 si el invitado ya es miembro activo', async () => {
        const context = buildService(
            {
                user_repository: {
                    async getUserByEmail() {
                        return USER
                    },
                    async getUserById() {
                        return USER
                    }
                },
                member_repository: buildMemberRepository(
                    {
                        active_membership: {
                            _id: 'membership_1',
                            rol: 'user',
                            activo: true
                        }
                    }
                )
            }
        )

        await assert.rejects(
            () => context.service.createInvitation(createInvitationPayload()),
            error => error.status === 409
        )

        assert.equal(context.email_service.sent.length, 0)
    })

    test('rechaza con 409 si ya existe una invitacion pendiente vigente', async () => {
        const context = buildService(
            {
                invitation_repository: buildInvitationRepository(
                    [buildInvitation()]
                )
            }
        )

        await assert.rejects(
            () => context.service.createInvitation(createInvitationPayload()),
            error => error.status === 409
        )

        assert.equal(context.email_service.sent.length, 0)
    })

    test('marca como EXPIRED una invitacion vencida y permite crear otra', async () => {
        const invitation_repository = buildInvitationRepository(
            [buildInvitation({ fecha_expiracion: PAST_DATE })]
        )
        const context = buildService({ invitation_repository })

        const invitation = await context.service.createInvitation(createInvitationPayload())

        assert.equal(invitation.estado, INVITATION_STATUS.PENDING)
        assert.equal(context.invitation_repository.invitations.length, 2)
        assert.equal(
            context.invitation_repository.invitations[0].estado,
            INVITATION_STATUS.EXPIRED
        )
    })

    test('si falla el envio del correo, borra la invitacion y responde 502', async () => {
        const context = buildService(
            {
                email_service: buildEmailService({ should_fail: true })
            }
        )

        await assert.rejects(
            () => context.service.createInvitation(createInvitationPayload()),
            error => error.status === 502
        )

        assert.equal(context.invitation_repository.invitations.length, 0)
    })
})

describe('InvitationService.acceptInvitation', () => {
    test('acepta la invitacion, crea la membresia y marca ACCEPTED', async () => {
        const invitation = buildInvitation()
        const context = buildService(
            {
                invitation_repository: buildInvitationRepository([invitation])
            }
        )

        const result = await context.service.acceptInvitation(
            {
                token: invitation.token,
                user_id: USER._id
            }
        )

        assert.equal(result.membership.rol, 'user')
        assert.equal(result.membership.activo, true)
        assert.equal(result.invitation.estado, INVITATION_STATUS.ACCEPTED)
        assert.equal(result.invitation.token, undefined)

        assert.deepEqual(
            context.member_repository.calls.create,
            [
                {
                    user_id: USER._id,
                    workspace_id: 'workspace_1',
                    rol: 'user'
                }
            ]
        )
    })

    test('rechaza con 400 si falta el token', async () => {
        const context = buildService()

        await assert.rejects(
            () => context.service.acceptInvitation({ user_id: USER._id }),
            error => error.status === 400
        )
    })

    test('rechaza con 404 si la invitacion no existe', async () => {
        const context = buildService()

        await assert.rejects(
            () => context.service.acceptInvitation(
                { token: 'inexistente', user_id: USER._id }
            ),
            error => error.status === 404
        )
    })

    test('rechaza con 400 y marca EXPIRED si la invitacion vencio', async () => {
        const invitation = buildInvitation({ fecha_expiracion: PAST_DATE })
        const context = buildService(
            {
                invitation_repository: buildInvitationRepository([invitation])
            }
        )

        await assert.rejects(
            () => context.service.acceptInvitation(
                { token: invitation.token, user_id: USER._id }
            ),
            error => error.status === 400
        )

        assert.equal(
            context.invitation_repository.invitations[0].estado,
            INVITATION_STATUS.EXPIRED
        )
    })

    test('rechaza con 400 si la invitacion ya fue revocada', async () => {
        const invitation = buildInvitation({ estado: INVITATION_STATUS.REVOKED })
        const context = buildService(
            {
                invitation_repository: buildInvitationRepository([invitation])
            }
        )

        await assert.rejects(
            () => context.service.acceptInvitation(
                { token: invitation.token, user_id: USER._id }
            ),
            error => error.status === 400
        )
    })

    test('rechaza con 409 si la invitacion ya fue aceptada', async () => {
        const invitation = buildInvitation({ estado: INVITATION_STATUS.ACCEPTED })
        const context = buildService(
            {
                invitation_repository: buildInvitationRepository([invitation])
            }
        )

        await assert.rejects(
            () => context.service.acceptInvitation(
                { token: invitation.token, user_id: USER._id }
            ),
            error => error.status === 409
        )
    })

    test('rechaza con 403 si el usuario autenticado no es el invitado', async () => {
        const invitation = buildInvitation()
        const context = buildService(
            {
                invitation_repository: buildInvitationRepository([invitation]),
                user_repository: {
                    async getUserByEmail() {
                        return null
                    },
                    async getUserById() {
                        return { ...USER, email: 'otro@mail.com' }
                    }
                }
            }
        )

        await assert.rejects(
            () => context.service.acceptInvitation(
                { token: invitation.token, user_id: USER._id }
            ),
            error => error.status === 403
        )
    })

    test('rechaza con 403 si el usuario esta desactivado', async () => {
        const invitation = buildInvitation()
        const context = buildService(
            {
                invitation_repository: buildInvitationRepository([invitation]),
                user_repository: {
                    async getUserByEmail() {
                        return null
                    },
                    async getUserById() {
                        return { ...USER, activo: false }
                    }
                }
            }
        )

        await assert.rejects(
            () => context.service.acceptInvitation(
                { token: invitation.token, user_id: USER._id }
            ),
            error => error.status === 403
        )
    })

    test('rechaza con 404 si el workspace ya no existe', async () => {
        const invitation = buildInvitation()
        const context = buildService(
            {
                invitation_repository: buildInvitationRepository([invitation]),
                workspace_repository: {
                    async getById() {
                        return null
                    }
                }
            }
        )

        await assert.rejects(
            () => context.service.acceptInvitation(
                { token: invitation.token, user_id: USER._id }
            ),
            error => error.status === 404
        )
    })

    test('rechaza con 409 si el usuario ya es miembro activo', async () => {
        const invitation = buildInvitation()
        const context = buildService(
            {
                invitation_repository: buildInvitationRepository([invitation]),
                member_repository: buildMemberRepository(
                    {
                        membership: {
                            _id: 'membership_1',
                            rol: 'user',
                            activo: true
                        }
                    }
                )
            }
        )

        await assert.rejects(
            () => context.service.acceptInvitation(
                { token: invitation.token, user_id: USER._id }
            ),
            error => error.status === 409
        )
    })

    test('reactiva una membresia inactiva con el rol de la invitacion', async () => {
        const invitation = buildInvitation({ rol: 'admin' })
        const member_repository = buildMemberRepository(
            {
                membership: {
                    _id: 'membership_inactive',
                    rol: 'user',
                    activo: false
                }
            }
        )
        const context = buildService(
            {
                invitation_repository: buildInvitationRepository([invitation]),
                member_repository
            }
        )

        const result = await context.service.acceptInvitation(
            { token: invitation.token, user_id: USER._id }
        )

        assert.deepEqual(
            member_repository.calls.reactivateMembership,
            [{ member_id: 'membership_inactive', rol: 'admin' }]
        )
        assert.equal(member_repository.calls.create.length, 0)
        assert.equal(result.membership.rol, 'admin')
        assert.equal(result.invitation.estado, INVITATION_STATUS.ACCEPTED)
    })
})

describe('InvitationService.verifyInvitation', () => {
    test('devuelve los datos del workspace y que el usuario no existe', async () => {
        const invitation = buildInvitation()
        const context = buildService(
            {
                invitation_repository: buildInvitationRepository([invitation])
            }
        )

        const result = await context.service.verifyInvitation({ token: invitation.token })

        assert.equal(result.email, 'invitee@mail.com')
        assert.equal(result.workspace_id, 'workspace_1')
        assert.equal(result.workspace_name, 'Equipo de producto')
        assert.equal(result.role, 'user')
        assert.equal(result.userExists, false)
    })

    test('devuelve userExists=true cuando el email ya esta registrado', async () => {
        const invitation = buildInvitation()
        const context = buildService(
            {
                invitation_repository: buildInvitationRepository([invitation]),
                user_repository: {
                    async getUserByEmail() {
                        return USER
                    },
                    async getUserById() {
                        return USER
                    }
                }
            }
        )

        const result = await context.service.verifyInvitation({ token: invitation.token })

        assert.equal(result.userExists, true)
    })

    test('rechaza un token inexistente con 404', async () => {
        const context = buildService()

        await assert.rejects(
            () => context.service.verifyInvitation({ token: 'inexistente' }),
            error => error.status === 404
        )
    })

    test('rechaza una invitacion vencida con 400', async () => {
        const invitation = buildInvitation({ fecha_expiracion: PAST_DATE })
        const context = buildService(
            {
                invitation_repository: buildInvitationRepository([invitation])
            }
        )

        await assert.rejects(
            () => context.service.verifyInvitation({ token: invitation.token }),
            error => error.status === 400
        )
    })
})
