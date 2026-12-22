import os
from typing import Annotated

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, StringConstraints

from chatbot import responder_mensagem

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


@app.post("/mensagem")
def processar_mensagem(dados: MensagemEntrada):
    resposta = responder_mensagem(dados.mensagem)

    return {"resposta": resposta}
