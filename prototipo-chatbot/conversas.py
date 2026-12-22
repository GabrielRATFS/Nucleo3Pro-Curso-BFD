"""Armazenamento das conversas da Caixa de Entrada (INIT-005, ADR-003).

Todo acesso ao banco passa por este módulo: as rotas em app.py não
escrevem SQL. O banco é um arquivo SQLite definido por DB_PATH.
"""

import os
import sqlite3
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path

from chatbot import analisar_mensagem

BOT = "BOT"
WAITING_HUMAN = "WAITING_HUMAN"
IN_ATTENDANCE = "IN_ATTENDANCE"
ESTADOS = (BOT, WAITING_HUMAN, IN_ATTENDANCE)

# Trocas do disjuntor que o atendente pode pedir (de -> para).
# BOT -> WAITING_HUMAN acontece só pelo bot (transbordo), não pela rota.
TRANSICOES_DO_ATENDENTE = {
    (BOT, IN_ATTENDANCE),
    (WAITING_HUMAN, IN_ATTENDANCE),
    (IN_ATTENDANCE, BOT),
}

NOME_ATENDENTE = "Atendente"

ESQUEMA = """
CREATE TABLE IF NOT EXISTS conversas (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    contact_name  TEXT NOT NULL,
    phone_number  TEXT NOT NULL UNIQUE,
    avatar_url    TEXT,
    status        TEXT NOT NULL DEFAULT 'BOT'
                  CHECK (status IN ('BOT', 'WAITING_HUMAN', 'IN_ATTENDANCE')),
    unread_count  INTEGER NOT NULL DEFAULT 0,
    created_at    TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS mensagens (
    id               INTEGER PRIMARY KEY AUTOINCREMENT,
    conversa_id      INTEGER NOT NULL REFERENCES conversas(id) ON DELETE CASCADE,
    sender           TEXT NOT NULL CHECK (sender IN ('lead', 'bot', 'human_agent')),
    sender_name      TEXT,
    text             TEXT,
    media_type       TEXT NOT NULL DEFAULT 'none' CHECK (media_type IN ('none', 'image', 'pdf')),
    media_url        TEXT,
    media_file_name  TEXT,
    timestamp        TEXT NOT NULL,
    status           TEXT
);
CREATE INDEX IF NOT EXISTS idx_mensagens_conversa ON mensagens (conversa_id, id);
"""


class ConversaNaoEncontrada(Exception):
    pass


class ConflitoDeEstado(Exception):
    """Pedido incompatível com o estado atual da conversa (vira HTTP 409)."""


def caminho_banco() -> str:
    # Lido a cada conexão para os testes poderem trocar o arquivo.
    return os.getenv("DB_PATH", str(Path(__file__).with_name("conversas.db")))


def agora() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z")


@contextmanager
def transacao():
    """Abre o banco e executa tudo numa transação só (BEGIN IMMEDIATE).

    IMMEDIATE reserva a escrita logo no início: duas requisições que leem
    e depois gravam a mesma conversa não se atropelam.
    """
    conexao = sqlite3.connect(caminho_banco(), timeout=5, isolation_level=None)
    conexao.row_factory = sqlite3.Row
    conexao.execute("PRAGMA foreign_keys = ON")
    try:
        conexao.executescript(ESQUEMA)
        conexao.execute("BEGIN IMMEDIATE")
        try:
            yield conexao
        except BaseException:
            conexao.execute("ROLLBACK")
            raise
        conexao.execute("COMMIT")
    finally:
        conexao.close()


# ---------- conversão para o formato do painel (camelCase no app.py) ----------

def _texto_da_ultima(linha) -> str:
    if linha is None:
        return ""
    if linha["text"]:
        return linha["text"]
    if linha["media_type"] == "image":
        return "📷 Imagem"
    if linha["media_type"] == "pdf":
        return f"📄 {linha['media_file_name'] or 'Documento'}"
    return ""


def _mensagem(linha) -> dict:
    return {
        "id": str(linha["id"]),
        "sender": linha["sender"],
        "sender_name": linha["sender_name"],
        "text": linha["text"],
        "media_type": linha["media_type"],
        "media_url": linha["media_url"],
        "media_file_name": linha["media_file_name"],
        "timestamp": linha["timestamp"],
        "status": linha["status"],
    }


def _resumo(conexao, conversa) -> dict:
    ultima = conexao.execute(
        "SELECT * FROM mensagens WHERE conversa_id = ? ORDER BY id DESC LIMIT 1",
        (conversa["id"],),
    ).fetchone()
    return {
        "id": str(conversa["id"]),
        "contact_name": conversa["contact_name"],
        "phone_number": conversa["phone_number"],
        "avatar_url": conversa["avatar_url"],
        "status": conversa["status"],
        "last_message_text": _texto_da_ultima(ultima),
        "last_message_timestamp": ultima["timestamp"] if ultima else conversa["created_at"],
        "unread_count": conversa["unread_count"],
    }


def _buscar(conexao, conversa_id):
    try:
        chave = int(conversa_id)
    except (TypeError, ValueError):
        raise ConversaNaoEncontrada() from None
    conversa = conexao.execute("SELECT * FROM conversas WHERE id = ?", (chave,)).fetchone()
    if conversa is None:
        raise ConversaNaoEncontrada()
    return conversa


def _gravar_mensagem(conexao, conversa_id, sender, text=None, *, sender_name=None,
                     media_type="none", media_url=None, media_file_name=None,
                     status=None, timestamp=None) -> dict:
    cursor = conexao.execute(
        """INSERT INTO mensagens (conversa_id, sender, sender_name, text, media_type,
                                  media_url, media_file_name, timestamp, status)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        (conversa_id, sender, sender_name, text, media_type, media_url,
         media_file_name, timestamp or agora(), status),
    )
    linha = conexao.execute("SELECT * FROM mensagens WHERE id = ?", (cursor.lastrowid,)).fetchone()
    return _mensagem(linha)


# ---------- operações usadas pelas rotas ----------

def listar_conversas() -> list[dict]:
    with transacao() as conexao:
        conversas = conexao.execute("SELECT * FROM conversas").fetchall()
        resumos = [_resumo(conexao, c) for c in conversas]
    return sorted(resumos, key=lambda r: r["last_message_timestamp"], reverse=True)


def obter_conversa(conversa_id) -> dict:
    with transacao() as conexao:
        conversa = _buscar(conexao, conversa_id)
        mensagens = conexao.execute(
            "SELECT * FROM mensagens WHERE conversa_id = ? ORDER BY id", (conversa["id"],)
        ).fetchall()
        return {**_resumo(conexao, conversa), "messages": [_mensagem(m) for m in mensagens]}


def marcar_como_lida(conversa_id) -> dict:
    with transacao() as conexao:
        conversa = _buscar(conexao, conversa_id)
        conexao.execute("UPDATE conversas SET unread_count = 0 WHERE id = ?", (conversa["id"],))
        return _resumo(conexao, _buscar(conexao, conversa_id))


def mudar_estado(conversa_id, novo_status: str) -> dict:
    with transacao() as conexao:
        conversa = _buscar(conexao, conversa_id)
        atual = conversa["status"]
        if (atual, novo_status) not in TRANSICOES_DO_ATENDENTE:
            if atual == novo_status == IN_ATTENDANCE:
                raise ConflitoDeEstado("Esta conversa já está em atendimento.")
            if atual == novo_status:
                raise ConflitoDeEstado("A conversa já está neste estado.")
            raise ConflitoDeEstado(f"Não é possível passar de {atual} para {novo_status}.")
        # Condicional ao estado lido: se outra requisição mudou antes, não altera nada.
        alterou = conexao.execute(
            "UPDATE conversas SET status = ? WHERE id = ? AND status = ?",
            (novo_status, conversa["id"], atual),
        ).rowcount
        if not alterou:
            raise ConflitoDeEstado("O estado da conversa mudou. Atualize e tente de novo.")
        return _resumo(conexao, _buscar(conexao, conversa_id))


def enviar_mensagem_atendente(conversa_id, texto: str) -> dict:
    with transacao() as conexao:
        conversa = _buscar(conexao, conversa_id)
        if conversa["status"] != IN_ATTENDANCE:
            raise ConflitoDeEstado("Assuma o atendimento antes de enviar mensagens.")
        # "sent": o envio real pelo WhatsApp é a próxima etapa (fora da INIT-005).
        return _gravar_mensagem(conexao, conversa["id"], "human_agent", texto,
                                sender_name=NOME_ATENDENTE, status="sent")


NOME_BOT = "Bot IA"


def receber_mensagem_lead(telefone: str, nome: str | None, texto: str) -> dict:
    """Porta de entrada das mensagens do lead.

    Hoje é chamada pelo simulador; o webhook do WhatsApp vai chamar esta
    mesma função, sem mudar a regra:
    - conversa com o bot: o bot responde e, se pedir transbordo, a conversa
      vai para a fila de espera humana;
    - conversa aguardando ou em atendimento: o bot fica em silêncio e a
      mensagem conta como não lida.
    """
    with transacao() as conexao:
        conversa = conexao.execute(
            "SELECT * FROM conversas WHERE phone_number = ?", (telefone,)
        ).fetchone()
        if conversa is None:
            cursor = conexao.execute(
                "INSERT INTO conversas (contact_name, phone_number, status, created_at)"
                " VALUES (?, ?, 'BOT', ?)",
                (nome or telefone, telefone, agora()),
            )
            conversa = conexao.execute(
                "SELECT * FROM conversas WHERE id = ?", (cursor.lastrowid,)
            ).fetchone()

        conversa_id = conversa["id"]
        _gravar_mensagem(conexao, conversa_id, "lead", texto)

        if conversa["status"] != BOT:
            conexao.execute(
                "UPDATE conversas SET unread_count = unread_count + 1 WHERE id = ?", (conversa_id,)
            )
            return {"conversa_id": str(conversa_id), "status": conversa["status"],
                    "resposta": None, "intencao": None, "transbordo": False}

        analise = analisar_mensagem(texto)
        _gravar_mensagem(conexao, conversa_id, "bot", analise["resposta"],
                         sender_name=NOME_BOT, status="delivered")
        novo_status = BOT
        if analise["transbordo"]:
            novo_status = WAITING_HUMAN
            conexao.execute(
                "UPDATE conversas SET status = ?, unread_count = unread_count + 1 WHERE id = ?",
                (WAITING_HUMAN, conversa_id),
            )
        return {"conversa_id": str(conversa_id), "status": novo_status,
                "resposta": analise["resposta"], "intencao": analise["intencao"],
                "transbordo": analise["transbordo"]}
