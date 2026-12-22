# [TASK-001] Persistência das Conversas e Rotas da Caixa de Entrada

| Metadado | Detalhe |
| :--- | :--- |
| **Iniciativa Relacionada** | [INIT-005 - Integração do Painel com o Backend](../spec.md) |
| **Branch da Iniciativa** | `feature/INIT-005-integracao-painel-chatbot` |
| **Padrão de Commit** | `feat(INIT-005): TASK-001 - descrição` |
| **Status** | ✅ Concluída |
| **Prioridade** | Crítica |
| **Responsável** | Dev / AI |
| **Data de Criação** | 2026-12-22 |

---

## 1. 📖 Contexto & Motivação
O backend não guarda nada. Esta task cria o armazenamento das conversas (SQLite, ver [ADR-003](../../../arquitetura/adrs/ADR-003-banco-conversas-sqlite.md)) e as rotas que o painel precisa para listar, abrir, marcar como lida, trocar o estado do disjuntor e enviar mensagens do atendente.

---

## 2. 🗂️ Escopo Técnico & Arquivos Afetados

### Arquivos a Criar
- `prototipo-chatbot/conversas.py` — acesso ao banco e regras do disjuntor.
- `prototipo-chatbot/test_conversas.py` — testes das rotas novas.

### Arquivos a Modificar
- `prototipo-chatbot/app.py` — novas rotas e modelos de resposta; CORS com `PATCH`.
- `prototipo-chatbot/.gitignore` — ignorar `*.db`.
- `prototipo-chatbot/README.md` — documentar as rotas.

### Dependências & Bibliotecas
- `sqlite3` da biblioteca padrão do Python. **Nenhum pacote novo.**

---

## 3. 🧩 Contratos de Dados & Interfaces

As respostas usam **camelCase**, igual aos contratos da INIT-002 que o painel já usa.

```typescript
type ConversationStatus = 'BOT' | 'WAITING_HUMAN' | 'IN_ATTENDANCE';

interface ConversationSummary {        // GET /conversas
  id: string;
  contactName: string;
  phoneNumber: string;
  avatarUrl: string | null;
  status: ConversationStatus;
  lastMessageText: string;             // "📷 Imagem" / "📄 arquivo.pdf" para mídia sem texto
  lastMessageTimestamp: string;        // ISO 8601 UTC
  unreadCount: number;
}

interface Message {
  id: string;
  sender: 'lead' | 'bot' | 'human_agent';
  senderName: string | null;
  text: string | null;
  mediaType: 'none' | 'image' | 'pdf';
  mediaUrl: string | null;
  mediaFileName: string | null;
  timestamp: string;
  status: 'sent' | 'delivered' | 'read' | null;   // só para bot/atendente
}

interface ConversationDetail extends ConversationSummary {  // GET /conversas/{id}
  messages: Message[];
}
```

| Método e rota | Corpo | Resposta | Erros |
| :--- | :--- | :--- | :--- |
| `GET /conversas` | — | `ConversationSummary[]`, mais recente primeiro | — |
| `GET /conversas/{id}` | — | `ConversationDetail` | `404` |
| `POST /conversas/{id}/lida` | — | `ConversationSummary` com `unreadCount = 0` | `404` |
| `PATCH /conversas/{id}/estado` | `{ "status": "IN_ATTENDANCE" }` | `ConversationSummary` | `404`, `409`, `422` |
| `POST /conversas/{id}/mensagens` | `{ "texto": "..." }` (1 a 4096 caracteres) | `201` + `Message` | `404`, `409`, `422` |

---

## 4. ⚖️ Regras de Negócio & Casos de Borda

### Regras de Negócio
1. Transições válidas do disjuntor: `BOT → IN_ATTENDANCE`, `WAITING_HUMAN → IN_ATTENDANCE`, `IN_ATTENDANCE → BOT`. As demais devolvem `409` com o motivo.
2. A troca é **atômica**: `UPDATE ... WHERE id = ? AND status = ?`. Se dois atendentes assumem ao mesmo tempo, só um muda o estado; o outro recebe `409` ("já está em atendimento").
3. O atendente só envia mensagem com a conversa em `IN_ATTENDANCE` (senão `409`). O painel assume antes de enviar.
4. Mensagem do atendente fica com `status = "sent"` (o envio real pelo WhatsApp é a próxima etapa).
5. O caminho do banco vem de `DB_PATH` (padrão `conversas.db` na pasta do chatbot). As tabelas são criadas sozinhas.

### Casos de Borda
- [x] Conversa inexistente → `404 "Conversa não encontrada."`.
- [x] Texto vazio ou só espaços → `422`.
- [x] Banco novo e vazio → `GET /conversas` devolve `[]`.

---

## 5. ✅ Critérios de Aceite

- [x] **Critério 1:** Dado um banco com conversas, Quando o painel chama `GET /conversas`, Então recebe os resumos ordenados pela última mensagem.
- [x] **Critério 2:** Dado uma conversa em `WAITING_HUMAN`, Quando chega `PATCH estado IN_ATTENDANCE` duas vezes, Então a primeira devolve `200` e a segunda `409`.
- [x] **Critério 3:** Dado uma conversa em `BOT`, Quando o atendente tenta enviar mensagem, Então recebe `409` e nada é gravado.
- [x] **Critério 4:** Os testes antigos (`/` e `/mensagem`) continuam passando; `python -m pytest` sem falhas.

---

## 6. 🛠️ Checklist de Implementação Passo a Passo

- [x] **Passo 1:** Criar `conversas.py` com as tabelas `conversas` e `mensagens` e a conexão por `DB_PATH`.
- [x] **Passo 2:** Implementar listar, obter, marcar como lida, mudar estado (atômico) e enviar mensagem.
- [x] **Passo 3:** Expor as rotas em `app.py` com modelos Pydantic em camelCase.
- [x] **Passo 4:** Escrever `test_conversas.py` usando um banco temporário por teste.
- [x] **Passo 5 (Commit Atômico):** `git commit -m "feat(INIT-005): TASK-001 - persistir conversas e expor rotas da caixa de entrada"`

---

## 7. 🧪 Guia de Teste e Validação

```bash
cd prototipo-chatbot
pip install -r requirements-dev.txt
python -m pytest
uvicorn app:app --reload      # abrir http://localhost:8000/docs
```
