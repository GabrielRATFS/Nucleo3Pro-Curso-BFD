import os
from typing import Annotated, Literal

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, StringConstraints
from pydantic.alias_generators import to_camel

import conversas
from chatbot import RESPOSTAS, analisar_mensagem

app = FastAPI()

# Endereços do front end que podem chamar a API. Padrão: o Vite em
# desenvolvimento. Em produção, defina CORS_ORIGINS com os endereços
# separados por vírgula, ex.: "https://preparapro.com.br,https://www.preparapro.com.br"
origens = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[origem.strip() for origem in origens.split(",") if origem.strip()],
    allow_methods=["GET", "POST", "PATCH"],
    allow_headers=["Content-Type"],
)


class MensagemEntrada(BaseModel):
    # Tira espaços das pontas e recusa mensagem vazia ou gigante.
    mensagem: Annotated[
        str, StringConstraints(strip_whitespace=True, min_length=1, max_length=1000)
    ]


@app.get("/")
def inicio():
    return {"mensagem": "Chatbot PreparaPRO está funcionando!"}


class MensagemSaida(BaseModel):
    resposta: str
    # Assunto identificado (ex.: "preco", "atendimento_humano").
    intencao: Literal[tuple(RESPOSTAS)]
    # True = a conversa deve ir para a fila "Aguardando Humano" (INIT-002)
    # e o bot deve parar de responder até um atendente devolver a conversa.
    transbordo: bool


@app.post("/mensagem", response_model=MensagemSaida)
def processar_mensagem(dados: MensagemEntrada):
    return analisar_mensagem(dados.mensagem)


# ---------- Caixa de Entrada (INIT-005) ----------
# Respostas em camelCase, no mesmo formato que o painel usa (contratos da INIT-002).

Status = Literal["BOT", "WAITING_HUMAN", "IN_ATTENDANCE"]


class ModeloPainel(BaseModel):
    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True)


class ConversaResumo(ModeloPainel):
    id: str
    contact_name: str
    phone_number: str
    avatar_url: str | None = None
    status: Status
    last_message_text: str
    last_message_timestamp: str
    unread_count: int


class Mensagem(ModeloPainel):
    id: str
    sender: Literal["lead", "bot", "human_agent"]
    sender_name: str | None = None
    text: str | None = None
    media_type: Literal["none", "image", "pdf"] = "none"
    media_url: str | None = None
    media_file_name: str | None = None
    timestamp: str
    status: Literal["sent", "delivered", "read"] | None = None


class ConversaDetalhe(ConversaResumo):
    messages: list[Mensagem]


class NovoEstado(BaseModel):
    status: Status


class MensagemAtendente(BaseModel):
    texto: Annotated[
        str, StringConstraints(strip_whitespace=True, min_length=1, max_length=4096)
    ]


def _executar(operacao, *args):
    """Traduz os erros do módulo de conversas para respostas HTTP."""
    try:
        return operacao(*args)
    except conversas.ConversaNaoEncontrada:
        raise HTTPException(status_code=404, detail="Conversa não encontrada.") from None
    except conversas.ConflitoDeEstado as erro:
        raise HTTPException(status_code=409, detail=str(erro)) from None


@app.get("/conversas", response_model=list[ConversaResumo])
def listar_conversas():
    return conversas.listar_conversas()


@app.get("/conversas/{conversa_id}", response_model=ConversaDetalhe)
def obter_conversa(conversa_id: str):
    return _executar(conversas.obter_conversa, conversa_id)


@app.post("/conversas/{conversa_id}/lida", response_model=ConversaResumo)
def marcar_como_lida(conversa_id: str):
    return _executar(conversas.marcar_como_lida, conversa_id)


@app.patch("/conversas/{conversa_id}/estado", response_model=ConversaResumo)
def mudar_estado(conversa_id: str, dados: NovoEstado):
    return _executar(conversas.mudar_estado, conversa_id, dados.status)


@app.post("/conversas/{conversa_id}/mensagens", response_model=Mensagem, status_code=201)
def enviar_mensagem(conversa_id: str, dados: MensagemAtendente):
    return _executar(conversas.enviar_mensagem_atendente, conversa_id, dados.texto)


# ---------- Simulador do WhatsApp (INIT-005, TASK-002) ----------
# Faz o papel do webhook do WhatsApp enquanto ele não existe.
# Desligue em produção com SIMULADOR_ATIVO=0.


class SimuladorEntrada(BaseModel):
    telefone: Annotated[str, StringConstraints(strip_whitespace=True, min_length=8, max_length=20)]
    nome: Annotated[str, StringConstraints(strip_whitespace=True, max_length=80)] | None = None
    mensagem: Annotated[
        str, StringConstraints(strip_whitespace=True, min_length=1, max_length=1000)
    ]


class SimuladorSaida(ModeloPainel):
    conversa_id: str
    status: Status
    resposta: str | None
    intencao: Literal[tuple(RESPOSTAS)] | None
    transbordo: bool


def simular_mensagem(dados: SimuladorEntrada):
    return conversas.receber_mensagem_lead(dados.telefone, dados.nome or None, dados.mensagem)


if os.getenv("SIMULADOR_ATIVO", "1") != "0":
    app.post(
        "/simulador/mensagem",
        response_model=SimuladorSaida,
        summary="Simula uma mensagem do lead chegando pelo WhatsApp",
    )(simular_mensagem)
