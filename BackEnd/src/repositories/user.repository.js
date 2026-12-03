/* Un repository es donde manejamos la comunicacion con nuestros datos (Generalmente la DB) */


import User from "../models/user.model.js"

class UserRepository {
    async crearUsuario(username, email, password) {
        await User.create({ username: username, email: email, password: password })
    }

    //Version MongoDB
    async getUsers() {
        const result = await User.find()
        console.log(result)
        return result

    }
    async getUsersByCreationDate(min_date, max_date) {
        const result = await User.find(
            {
                fecha_creacion: {
                    $gte: new Date(min_date),  //Establece una fecha minima
                    $lte: new Date(max_date)   //Establece una fecha maxima
                }
            }
        )
        console.log(result)
        return result

    }


    /*Reglas para que tu servidor no se sature:
        -siempre que podamos, usar filtros del lado de la DB (son muchos mas oprtimos que usar for of)
     */

    async getUsersByName(name) {
        const result = await User.find({ nombre: name, activo: true })

        return result
    }


    async getUsersBySearchTherm(term) {
        const result = await User.find(
            {
                nombre: {
                    $regex: term,
                    $options: 'i' //para que no sea key sensitive (sin diferencia entre mayusculas y minusculas)
                }
            }
        )
        return result
    }


    //MongoDB  
    async getUserById(user_id) {
        const result = await User.findById(user_id)

        return result
    }


    async getUserByEmail(email) {

        //Te devuelve null (si no encuentra) o un objeto con el resultado
        const result = await User.findOne({ email: email })
        return result
    }

    async deleteUserById(user_id) {
        const result = await User.findByIdAndDelete(user_id)
        return result
    }

    async softDeleteUserById(user_id) {
        const result = await User.findByIdAndUpdate(user_id, { activo: false })
        return result
    }

    async updateById(user_id, update_data) {
        return await User.findByIdAndUpdate(
            user_id,
            update_data
        )
    }
}

const user_repository = new UserRepository()

export default user_repository