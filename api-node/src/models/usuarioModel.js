const db = require('../config/db')

const usuarioModel ={
    cadastrarUsuario : async(cpf, senha, nome) => {
        const query = 'INSERT INTO usuarios (cpf, senha, nome) values (?,?,?)'
        const [resultado] = await db.promise().query(query, [cpf, senha, nome]);

        return resultado
    },

    buscarPorCpf : async(cpf) => {
        const query = 'SELECT * FROM usuarios WHERE cpf = ?'
        const [resultado] = await db.promise().query(query, [cpf])

        return resultado
    }
} 

module.exports = usuarioModel