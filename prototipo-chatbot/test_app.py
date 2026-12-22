from fastapi.testclient import TestClient

from app import app

cliente = TestClient(app)


def test_inicio():
    resposta = cliente.get("/")
    assert resposta.status_code == 200
    assert resposta.json() == {"mensagem": "Chatbot PreparaPRO está funcionando!"}


def test_mensagem_valida():
    resposta = cliente.post("/mensagem", json={"mensagem": "Oi, qual o preço?"})
    assert resposta.status_code == 200
    assert resposta.json()["resposta"].startswith("Oi! Posso te ajudar com os preços")


def test_mensagem_vazia_e_recusada():
    assert cliente.post("/mensagem", json={"mensagem": ""}).status_code == 422
    assert cliente.post("/mensagem", json={"mensagem": "   "}).status_code == 422


def test_mensagem_ausente_e_recusada():
    assert cliente.post("/mensagem", json={}).status_code == 422


def test_cors_libera_front_local():
    resposta = cliente.options(
        "/mensagem",
        headers={
            "Origin": "http://localhost:5173",
            "Access-Control-Request-Method": "POST",
        },
    )
    assert resposta.status_code == 200
    assert resposta.headers["access-control-allow-origin"] == "http://localhost:5173"


def test_cors_bloqueia_origem_desconhecida():
    resposta = cliente.options(
        "/mensagem",
        headers={
            "Origin": "https://site-estranho.com",
            "Access-Control-Request-Method": "POST",
        },
    )
    assert "access-control-allow-origin" not in resposta.headers
