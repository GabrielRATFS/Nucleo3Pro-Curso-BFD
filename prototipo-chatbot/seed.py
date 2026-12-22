"""Recria as conversas de exemplo da Caixa de Entrada (INIT-005, TASK-002).

Uso:  python seed.py
Apaga TODAS as conversas do banco (DB_PATH ou conversas.db) e grava 5
exemplos espalhados nas 3 filas. Serve para demonstração e testes manuais;
não rode em produção.
"""

from datetime import datetime, timedelta, timezone
from urllib.parse import quote

import conversas

IMAGEM_EXEMPLO = "data:image/svg+xml;utf8," + quote(
    '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400">'
    '<rect width="100%" height="100%" fill="#e2e8f0"/>'
    '<rect x="60" y="80" width="480" height="240" rx="16" fill="#fff" stroke="#cbd5e1"/>'
    '<text x="300" y="190" font-family="sans-serif" font-size="28" text-anchor="middle" fill="#334155">Boleto</text>'
    '<text x="300" y="235" font-family="sans-serif" font-size="20" text-anchor="middle" fill="#dc2626">'
    "Código de barras inválido</text></svg>"
)


def minutos_atras(minutos: int) -> str:
    momento = datetime.now(timezone.utc) - timedelta(minutes=minutos)
    return momento.isoformat(timespec="seconds").replace("+00:00", "Z")


LEAD, BOT, HUMANO = "lead", "bot", "human_agent"

EXEMPLOS = [
    {
        "nome": "Mariana Souza", "telefone": "+55 51 99812-3344",
        "status": conversas.WAITING_HUMAN, "nao_lidas": 3,
        "mensagens": [
            (LEAD, 42, {"text": "Oi, tudo bem? Quero me inscrever no curso preparatório."}),
            (BOT, 41, {"text": "Oi! Vou encaminhar teu interesse para o atendimento administrativo."}),
            (LEAD, 12, {"text": "Tentei pagar o boleto mas o código não funciona."}),
            (LEAD, 11, {"text": "Olha o erro que aparece", "media_type": "image",
                        "media_url": IMAGEM_EXEMPLO, "media_file_name": "print-boleto.png"}),
            (LEAD, 10, {"text": "Quero falar com uma pessoa, por favor."}),
        ],
    },
    {
        "nome": "Carlos Henrique", "telefone": "+55 51 98450-1122",
        "status": conversas.WAITING_HUMAN, "nao_lidas": 1,
        "mensagens": [
            (LEAD, 95, {"text": "Vocês aceitam pagamento parcelado no cartão?"}),
            (BOT, 94, {"text": "Vou solicitar o atendimento da profa. Lena para te ajudar com o pagamento."}),
            (LEAD, 90, {"text": "Atendimento humano"}),
        ],
    },
    {
        "nome": "Juliana Prates", "telefone": "+55 54 99177-8890",
        "status": conversas.BOT, "nao_lidas": 0,
        "mensagens": [
            (LEAD, 5, {"text": "Boa tarde! As aulas são online?"}),
            (BOT, 5, {"text": "Oi! Tu quer saber sobre as aulas ou a modalidade de algum curso específico?"}),
        ],
    },
    {
        "nome": "Roberto Lima", "telefone": "+55 51 99300-4455",
        "status": conversas.BOT, "nao_lidas": 0,
        "mensagens": [
            (LEAD, 60 * 26, {"text": "Quanto custa o curso de enfermagem?"}),
            (BOT, 60 * 26, {"text": "Posso te ajudar com os preços! Qual curso tu gostaria de consultar?"}),
        ],
    },
    {
        "nome": "Patrícia Gomes", "telefone": "+55 53 98111-2233",
        "status": conversas.IN_ATTENDANCE, "nao_lidas": 0,
        "mensagens": [
            (LEAD, 30, {"text": "Preciso do edital do concurso, vocês têm?"}),
            (HUMANO, 25, {"text": "Oi Patrícia! Segue o edital em PDF."}),
            (HUMANO, 25, {"media_type": "pdf", "media_url": "#", "media_file_name": "edital-concurso-2027.pdf"}),
            (LEAD, 20, {"text": "Obrigada! Vou ler e te retorno."}),
        ],
    },
]

NOMES = {BOT: conversas.NOME_BOT, HUMANO: conversas.NOME_ATENDENTE}
STATUS_ENTREGA = {BOT: "delivered", HUMANO: "read"}


def recriar_exemplos() -> int:
    with conversas.transacao() as conexao:
        conexao.execute("DELETE FROM mensagens")
        conexao.execute("DELETE FROM conversas")
        for exemplo in EXEMPLOS:
            primeira = minutos_atras(max(m[1] for m in exemplo["mensagens"]))
            cursor = conexao.execute(
                "INSERT INTO conversas (contact_name, phone_number, status, unread_count, created_at)"
                " VALUES (?, ?, ?, ?, ?)",
                (exemplo["nome"], exemplo["telefone"], exemplo["status"], exemplo["nao_lidas"], primeira),
            )
            for remetente, minutos, campos in exemplo["mensagens"]:
                conversas._gravar_mensagem(
                    conexao, cursor.lastrowid, remetente,
                    sender_name=NOMES.get(remetente), status=STATUS_ENTREGA.get(remetente),
                    timestamp=minutos_atras(minutos), **campos,
                )
    return len(EXEMPLOS)


if __name__ == "__main__":
    total = recriar_exemplos()
    print(f"{total} conversas de exemplo gravadas em {conversas.caminho_banco()}")
