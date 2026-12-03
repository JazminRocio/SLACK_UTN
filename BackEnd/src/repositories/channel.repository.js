import Channel from "../models/channel.model.js"

class ChannelRepository {
    async createChannel(name, description, workspace_id) {
        const result = await Channel.create(
            {
                nombre: name,
                descripcion: description,
                fk_id_espacio_trabajo: workspace_id
            }

        )
        return result
    }
    async deleteById(channel_id) {
        const result = await Channel.findByIdAndDelete(channel_id)
        return result
    }
    async updateById(channel_id, name, description) {
        const result = await Channel.findByIdAndUpdate(
            channel_id,
            {
                nombre: name,
                descripcion: description
            },
            { returnDocument: 'after' })
        // { new: true })//Hace que devuelva el canal actualizado
        return result
    }
    async getAllChannelsByWorkspaceId(workspace_id) {
        const result = await Channel.find({ fk_id_espacio_trabajo: workspace_id })

        return result
    }
    //Busca un canal por nombre dentro de un workspace, sin distinguir mayusculas/minusculas
    async getByNameAndWorkspaceId(name, workspace_id) {
        const escaped_name = String(name).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
        const result = await Channel.findOne({
            nombre: { $regex: `^${escaped_name}$`, $options: 'i' },
            fk_id_espacio_trabajo: workspace_id
        })

        return result
    }
    async deleteAllChannelsByWorkspaceId(workspace_id) {
        await Channel.deleteMany({ fk_id_espacio_trabajo: workspace_id })
    }
    async getById(channel_id) {
        const result = await Channel.findById(channel_id)
        return result
    }


}
const channel_repository = new ChannelRepository()

export default channel_repository
