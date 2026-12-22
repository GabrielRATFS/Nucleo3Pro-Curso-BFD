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
