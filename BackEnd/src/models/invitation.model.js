import mongoose from "mongoose";
import { USER_COLLECTION_NAME } from "./user.model.js";
import { WORKSPACE_COLLECTION_NAME } from "./workspace.model.js";

/*
    Estados posibles de una invitacion:
    - PENDING: creada y vigente, esperando que el invitado la acepte
    - ACCEPTED: el invitado ya se unio al espacio de trabajo
    - EXPIRED: paso la fecha de expiracion sin aceptarse
    - REVOKED: fue cancelada por un administrador
*/
export const INVITATION_STATUS = {
    PENDING: 'PENDING',
    ACCEPTED: 'ACCEPTED',
    EXPIRED: 'EXPIRED',
    REVOKED: 'REVOKED'
}

/*
    Roles que se pueden invitar. El rol 'owner' no se invita:
    se asigna unicamente al crear el espacio de trabajo.
*/
export const INVITABLE_ROLES = ['admin', 'user']

const invitationSchema = new mongoose.Schema(
    {
        email: {
            type: String,
            required: true,
            lowercase: true,
            trim: true
        },
        id_espacio_trabajo: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: WORKSPACE_COLLECTION_NAME
        },
        id_invitador: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: USER_COLLECTION_NAME
        },
        rol: {
            type: String,
            enum: INVITABLE_ROLES,
            required: true
        },
        /*
            Token opaco (no JWT) para que la invitacion sea revocable:
            la validacion real se hace contra la base de datos.
        */
        token: {
            type: String,
            required: true,
            unique: true
        },
        estado: {
            type: String,
            enum: Object.values(INVITATION_STATUS),
            default: INVITATION_STATUS.PENDING
        },
        fecha_expiracion: {
            type: Date,
            required: true
        },
        fecha_creacion: {
            type: Date,
            default: Date.now
        },
        fecha_aceptacion: {
            type: Date,
            default: null
        }
    }
)

/*
    Solo puede existir una invitacion PENDING por espacio de trabajo y email.
    Las invitaciones aceptadas/expiradas/revocadas quedan como historial.
*/
invitationSchema.index(
    { id_espacio_trabajo: 1, email: 1 },
    {
        unique: true,
        partialFilterExpression: { estado: INVITATION_STATUS.PENDING }
    }
)

export const INVITATION_COLLECTION_NAME = 'Invitacion'

const Invitation = mongoose.model(INVITATION_COLLECTION_NAME, invitationSchema)

export default Invitation
