# Chatbot inicial da PreparaPRO
# Protótipo de atendimento — no terminal e pela API (app.py).
#
# Os dois modos usam as MESMAS respostas (dicionário RESPOSTAS):
#   - menu numerado ........ python chatbot.py menu
#   - conversa livre ....... python chatbot.py        (é o modo que a API usa)

import re
import sys
import unicodedata

ATENDENTE_RESPONSAVEL = "profa. Lena"

RESPOSTAS = {
    "saudacao": "Oi! Tudo bem? Como posso te ajudar?",
    "cursos": (
        "Posso te ajudar com informações sobre os cursos "
        "da PreparaPRO. Qual curso te interessa?"
    ),
    "preco": (
        "Posso te ajudar com os preços! "
        "Qual curso tu gostaria de consultar?"
    ),
    "aula": (
        "Tu quer saber sobre as aulas ou a modalidade "
        "de algum curso específico?"
    ),
    "aulas_provas": (
        "As informações sobre modalidades, aulas e datas "
        "de provas precisam ser confirmadas no catálogo "
        "atualizado da PreparaPRO."
    ),
    "compra": (
        "Vou encaminhar teu interesse para o "
        "atendimento administrativo."
    ),
    "atendimento_humano": (
        f"Vou solicitar o atendimento da {ATENDENTE_RESPONSAVEL}. "
        "Aguarda só um pouquinho que já vamos te responder!"
    ),
    "pagamento": (
        "Entendi, é sobre pagamento. Vou te passar para a nossa equipe, "
        "que resolve isso contigo. Aguarda só um pouquinho!"
    ),
    "agradecimento": "Por nada! Se precisar de mais alguma coisa, é só chamar.",
    "despedida": "Obrigado pelo contato! Até mais.",
    "nao_entendi": (
        "Não consegui identificar tua dúvida. "
        "Posso te ajudar com cursos, preços, aulas "
        "ou encaminhar teu atendimento."
    ),
}

# Intenções que passam a conversa para um humano (fila "Aguardando Humano"
# da caixa de entrada — INIT-002).
INTENCOES_COM_TRANSBORDO = {"atendimento_humano", "pagamento"}

# Palavras-chave sem acento (o texto do cliente também perde os acentos
# antes da comparação).
# RADICAIS: o COMEÇO da palavra ("inscr" reconhece "inscrição", "inscrever"...).
# EXATAS: a palavra inteira ("pessoa" sim, "pessoal" não).
RADICAIS = {
    "atendimento_humano": ("atendent", "atendimento", "human"),
    "pagamento": ("pagament", "pagar", "paguei", "boleto", "pix", "cartao", "cobranc", "cobrad"),
    "preco": ("preco", "valor", "cust", "investimento", "mensalidade"),
    "aula": ("aula", "online", "presencial", "modalidade", "ead"),
    "compra": ("compra", "compro", "inscr", "matricul"),
    "agradecimento": ("obrigad", "valeu", "agradec", "brigad"),
}
EXATAS = {
    "atendimento_humano": {"pessoa", "pessoas"},
}

# Ordem de prioridade: pedir um humano vence qualquer outro assunto
# ("oi, quero falar com atendente sobre o preço" → atendente).
ORDEM_INTENCOES = ("atendimento_humano", "pagamento", "preco", "aula", "compra", "agradecimento")

SAUDACOES = {"oi", "oie", "ola", "opa", "eai"}
SAUDACOES_COMPOSTAS = ("bom dia", "boa tarde", "boa noite")
DESPEDIDAS = {"tchau", "tchauzinho", "flw", "falou"}
DESPEDIDAS_COMPOSTAS = ("ate mais", "ate logo", "ate breve", "ate amanha")


def separar_palavras(mensagem):
    """Deixa o texto minúsculo, sem acentos, e devolve a lista de palavras."""
    texto = unicodedata.normalize("NFD", mensagem.lower())
    texto = "".join(letra for letra in texto if unicodedata.category(letra) != "Mn")
    return re.findall(r"\w+", texto)


def tem_intencao(palavras, intencao):
    radicais = RADICAIS.get(intencao, ())
    exatas = EXATAS.get(intencao, set())
    return any(p.startswith(radicais) or p in exatas for p in palavras)


def contem(palavras, simples, compostas):
    frase = " ".join(palavras)
    return any(p in simples for p in palavras) or any(c in frase for c in compostas)


def eh_saudacao(palavras):
    return contem(palavras, SAUDACOES, SAUDACOES_COMPOSTAS)


def eh_despedida(palavras):
    return contem(palavras, DESPEDIDAS, DESPEDIDAS_COMPOSTAS)


def classificar_mensagem(mensagem):
    """Devolve a intenção principal da mensagem (uma chave de RESPOSTAS)."""
    palavras = separar_palavras(mensagem)

    for intencao in ORDEM_INTENCOES:
        if tem_intencao(palavras, intencao):
            return intencao

    if eh_despedida(palavras):
        return "despedida"
    if eh_saudacao(palavras):
        return "saudacao"
    return "nao_entendi"


def analisar_mensagem(mensagem):
    """Resposta completa para a API: texto, intenção e se precisa de humano."""
    intencao = classificar_mensagem(mensagem)
    resposta = RESPOSTAS[intencao]

    # Se o cliente também cumprimentou, cumprimenta de volta.
    if intencao not in ("saudacao", "despedida", "nao_entendi") and eh_saudacao(separar_palavras(mensagem)):
        resposta = "Oi! " + resposta

    return {
        "resposta": resposta,
        "intencao": intencao,
        "transbordo": intencao in INTENCOES_COM_TRANSBORDO,
    }


def responder_mensagem(mensagem):
    """Só o texto da resposta (mantido para quem já usa esta função)."""
    return analisar_mensagem(mensagem)["resposta"]


# ---------------------------------------------------------------------------
# Modo menu (terminal)
# ---------------------------------------------------------------------------

OPCOES_MENU = {
    "1": ("Consultar informações sobre cursos", "cursos"),
    "2": ("Saber sobre aulas e provas", "aulas_provas"),
    "3": ("Tenho interesse em comprar um curso", "compra"),
    "4": ("Falar com o atendimento", "atendimento_humano"),
}


def mostrar_menu():
    print("\nOlá! Sou o assistente virtual da PreparaPRO.")
    print("Como posso te ajudar?")
    for numero, (texto, _) in OPCOES_MENU.items():
        print(f"{numero} - {texto}")
    print("0 - Encerrar conversa")


def responder(opcao):
    if opcao in OPCOES_MENU:
        return RESPOSTAS[OPCOES_MENU[opcao][1]]
    return "Não entendi tua escolha. Vamos tentar novamente?"


def iniciar_chatbot():
    while True:
        mostrar_menu()
        opcao = input("Digite o número da opção desejada: ").strip()

        if opcao == "0":
            print(RESPOSTAS["despedida"])
            break

        if opcao not in OPCOES_MENU:
            print("Opção inválida. Escolhe uma opção do menu.")
            continue

        print("\nPreparaPRO:", responder(opcao))


# ---------------------------------------------------------------------------
# Modo conversa livre (terminal) — mesmo comportamento da API
# ---------------------------------------------------------------------------

def iniciar_conversa():
    print("\nOlá! Sou o assistente virtual da PreparaPRO.")
    print("Escreve 'sair' para encerrar a conversa.")

    while True:
        mensagem = input("\nTu: ").strip()

        if mensagem.lower() == "sair":
            print("PreparaPRO:", RESPOSTAS["despedida"])
            break

        resultado = analisar_mensagem(mensagem)
        print("PreparaPRO:", resultado["resposta"])
        if resultado["transbordo"]:
            print("(conversa encaminhada para atendimento humano)")


if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "menu":
        iniciar_chatbot()
    else:
        iniciar_conversa()
