import DirectMessage from '../models/directMessage.model.js'

class DirectMessageRepository {
    async createMessage(contenido, sender_id, receiver_id) {
        return await DirectMessage.create({
            contenido: contenido,
            fk_id_usuario_emisor: sender_id,
            fk_id_usuario_receptor: receiver_id
        })
    }

    async getById(message_id) {
        return await DirectMessage.findById(message_id)
    }

    async getAllByUsers(first_user_id, second_user_id) {
        return await DirectMessage
            .find({
                $or: [
                    {
                        fk_id_usuario_emisor: first_user_id,
                        fk_id_usuario_receptor: second_user_id
                    },
                    {
                        fk_id_usuario_emisor: second_user_id,
                        fk_id_usuario_receptor: first_user_id
                    }
                ]
            })
            .populate('fk_id_usuario_emisor', 'username email')
            .populate('fk_id_usuario_receptor', 'username email')
            .sort({ fecha_creacion: 1 })
    }

    async getAllByUser(user_id) {
        return await DirectMessage
            .find({
                $or: [
                    { fk_id_usuario_emisor: user_id },
                    { fk_id_usuario_receptor: user_id }
                ]
            })
            .select('fk_id_usuario_emisor fk_id_usuario_receptor fecha_creacion')
            .populate('fk_id_usuario_emisor', 'username email activo')
            .populate('fk_id_usuario_receptor', 'username email activo')
            .sort({ fecha_creacion: -1 })
    }

    async updateById(message_id, contenido) {
        return await DirectMessage.findByIdAndUpdate(
            message_id,
            { contenido: contenido },
            { returnDocument: 'after' }
        )
    }

    async deleteById(message_id) {
        return await DirectMessage.findByIdAndDelete(message_id)
    }

    async deleteConversation(first_user_id, second_user_id) {
        return await DirectMessage.deleteMany({
            $or: [
                {
                    fk_id_usuario_emisor: first_user_id,
                    fk_id_usuario_receptor: second_user_id
                },
                {
                    fk_id_usuario_emisor: second_user_id,
                    fk_id_usuario_receptor: first_user_id
                }
            ]
        })
    }
}

const direct_message_repository = new DirectMessageRepository()

export default direct_message_repository
