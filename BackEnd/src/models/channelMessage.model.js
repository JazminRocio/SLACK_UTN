import mongoose from "mongoose"
import { CHANNEL_COLLECTION_NAME } from "./channel.model.js"
import { USER_COLLECTION_NAME } from "./user.model.js"

/*
    Mensajes que se envian dentro de un canal.
    Cada mensaje pertenece a un canal y tiene un autor (usuario).
*/
const channelMessageSchema = new mongoose.Schema(
    {
        contenido: {
            type: String,
            required: true,
            maxlength: 2000
        },
        fk_id_canal: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: CHANNEL_COLLECTION_NAME
        },
        fk_id_usuario: {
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

export const CHANNEL_MESSAGE_COLLECTION_NAME = 'Mensaje_Canal'

const ChannelMessage = mongoose.model(CHANNEL_MESSAGE_COLLECTION_NAME, channelMessageSchema)

export default ChannelMessage
