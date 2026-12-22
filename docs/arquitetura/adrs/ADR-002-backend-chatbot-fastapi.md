# [ADR-002] Backend do Chatbot em Python com FastAPI

| Metadado | Detalhe |
| :--- | :--- |
| **Status** | 📝 Proposto |
| **Data** | 2026-12-22 |
| **Autores** | Time de Engenharia Núcleo3Pro |
| **Iniciativa Relacionada** | [INIT-002 - Caixa de Entrada & Transbordo](../../iniciativas/INIT-002-caixa-de-entrada-transbordo/spec.md) |

---

## 1. 🔍 Contexto & Problema
O painel (React) mostra as conversas e o "disjuntor" bot/humano, mas ainda usa dados de exemplo.
O protótipo do chatbot (`prototipo-chatbot/`) já existe em Python e foi exposto como API com FastAPI.
Precisamos registrar como o chatbot conversa com o restante do sistema, para que o painel, o webhook
do WhatsApp Cloud API e o bot sigam o mesmo contrato.

---

## 2. 💡 Decisão Proposta
- **Linguagem e framework:** Python 3.12 + FastAPI, servido com Uvicorn.
- **Contrato do bot:** `POST /mensagem` recebe `{ "mensagem": "..." }` e devolve
  `{ "resposta": "...", "intencao": "...", "transbordo": true|false }`.
- **Transbordo:** quando `transbordo` é `true`, a conversa vai para `WAITING_HUMAN`
  (fila "Aguardando Humano" da INIT-002) e nenhuma resposta automática é enviada
  enquanto a conversa estiver em `WAITING_HUMAN` ou `IN_ATTENDANCE`.
- **CORS:** origens permitidas configuradas pela variável `CORS_ORIGINS`
  (padrão: Vite local em `http://localhost:5173`).
- **Testes:** `pytest` e `TestClient` do FastAPI, rodando no GitHub Actions a cada PR.

---

## 3. ⚖️ Consequências

### Pontos Positivos (Ganhos)
- Reaproveita o protótipo que a equipe já escreveu e testou.
- FastAPI gera documentação interativa em `/docs`, o que facilita o trabalho do front end.
- Validação de entrada e de saída declarada com Pydantic.
- Python facilita trocar as palavras-chave por um modelo de linguagem (LLM) no futuro sem mudar o contrato.

### Pontos Negativos / Trade-offs (Custos & Riscos)
- Duas linguagens no repositório (JavaScript no painel, Python no bot), com dois jeitos de instalar e testar.
- Ainda falta persistência (banco de dados) das conversas e do estado do disjuntor. Isso será outra decisão (ADR-003).

---

## 4. 🔄 Alternativas Consideradas & Motivo do Descarte

| Alternativa | Prós | Contras | Por que foi descartada? |
| :--- | :--- | :--- | :--- |
| **Node.js (Express/Fastify)** | Mesma linguagem do painel | Reescrever o protótipo existente | O bot já existe e funciona em Python |
| **Flask** | Simples e conhecido | Sem validação nem documentação automáticas | FastAPI entrega isso pronto |
| **Plataforma de bot pronta (no-code)** | Rápido para começar | Pouco controle sobre o transbordo e custo recorrente | O "disjuntor" exige controle fino do estado |

---

## 5. 📌 Diretrizes de Aplicação Prática
1. O código do bot fica em `prototipo-chatbot/`. Respostas no dicionário `RESPOSTAS` e palavras-chave em `RADICAIS` e `EXATAS`.
2. Mudanças no formato de `POST /mensagem` exigem atualizar esta ADR, os testes em `test_app.py` e quem consome a API.
3. Todo assunto novo do bot precisa de frases de exemplo em `test_chatbot.py`.
4. Segredos (tokens da Meta, verify token do webhook) vão em variáveis de ambiente, nunca no código.
