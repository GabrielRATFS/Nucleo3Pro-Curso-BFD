import pytest

from chatbot import responder_mensagem

SAUDACAO = "Oi! Tudo bem? Como posso te ajudar?"
PRECO = "Posso te ajudar com os preços! Qual curso tu gostaria de consultar?"
AULA = "Tu quer saber sobre as aulas ou a modalidade de algum curso específico?"
COMPRA = "Vou encaminhar teu interesse para o atendimento administrativo."
NAO_ENTENDI = (
    "Não consegui identificar tua dúvida. Posso te ajudar com cursos, "
    "preços, aulas ou encaminhar teu atendimento."
)


@pytest.mark.parametrize(
    "mensagem, esperado",
    [
        # Saudações
        ("oi", SAUDACAO),
        ("Olá!", SAUDACAO),
        ("ola", SAUDACAO),
        ("Boa noite", SAUDACAO),
        ("bom dia", SAUDACAO),
        # Palavras que só CONTÊM "oi"/"ola" não são saudação
        ("Quero comprar o curso da noite", COMPRA),
        ("Quanto custa? Tenho dois filhos", PRECO),
        ("Tem aula na escola?", AULA),
        # Saudação + pergunta: responde a pergunta e cumprimenta
        ("Oi, qual o preço?", "Oi! " + PRECO),
        ("Olá, as aulas são online?", "Oi! " + AULA),
        # Variações de palavras
        ("Qual o valor?", PRECO),
        ("Qual o investimento do curso?", PRECO),
        ("Quero me inscrever", COMPRA),
        ("Como faço a inscrição?", COMPRA),
        ("quero fazer matrícula", COMPRA),
        ("É presencial?", AULA),
        # Maiúsculas e acentos
        ("QUANTO CUSTA", PRECO),
        ("preco", PRECO),
        # Nada reconhecido
        ("", NAO_ENTENDI),
        ("Qual o endereço?", NAO_ENTENDI),
    ],
)
def test_responder_mensagem(mensagem, esperado):
    assert responder_mensagem(mensagem) == esperado


# --- Intenções e transbordo para humano --------------------------------------

from chatbot import RESPOSTAS, analisar_mensagem, classificar_mensagem, responder  # noqa: E402


@pytest.mark.parametrize(
    "mensagem, intencao, transbordo",
    [
        # Pedido de atendente humano → transbordo
        ("Quero falar com uma pessoa", "atendimento_humano", True),
        ("Atendimento humano", "atendimento_humano", True),
        ("quero falar com atendente", "atendimento_humano", True),
        ("Oi, quero falar com atendente sobre o preço", "atendimento_humano", True),
        # Problema de pagamento → transbordo
        ("Tentei pagar o boleto mas o código não funciona", "pagamento", True),
        ("meu pagamento não funcionou", "pagamento", True),
        ("Vocês aceitam pix?", "pagamento", True),
        # Assuntos que o bot resolve → sem transbordo
        ("Qual o valor?", "preco", False),
        ("As aulas são online?", "aula", False),
        ("Quero me inscrever", "compra", False),
        ("Obrigada!", "agradecimento", False),
        ("valeu", "agradecimento", False),
        ("tchau", "despedida", False),
        ("Até mais", "despedida", False),
        ("oi", "saudacao", False),
        ("Qual o endereço?", "nao_entendi", False),
        # Palavras parecidas que NÃO são pedido de humano
        ("Oi pessoal, qual o valor?", "preco", False),
    ],
)
def test_classificacao_e_transbordo(mensagem, intencao, transbordo):
    resultado = analisar_mensagem(mensagem)
    assert classificar_mensagem(mensagem) == intencao
    assert resultado["intencao"] == intencao
    assert resultado["transbordo"] is transbordo


def test_menu_usa_as_mesmas_respostas_da_conversa():
    assert responder("1") == RESPOSTAS["cursos"]
    assert responder("3") == responder_mensagem("quero comprar")
    assert responder("4") == RESPOSTAS["atendimento_humano"]
    assert responder("9").startswith("Não entendi tua escolha")


def test_todas_as_intencoes_tem_resposta():
    for intencao in ("atendimento_humano", "pagamento", "preco", "aula", "compra",
                     "agradecimento", "despedida", "saudacao", "nao_entendi"):
        assert RESPOSTAS[intencao]
