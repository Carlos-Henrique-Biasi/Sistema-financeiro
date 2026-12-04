const express = require('express')
const router = express.Router()

const usuarioController = require('../controllers/usuarioController')

router.post('/criarUsuarioSenha', usuarioController.criarUsuarioComSenhaVísivel)
router.post('/criarUsuario', usuarioController.criarUsuario)

module.exports = router