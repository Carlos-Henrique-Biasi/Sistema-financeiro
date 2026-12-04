const db = require('../config/db')

const transacaoModel = {
    buscarHistoricoPorCategoria : async(usuario_id, categoria) => {
        const query = 'SELECT * FROM transacoes WHERE usuario_id = ? AND categoria = ?'
        const [resultado] = await db.promise().query(query, [usuario_id, categoria]);

        return resultado
    },

    inserirTransacao : async(usuario_id, descricao, categoria, valor, is_anomalia, percentual_acima) => {
        const query = 'INSERT INTO transacoes (usuario_id, descricao, categoria, valor, is_anomalia, percentual_acima) VALUES (?,?,?,?,?,?)'
        const [resultado] = await db.promise().query(query, [usuario_id, descricao, categoria, valor, is_anomalia, percentual_acima])
    
        return resultado
    },

    listarPorUsuario : async(usuario_id) => {
        const query = 'SELECT * FROM transacoes WHERE usuario_id = ?'
        const [resultado] = await db.promise().query(query, [usuario_id])

        return resultado
    }
}

module.exports = transacaoModel