
# Chatbot inicial da PreparaPRO
# Protótipo de atendimento no terminal — ainda sem WhatsApp.

import re
import unicodedata


def mostrar_menu():
    print("\nOlá! Sou o assistente virtual da PreparaPRO.")
    print("Como posso te ajudar?")
    print("1 - Consultar informações sobre cursos")
    print("2 - Saber sobre aulas e provas")
    print("3 - Tenho interesse em comprar um curso")
    print("4 - Falar com o atendimento")
    print("0 - Encerrar conversa")


def responder(opcao):
    if opcao == "1":
        return (
            "Posso te ajudar com informações sobre os cursos "
            "da PreparaPRO. Qual curso te interessa?"
        )

    elif opcao == "2":
        return (
            "As informações sobre modalidades, aulas e datas "
            "de provas precisam ser confirmadas no catálogo "
            "atualizado da PreparaPRO."
        )

    elif opcao == "3":
        return (
            "Que bom que tu tens interesse! Vou encaminhar "
            "teu interesse para o atendimento administrativo."
        )

    elif opcao == "4":
        return (
            "Vou solicitar o atendimento da profa. Lena."
        )

    else:
        return "Não entendi tua escolha. Vamos tentar novamente?"


def iniciar_chatbot():
    while True:
        mostrar_menu()
        opcao = input("Digite o número da opção desejada: ").strip()

        if opcao == "0":
            print("Obrigado pelo contato! Até mais.")
            break

        if opcao not in ["1", "2", "3", "4"]:
            print("Opção inválida. Escolhe uma opção do menu.")
            continue

        resposta = responder(opcao)
        print("\nPreparaPRO:", resposta)




# Palavras-chave sem acento (o texto do cliente também perde os acentos
# antes da comparação). Cada item é o COMEÇO de uma palavra: "inscr"
# reconhece "inscrição", "inscrever", "inscrevo"...
RADICAIS_PRECO = ("preco", "valor", "cust", "investimento", "mensalidade")
RADICAIS_AULA = ("aula", "online", "presencial", "modalidade", "ead")
RADICAIS_COMPRA = ("compra", "compro", "inscr", "matricul")

SAUDACOES = {"oi", "oie", "ola", "opa", "eai"}
SAUDACOES_COMPOSTAS = ("bom dia", "boa tarde", "boa noite")


def separar_palavras(mensagem):
    """Deixa o texto minúsculo, sem acentos, e devolve a lista de palavras."""
    texto = unicodedata.normalize("NFD", mensagem.lower())
    texto = "".join(letra for letra in texto if unicodedata.category(letra) != "Mn")
    return re.findall(r"\w+", texto)


def tem_radical(palavras, radicais):
    return any(palavra.startswith(radicais) for palavra in palavras)


def eh_saudacao(palavras):
    frase = " ".join(palavras)
    return any(palavra in SAUDACOES for palavra in palavras) or any(
        saudacao in frase for saudacao in SAUDACOES_COMPOSTAS
    )


def responder_mensagem(mensagem):
    palavras = separar_palavras(mensagem)

    # As intenções são verificadas antes da saudação: em "Oi, qual o preço?"
    # o importante é o preço.
    if tem_radical(palavras, RADICAIS_PRECO):
        resposta = (
            "Posso te ajudar com os preços! "
            "Qual curso tu gostaria de consultar?"
        )

    elif tem_radical(palavras, RADICAIS_AULA):
        resposta = (
            "Tu quer saber sobre as aulas ou a modalidade "
            "de algum curso específico?"
        )

    elif tem_radical(palavras, RADICAIS_COMPRA):
        resposta = (
            "Vou encaminhar teu interesse para o "
            "atendimento administrativo."
        )

    elif eh_saudacao(palavras):
        return "Oi! Tudo bem? Como posso te ajudar?"

    else:
        return (
            "Não consegui identificar tua dúvida. "
            "Posso te ajudar com cursos, preços, aulas "
            "ou encaminhar teu atendimento."
        )

    # Se o cliente também cumprimentou, cumprimenta de volta.
    if eh_saudacao(palavras):
        resposta = "Oi! " + resposta
    return resposta


def iniciar_conversa():
    print("\nOlá! Sou o assistente virtual da PreparaPRO.")
    print("Escreve 'sair' para encerrar a conversa.")

    while True:
        mensagem = input("\nTu: ").strip()

        if mensagem.lower() == "sair":
            print("PreparaPRO: Obrigado pelo contato! Até mais.")
            break

        resposta = responder_mensagem(mensagem)
        print("PreparaPRO:", resposta)


if __name__ == "__main__":
    iniciar_chatbot()
