from fastapi.testclient import TestClient

import conversas
from app import app

cliente = TestClient(app)


def criar_conversa(status="WAITING_HUMAN", telefone="+5551999990001", nome="Lead Teste",
                   unread=2, mensagens=("Oi", "Quero falar com uma pessoa")):
    """Insere uma conversa direto no banco (sem passar pelo bot)."""
    with conversas.transacao() as conexao:
        cursor = conexao.execute(
            "INSERT INTO conversas (contact_name, phone_number, status, unread_count, created_at)"
            " VALUES (?, ?, ?, ?, ?)",
            (nome, telefone, status, unread, conversas.agora()),
        )
        for texto in mensagens:
            conversas._gravar_mensagem(conexao, cursor.lastrowid, "lead", texto)
        return str(cursor.lastrowid)


def test_banco_vazio_lista_nada():
    resposta = cliente.get("/conversas")
    assert resposta.status_code == 200
    assert resposta.json() == []


def test_lista_resumos_em_camel_case_mais_recente_primeiro():
    antiga = criar_conversa(telefone="+5551000000001", nome="Antiga")
    with conversas.transacao() as conexao:
        conexao.execute("UPDATE mensagens SET timestamp = '2020-01-01T00:00:00Z' WHERE conversa_id = ?",
                        (int(antiga),))
    nova = criar_conversa(telefone="+5551000000002", nome="Nova", mensagens=("Bom dia",))

    corpo = cliente.get("/conversas").json()
    assert [c["id"] for c in corpo] == [nova, antiga]
    assert corpo[0] == {
        "id": nova,
        "contactName": "Nova",
        "phoneNumber": "+5551000000002",
        "avatarUrl": None,
        "status": "WAITING_HUMAN",
        "lastMessageText": "Bom dia",
        "lastMessageTimestamp": corpo[0]["lastMessageTimestamp"],
        "unreadCount": 2,
    }


def test_detalhe_traz_mensagens_em_ordem():
    conversa_id = criar_conversa()
    corpo = cliente.get(f"/conversas/{conversa_id}").json()
    assert [m["text"] for m in corpo["messages"]] == ["Oi", "Quero falar com uma pessoa"]
    assert corpo["messages"][0]["sender"] == "lead"
    assert corpo["messages"][0]["mediaType"] == "none"


def test_conversa_inexistente_da_404():
    for rota in ("/conversas/999", "/conversas/abc"):
        resposta = cliente.get(rota)
        assert resposta.status_code == 404
        assert resposta.json()["detail"] == "Conversa não encontrada."
    assert cliente.patch("/conversas/999/estado", json={"status": "BOT"}).status_code == 404
    assert cliente.post("/conversas/999/mensagens", json={"texto": "oi"}).status_code == 404
    assert cliente.post("/conversas/999/lida").status_code == 404


def test_marcar_como_lida_zera_contador():
    conversa_id = criar_conversa(unread=3)
    resposta = cliente.post(f"/conversas/{conversa_id}/lida")
    assert resposta.status_code == 200
    assert resposta.json()["unreadCount"] == 0


def test_assumir_duas_vezes_so_a_primeira_funciona():
    conversa_id = criar_conversa(status="WAITING_HUMAN")
    primeira = cliente.patch(f"/conversas/{conversa_id}/estado", json={"status": "IN_ATTENDANCE"})
    segunda = cliente.patch(f"/conversas/{conversa_id}/estado", json={"status": "IN_ATTENDANCE"})
    assert primeira.status_code == 200
    assert primeira.json()["status"] == "IN_ATTENDANCE"
    assert segunda.status_code == 409
    assert segunda.json()["detail"] == "Esta conversa já está em atendimento."


def test_transicoes_validas_do_disjuntor():
    conversa_id = criar_conversa(status="BOT")
    assert cliente.patch(f"/conversas/{conversa_id}/estado", json={"status": "IN_ATTENDANCE"}).status_code == 200
    resposta = cliente.patch(f"/conversas/{conversa_id}/estado", json={"status": "BOT"})
    assert resposta.status_code == 200
    assert resposta.json()["status"] == "BOT"


def test_transicoes_invalidas_dao_409():
    em_espera = criar_conversa(status="WAITING_HUMAN", telefone="+5551000000010")
    com_bot = criar_conversa(status="BOT", telefone="+5551000000011")
    assert cliente.patch(f"/conversas/{em_espera}/estado", json={"status": "BOT"}).status_code == 409
    # Só o bot coloca uma conversa na fila de espera.
    assert cliente.patch(f"/conversas/{com_bot}/estado", json={"status": "WAITING_HUMAN"}).status_code == 409
    assert cliente.patch(f"/conversas/{com_bot}/estado", json={"status": "BOT"}).status_code == 409


def test_estado_desconhecido_da_422():
    conversa_id = criar_conversa()
    assert cliente.patch(f"/conversas/{conversa_id}/estado", json={"status": "PAUSADO"}).status_code == 422


def test_atendente_envia_mensagem_em_atendimento():
    conversa_id = criar_conversa(status="IN_ATTENDANCE")
    resposta = cliente.post(f"/conversas/{conversa_id}/mensagens", json={"texto": "  Oi! Posso ajudar.  "})
    assert resposta.status_code == 201
    mensagem = resposta.json()
    assert mensagem["sender"] == "human_agent"
    assert mensagem["senderName"] == "Atendente"
    assert mensagem["text"] == "Oi! Posso ajudar."
    assert mensagem["status"] == "sent"
    ultima = cliente.get(f"/conversas/{conversa_id}").json()["messages"][-1]
    assert ultima == mensagem


def test_atendente_nao_envia_sem_assumir():
    conversa_id = criar_conversa(status="BOT")
    resposta = cliente.post(f"/conversas/{conversa_id}/mensagens", json={"texto": "Oi"})
    assert resposta.status_code == 409
    assert len(cliente.get(f"/conversas/{conversa_id}").json()["messages"]) == 2


def test_mensagem_vazia_do_atendente_da_422():
    conversa_id = criar_conversa(status="IN_ATTENDANCE")
    assert cliente.post(f"/conversas/{conversa_id}/mensagens", json={"texto": "   "}).status_code == 422


def test_resumo_de_midia_sem_texto():
    conversa_id = criar_conversa(mensagens=())
    with conversas.transacao() as conexao:
        conversas._gravar_mensagem(conexao, int(conversa_id), "lead", media_type="pdf",
                                   media_file_name="edital.pdf", media_url="#")
    assert cliente.get("/conversas").json()[0]["lastMessageText"] == "📄 edital.pdf"


def test_cors_permite_patch_do_painel():
    resposta = cliente.options(
        "/conversas/1/estado",
        headers={"Origin": "http://localhost:5173", "Access-Control-Request-Method": "PATCH"},
    )
    assert resposta.status_code == 200
    assert "PATCH" in resposta.headers["access-control-allow-methods"]


def test_assumir_ao_mesmo_tempo_so_um_atendente_consegue():
    from concurrent.futures import ThreadPoolExecutor

    conversa_id = criar_conversa(status="WAITING_HUMAN")

    def assumir(_):
        return cliente.patch(f"/conversas/{conversa_id}/estado", json={"status": "IN_ATTENDANCE"}).status_code

    with ThreadPoolExecutor(max_workers=8) as grupo:
        codigos = list(grupo.map(assumir, range(8)))
    assert codigos.count(200) == 1
    assert codigos.count(409) == 7


# ---------- TASK-002: entrada do lead, bot e transbordo ----------

def simular(mensagem, telefone="+5551988887777", nome="Ana Teste"):
    resposta = cliente.post("/simulador/mensagem",
                            json={"telefone": telefone, "nome": nome, "mensagem": mensagem})
    assert resposta.status_code == 200, resposta.text
    return resposta.json()


def test_telefone_novo_cria_conversa_e_bot_responde():
    saida = simular("Oi, qual o preço?")
    assert saida["status"] == "BOT"
    assert saida["intencao"] == "preco"
    assert saida["transbordo"] is False

    conversa = cliente.get(f"/conversas/{saida['conversaId']}").json()
    assert conversa["contactName"] == "Ana Teste"
    assert conversa["unreadCount"] == 0
    assert [(m["sender"], m["text"]) for m in conversa["messages"]] == [
        ("lead", "Oi, qual o preço?"),
        ("bot", saida["resposta"]),
    ]
    assert conversa["messages"][1]["senderName"] == "Bot IA"


def test_sem_nome_usa_o_telefone():
    resposta = cliente.post("/simulador/mensagem", json={"telefone": "+5551900001111", "mensagem": "oi"})
    conversa = cliente.get(f"/conversas/{resposta.json()['conversaId']}").json()
    assert conversa["contactName"] == "+5551900001111"


def test_pedido_de_humano_vai_para_fila_de_espera():
    simular("Oi")
    saida = simular("Quero falar com uma pessoa")
    assert saida["transbordo"] is True
    assert saida["status"] == "WAITING_HUMAN"
    resumo = cliente.get("/conversas").json()[0]
    assert resumo["status"] == "WAITING_HUMAN"
    assert resumo["unreadCount"] == 1


def test_bot_fica_em_silencio_fora_da_fila_do_bot():
    conversa_id = simular("quero falar com uma pessoa")["conversaId"]
    em_espera = simular("alguém aí?")
    assert em_espera["resposta"] is None
    assert em_espera["status"] == "WAITING_HUMAN"

    cliente.patch(f"/conversas/{conversa_id}/estado", json={"status": "IN_ATTENDANCE"})
    em_atendimento = simular("qual o preço?")
    assert em_atendimento["resposta"] is None

    conversa = cliente.get(f"/conversas/{conversa_id}").json()
    assert conversa["unreadCount"] == 3
    assert [m["sender"] for m in conversa["messages"]] == ["lead", "bot", "lead", "lead"]


def test_fluxo_completo_bot_humano_bot():
    conversa_id = simular("quero falar com um atendente")["conversaId"]
    assert cliente.patch(f"/conversas/{conversa_id}/estado", json={"status": "IN_ATTENDANCE"}).status_code == 200
    assert cliente.post(f"/conversas/{conversa_id}/mensagens", json={"texto": "Oi, sou a Lena!"}).status_code == 201
    assert cliente.patch(f"/conversas/{conversa_id}/estado", json={"status": "BOT"}).status_code == 200

    depois = simular("qual o preço?")
    assert depois["status"] == "BOT"
    assert depois["intencao"] == "preco"
    senders = [m["sender"] for m in cliente.get(f"/conversas/{conversa_id}").json()["messages"]]
    assert senders == ["lead", "bot", "human_agent", "lead", "bot"]


def test_simulador_valida_entrada():
    assert cliente.post("/simulador/mensagem", json={"telefone": "+5551999990000", "mensagem": "  "}).status_code == 422
    assert cliente.post("/simulador/mensagem", json={"telefone": "123", "mensagem": "oi"}).status_code == 422


def test_simulador_pode_ser_desligado(monkeypatch):
    import importlib

    import app as modulo_app

    monkeypatch.setenv("SIMULADOR_ATIVO", "0")
    try:
        desligado = TestClient(importlib.reload(modulo_app).app)
        assert desligado.post("/simulador/mensagem",
                              json={"telefone": "+5551999990000", "mensagem": "oi"}).status_code in (404, 405)
    finally:
        monkeypatch.delenv("SIMULADOR_ATIVO")
        importlib.reload(modulo_app)


def test_seed_cria_exemplos_nas_tres_filas():
    import seed

    assert seed.recriar_exemplos() == 5
    assert seed.recriar_exemplos() == 5  # rodar de novo não duplica
    status = sorted(c["status"] for c in cliente.get("/conversas").json())
    assert status == ["BOT", "BOT", "IN_ATTENDANCE", "WAITING_HUMAN", "WAITING_HUMAN"]
    mariana = next(c for c in cliente.get("/conversas").json() if c["contactName"] == "Mariana Souza")
    detalhe = cliente.get(f"/conversas/{mariana['id']}").json()
    assert detalhe["messages"][3]["mediaType"] == "image"
