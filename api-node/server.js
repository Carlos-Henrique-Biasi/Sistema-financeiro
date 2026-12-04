require('dotenv').config()
const express = require('express')
const cors = require('cors')
require('./src/config/db')

const transacoesRoutes = require('./src/routes/transacaoRoute')
const usuarioRoutes = require('./src/routes/usuarioRoutes')

const app = express()
app.use(cors())
app.use(express.json())

app.use('/api', transacoesRoutes)
app.use('/api',usuarioRoutes)

app.listen(3000, () => {
    console.log(`Servidor rodando na porta 3000`);
});