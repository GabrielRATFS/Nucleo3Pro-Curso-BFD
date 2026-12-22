# [INIT-005] Integração do Painel com o Backend do Chatbot

| Metadado | Detalhe |
| :--- | :--- |
| **ID da Iniciativa** | INIT-005 |
| **Branch Git** | `feature/INIT-005-integracao-painel-chatbot` |
| **Status** | 🔍 Em Revisão |
| **Responsável / Autor** | Equipe Núcleo3Pro |
| **Data de Criação** | 2026-12-22 |
| **Última Atualização** | 2026-12-22 |
| **Target Release / Marco** | MVP v1.0 |

---

## 1. 🎯 Visão Geral & Problema

### 1.1 Contexto
A Caixa de Entrada (INIT-002) e o chatbot (`prototipo-chatbot/`) estão prontos, mas não conversam entre si:
- O painel usa dados de exemplo fixos no código.
- O backend só responde uma mensagem por vez (`POST /mensagem`) e não guarda nada.
- O transbordo para humano é calculado pelo bot, mas ninguém o registra.

### 1.2 Proposta de Valor
Um backend que **guarda as conversas e o estado do disjuntor**, oferece as rotas que o painel precisa e um **simulador de mensagens** que faz o papel do WhatsApp enquanto a integração real (INIT-001) não está ligada. Com isso, o fluxo completo pode ser testado de ponta a ponta:

> lead escreve → bot responde ou transborda → conversa aparece em "Aguardando" → atendente assume, responde e devolve ao bot.

---

## 2. 📊 Objetivos & Métricas de Sucesso

- [x] **Métrica 1:** O painel não usa mais nenhum dado fixo no código; tudo vem da API.
- [x] **Métrica 2:** Zero respostas do bot enquanto a conversa estiver em `WAITING_HUMAN` ou `IN_ATTENDANCE`.
- [x] **Métrica 3:** Dois atendentes clicando em "Assumir" na mesma conversa: só um consegue (o outro recebe aviso).
- [x] **Métrica 4:** Uma mensagem nova do lead aparece no painel em até 5 segundos.

---

## 3. 👥 Personas & Casos de Uso

| Persona | Cenário | Ação no Sistema |
| :--- | :--- | :--- |
| **Aluno / Lead** | Escreve "quero falar com uma pessoa" | O bot responde, a conversa vai para `WAITING_HUMAN` e fica marcada como não lida |
| **Atendente** | Vê a conversa nova na aba "Aguardando" | Assume, responde pelo painel e depois devolve ao bot |
| **Dev / Time** | Quer testar sem WhatsApp | Usa o simulador (`POST /simulador/mensagem`) ou a página `/docs` da API |

---

## 4. 🧭 Escopo

### ✅ Dentro do Escopo (In-Scope)
- [x] Banco SQLite com conversas, mensagens e estado do disjuntor ([ADR-003](../../arquitetura/adrs/ADR-003-banco-conversas-sqlite.md)).
- [x] Rotas da Caixa de Entrada: listar, abrir, marcar como lida, trocar estado, enviar mensagem do atendente.
- [x] Troca de estado atômica (só transições válidas; conflito devolve `409`).
- [x] Entrada de mensagens do lead pelo simulador, passando pelo bot e aplicando o transbordo.
- [x] Dados de exemplo opcionais (`python seed.py`).
- [x] Painel consumindo a API, com atualização automática (polling), estados de carregamento e erro.

### ❌ Fora do Escopo (Out-of-Scope)
- **Webhook e envio real pelo WhatsApp Cloud API** (próxima etapa, ligada à INIT-001). As mensagens do atendente ficam com status `sent`.
- Login de atendentes e identificação de quem assumiu (todos aparecem como "Atendente").
- WebSocket/tempo real "push" (o MVP usa polling).
- Upload de mídia pelo painel.

---

## 5. 🏗️ Arquitetura de Alto Nível & Fluxos

```mermaid
flowchart LR
    Sim["Simulador<br/>(hoje)"] -->|POST /simulador/mensagem| API
    WA["WhatsApp Cloud API<br/>(próxima etapa)"] -.->|webhook| API
    API["FastAPI<br/>prototipo-chatbot/app.py"] -->|analisar_mensagem| Bot["chatbot.py"]
    API -->|lê / grava| DB[("SQLite<br/>conversas.db")]
    Painel["Painel React<br/>Caixa de Entrada"] -->|GET /conversas a cada 4s<br/>PATCH estado · POST mensagens| API
```

### Máquina de estados aplicada no backend

| De | Para | Quem dispara |
| :--- | :--- | :--- |
| `BOT` | `WAITING_HUMAN` | Bot, quando `transbordo = true` |
| `BOT` | `IN_ATTENDANCE` | Atendente ("Assumir" ou enviar mensagem com o bot ativo) |
| `WAITING_HUMAN` | `IN_ATTENDANCE` | Atendente ("Assumir") |
| `IN_ATTENDANCE` | `BOT` | Atendente ("Encerrar Atendimento") |

Qualquer outra troca devolve `409 Conflict` com a mensagem do motivo.

### Principais Dependências & Integrações
- **Serviços Internos:** chatbot (`chatbot.py`), SQLite (biblioteca padrão do Python, sem pacote novo).
- **Configuração:** `DB_PATH` (arquivo do banco), `CORS_ORIGINS`, `SIMULADOR_ATIVO` no backend; `VITE_API_URL` no painel.

---

## 6. 📋 Quebra de Tarefas (Task Breakdown)

| Task ID | Título da Task | Responsável | Status | Link da Spec |
| :--- | :--- | :--- | :--- | :--- |
| `TASK-001` | Persistência das conversas e rotas da Caixa de Entrada | Dev / AI | ✅ Concluída | [TASK-001.md](./tasks/TASK-001-persistencia-e-rotas-conversas.md) |
| `TASK-002` | Entrada de mensagens do lead (simulador), bot e transbordo | Dev / AI | ✅ Concluída | [TASK-002.md](./tasks/TASK-002-simulador-bot-transbordo.md) |
| `TASK-003` | Painel consumindo a API em vez dos dados de exemplo | Dev / AI | ✅ Concluída | [TASK-003.md](./tasks/TASK-003-painel-consumindo-api.md) |

---

## 7. 🔒 Segurança, Privacidade & LGPD

- [x] **Dados Sensíveis:** telefone e texto das mensagens ficam no arquivo SQLite. O arquivo `*.db` está no `.gitignore` e nunca vai para o repositório.
- [x] **Políticas de Acesso:** ainda sem login (fora do escopo). Em produção, a API não deve ficar exposta sem autenticação.
- [x] **Simulador:** pode ser desligado com `SIMULADOR_ATIVO=0`; deve ficar desligado em produção.
- [x] **CORS:** apenas os endereços do painel em `CORS_ORIGINS`.

---

## 8. 📝 Histórico de Decisões & Mudanças

| Data | Autor | Mudança / Decisão | Motivo |
| :--- | :--- | :--- | :--- |
| 2026-12-22 | Equipe Núcleo3Pro | Criação da spec | Ligar a Caixa de Entrada ao chatbot |
| 2026-12-22 | Equipe Núcleo3Pro | SQLite no MVP ([ADR-003](../../arquitetura/adrs/ADR-003-banco-conversas-sqlite.md)) | Zero infraestrutura extra para o time testar |
| 2026-12-22 | Equipe Núcleo3Pro | WhatsApp real fica para a próxima etapa | Depende das credenciais da Meta (INIT-001) |
