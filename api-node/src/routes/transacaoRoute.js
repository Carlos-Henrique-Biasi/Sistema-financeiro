const express = require('express');
const router = express.Router();

const transacaoController = require('../controllers/transacaoController')

router.get('/buscarTransacoes/:usuario_id', transacaoController.listarTransacoes)
router.post('/fazerTransacao', transacaoController.criarTransacao)

module.exports = router