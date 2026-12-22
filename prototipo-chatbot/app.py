import os
from typing import Annotated, Literal

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, StringConstraints

from chatbot import RESPOSTAS, analisar_mensagem

app = FastAPI()

# Endereços do front end que podem chamar a API. Padrão: o Vite em
# desenvolvimento. Em produção, defina CORS_ORIGINS com os endereços
# separados por vírgula, ex.: "https://preparapro.com.br,https://www.preparapro.com.br"
origens = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[origem.strip() for origem in origens.split(",") if origem.strip()],
    allow_methods=["GET", "POST"],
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
