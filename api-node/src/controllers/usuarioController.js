const usuarioModel = require('../models/usuarioModel')
const bcrypt = require('bcrypt')

const usuarioController = {
    criarUsuarioComSenhaVísivel : async (req, res) =>{
        const {cpf, senha, nome} = req.body

        if (!cpf || !senha || !nome) {
            return res.status(400).json({ erro: "Preencha todos os campos corretamente."});
        }

        try {
            const resposta1 = await usuarioModel.buscarPorCpf(cpf)

            if(resposta1.length !== 0){
                return res.status(409).json({message: "esse Cpf já está cadastrado."})
            }

            const resposta2 = await usuarioModel.cadastrarUsuario(cpf, senha, nome)

            return res.status(201).json({message: "Usuario cadastrado com sucesso", id: resposta2.insertId})

        } catch (erro) {
            return res.status(500).json({mensagem: "Erro no servidor"})

        }
    },

    criarUsuario : async (req, res) =>{
        const {cpf, senha, nome} = req.body
        const salt = 10

        if (!cpf || !senha || !nome) {
            return res.status(400).json({ erro: "Preencha todos os campos corretamente."});
        }

        try {
            const resposta1 = await usuarioModel.buscarPorCpf(cpf)

            if(resposta1.length !== 0){
                return res.status(409).json({message: "esse Cpf já está cadastrado."})
            }

            const senhaCriptografada = await bcrypt.hash(senha, salt)

            const resposta2 = await usuarioModel.cadastrarUsuario(cpf, senhaCriptografada , nome)

            return res.status(201).json({message: "Usuario cadastrado com sucesso", id: resposta2.insertId})

        } catch (erro) {
            return res.status(500).json({mensagem: "Erro no servidor"})

        }
    }
}

module.exports = usuarioController