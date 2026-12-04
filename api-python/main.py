from fastapi import FastAPI
from pydantic import BaseModel
import statistics

app = FastAPI()

# Define o formato do JSON que o Node.js vai enviar (tipo uma validação de entrada)
class DadosAnalise(BaseModel):
    valor_atual: float
    historico: list[float]

@app.post("/analisar")
def analisar_gasto(dados: DadosAnalise):
    # Regra 1: Se tiver menos de 3 gastos anteriores na categoria, não há padrão suficiente
    if len(dados.historico) < 3:
        return {
            "is_anomalia": False,
            "percentual_acima": 0.0
        }

    # Calcula a média e o desvio padrão dos gastos passados
    media = statistics.mean(dados.historico)
    desvio_padrao = statistics.stdev(dados.historico)

    # Define o limite máximo considerado "normal" (média + 2 vezes o desvio padrão)
    limite_normal = media + (2 * desvio_padrao)

    # Verifica se o gasto atual passou do limite
    if dados.valor_atual > limite_normal and media > 0:
        percentual = ((dados.valor_atual - media) / media) * 100
        return {
            "is_anomalia": True,
            "percentual_acima": round(percentual, 2)
        }

    return {
        "is_anomalia": False,
        "percentual_acima": 0.0
    }