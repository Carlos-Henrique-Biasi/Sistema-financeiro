const transacaoModel = require('../models/transacaoModel')

const transacaoController = {
    criarTransacao : async (req, res) =>{
        const { usuario_id, descricao, categoria, valor } = req.body;

        if (!usuario_id || !descricao || !categoria || !valor || Number(valor) <= 0) {
            return res.status(400).json({ erro: "Preencha todos os campos corretamente."});
        }
        
        try {
            

            const resposta1 = await transacaoModel.buscarHistoricoPorCategoria(usuario_id, categoria) 

            // Transforma a lista de objetos do banco em uma lista só de números
            const listaValores = resposta1.map(item => Number(item.valor));

            let is_anomalia = false;
            let percentual_acima = 0;

            // Chama a API em Python na porta 8000
            const respostaPython = await fetch('http://127.0.0.1:8000/analisar', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    valor_atual: Number(valor),
                    historico: listaValores
                })
            });

            if (respostaPython.ok) {
                const analise = await respostaPython.json();
                is_anomalia = analise.is_anomalia;
                percentual_acima = analise.percentual_acima;
            }

            const resposta2 = await transacaoModel.inserirTransacao(usuario_id, descricao, categoria, valor, is_anomalia, percentual_acima)
        
            return res.status(201).json({mensagem: "Transação salva!", id: resposta2.insertId, is_anomalia, percentual_acima})
        } catch (erro) {
            return res.status(500).json({mensagem: "Erro no servidor"})

        }
        
    },

    listarTransacoes : async (req,res) => {

        try {
            const {usuario_id} = req.params

            const resposta = await transacaoModel.listarPorUsuario(usuario_id)

            if(resposta.length === 0 ){
                return res.status(404).json({erro: "Dados não encontrados"})
            }

            return res.status(200).json({transacoes: resposta})
        } catch (erro) {
            return res.status(500).json({mensagem: "Erro no servidor"})
        }
        
    }
}

module.exports = transacaoController