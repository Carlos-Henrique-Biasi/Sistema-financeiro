const mysql = require('mysql2');

const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

db.connect((erro) => {
    if (erro) {
        console.error('Erro ao conectar ao banco:', erro);
        return;
    }
    console.log('Banco de dados conectado com sucesso na nova estrutura! ;)');
});

// Exporta a conexão para que as pastas 'models' possam usar o banco depois
module.exports = db;