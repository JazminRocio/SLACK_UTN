import mongoose from 'mongoose'
import { USER_COLLECTION_NAME } from './user.model.js'

const direct_message_schema = new mongoose.Schema(
    {
        contenido: {
            type: String,
            required: true,
            maxlength: 2000
        },
        fk_id_usuario_emisor: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: USER_COLLECTION_NAME
        },
        fk_id_usuario_receptor: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: USER_COLLECTION_NAME
        },
        fecha_creacion: {
            type: Date,
            default: Date.now
        }
    }
)

export const DIRECT_MESSAGE_COLLECTION_NAME = 'Mensaje_Directo'

const DirectMessage = mongoose.model(
    DIRECT_MESSAGE_COLLECTION_NAME,
    direct_message_schema
)

export default DirectMessage
