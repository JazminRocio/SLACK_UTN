import ChannelMessage from "../models/channelMessage.model.js"

class ChannelMessageRepository {
    async createMessage(contenido, channel_id, user_id) {
        const result = await ChannelMessage.create(
            {
                contenido: contenido,
                fk_id_canal: channel_id,
                fk_id_usuario: user_id
            }
        )
        return result
    }

    async getById(message_id) {
        const result = await ChannelMessage.findById(message_id)
        return result
    }

    async getAllByChannelId(channel_id) {
        const result = await ChannelMessage
            .find({ fk_id_canal: channel_id })
            .populate('fk_id_usuario', 'username email')
            .sort({ fecha_creacion: 1 })
        return result
    }

    async updateById(message_id, contenido) {
        const result = await ChannelMessage.findByIdAndUpdate(
            message_id,
            { contenido: contenido },
            { returnDocument: 'after' }
        )
        return result
    }

    async deleteById(message_id) {
        const result = await ChannelMessage.findByIdAndDelete(message_id)
        return result
    }

    async deleteAllMessagesByChannelId(channel_id) {
        await ChannelMessage.deleteMany({ fk_id_canal: channel_id })
    }
}

const channelMessage_repository = new ChannelMessageRepository()

export default channelMessage_repository
