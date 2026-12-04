const URL_BASE_API = 'http://localhost:3000/api';

// Elementos do controle de usuário ativo
const inputUsuarioAtivo = document.getElementById('input-usuario-ativo');
const botaoCarregarUsuario = document.getElementById('botao-carregar-usuario');

// Elementos do formulário de cadastro de usuário
const formCadastroUsuario = document.getElementById('formulario-cadastro-usuario');
const feedbackUsuario = document.getElementById('mensagem-feedback-usuario');

// Elementos do formulário e lista de transações
const formNovaTransacao = document.getElementById('formulario-nova-transacao');
const feedbackTransacao = document.getElementById('mensagem-feedback-transacao');
const listaHistoricoTransacoes = document.getElementById('lista-historico-transacoes');

// Cadastrar novo usuário na rota com senha criptografada
formCadastroUsuario.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    feedbackUsuario.textContent = 'Cadastrando usuário...';
    feedbackUsuario.className = 'mensagem-feedback texto-suave';

    const dadosUsuario = {
        nome: document.getElementById('campo-nome-usuario').value.trim(),
        cpf: document.getElementById('campo-cpf-usuario').value.trim(),
        senha: document.getElementById('campo-senha-usuario').value
    };

    try {
        const resposta = await fetch(`${URL_BASE_API}/criarUsuario`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dadosUsuario)
        });

        const resultado = await resposta.json();

        if (resposta.ok) {
            feedbackUsuario.textContent = `${resultado.message}! ID gerado: ${resultado.id}. Já selecionamos este usuário para você.`;
            feedbackUsuario.className = 'mensagem-feedback texto-sucesso';
            
            // Atualiza o ID ativo na tela e limpa o formulário
            inputUsuarioAtivo.value = resultado.id;
            formCadastroUsuario.reset();
            carregarHistoricoTransacoes();
        } else {
            feedbackUsuario.textContent = resultado.message || resultado.erro || 'Erro ao cadastrar usuário.';
            feedbackUsuario.className = 'mensagem-feedback texto-erro';
        }
    } catch (erro) {
        feedbackUsuario.textContent = 'Erro de conexão com o servidor Node.js.';
        feedbackUsuario.className = 'mensagem-feedback texto-erro';
    }
});

// Buscar histórico de transações do usuário ativo
async function carregarHistoricoTransacoes() {
    const usuarioId = Number(inputUsuarioAtivo.value);

    if (!usuarioId || usuarioId <= 0) {
        listaHistoricoTransacoes.innerHTML = '<p class="texto-erro">Informe um ID de usuário válido.</p>';
        return;
    }

    try {
        const resposta = await fetch(`${URL_BASE_API}/buscarTransacoes/${usuarioId}`);
        const dados = await resposta.json();

        if (!resposta.ok) {
            listaHistoricoTransacoes.innerHTML = `<p class="texto-suave">${dados.erro || 'Nenhuma transação encontrada para este usuário.'}</p>`;
            return;
        }

        listaHistoricoTransacoes.innerHTML = '';

        dados.transacoes.forEach((transacao) => {
            const ehAnomalia = Boolean(transacao.is_anomalia);
            const dataFormatada = new Date(transacao.criado_em).toLocaleString('pt-BR');
            const valorFormatado = Number(transacao.valor).toLocaleString('pt-BR', {
                style: 'currency',
                currency: 'BRL'
            });

            const cartaoItem = document.createElement('div');
            cartaoItem.className = `item-transacao ${ehAnomalia ? 'cartao-anomalia' : ''}`;

            cartaoItem.innerHTML = `
                <div class="coluna-esquerda">
                    <span class="descricao-gasto">${transacao.descricao}</span>
                    <span class="detalhes-gasto">Categoria: ${transacao.categoria} | ${dataFormatada}</span>
                </div>
                <div class="coluna-direita">
                    <span class="valor-gasto">${valorFormatado}</span>
                    ${ehAnomalia
                        ? `<span class="selo-anomalia">ANOMALIA (+${transacao.percentual_acima}% acima da média)</span>`
                        : `<span class="selo-normal">Padrão normal</span>`
                    }
                </div>
            `;

            listaHistoricoTransacoes.appendChild(cartaoItem);
        });
    } catch (erro) {
        listaHistoricoTransacoes.innerHTML = '<p class="texto-erro">Falha ao conectar na API Node.js (porta 3000).</p>';
    }
}

// Registrar nova transação (Node.js + análise em Python)
formNovaTransacao.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    feedbackTransacao.textContent = 'Enviando transação para análise...';
    feedbackTransacao.className = 'mensagem-feedback texto-suave';

    const dadosTransacao = {
        usuario_id: Number(inputUsuarioAtivo.value),
        descricao: document.getElementById('campo-descricao').value.trim(),
        categoria: document.getElementById('campo-categoria').value,
        valor: Number(document.getElementById('campo-valor').value)
    };

    try {
        const resposta = await fetch(`${URL_BASE_API}/fazerTransacao`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dadosTransacao)
        });

        const resultado = await resposta.json();

        if (resposta.ok) {
            if (resultado.is_anomalia) {
                feedbackTransacao.textContent = `Alerta: Gasto salvo, mas o Python detectou anomalia (+${resultado.percentual_acima}% acima da média)!`;
                feedbackTransacao.className = 'mensagem-feedback texto-erro';
            } else {
                feedbackTransacao.textContent = 'Transação salva dentro do padrão normal!';
                feedbackTransacao.className = 'mensagem-feedback texto-sucesso';
            }

            formNovaTransacao.reset();
            carregarHistoricoTransacoes();
        } else {
            feedbackTransacao.textContent = resultado.erro || 'Erro ao registrar transação.';
            feedbackTransacao.className = 'mensagem-feedback texto-erro';
        }
    } catch (erro) {
        feedbackTransacao.textContent = 'Erro de comunicação com o servidor.';
        feedbackTransacao.className = 'mensagem-feedback texto-erro';
    }
});

// Recarregar histórico quando trocar o ID do usuário manualmente
botaoCarregarUsuario.addEventListener('click', carregarHistoricoTransacoes);

// Carregar dados iniciais ao abrir a página
carregarHistoricoTransacoes();