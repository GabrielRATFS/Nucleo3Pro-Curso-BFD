# [TASK-002] Entrada de Mensagens do Lead (Simulador), Bot e Transbordo

| Metadado | Detalhe |
| :--- | :--- |
| **Iniciativa Relacionada** | [INIT-005 - Integração do Painel com o Backend](../spec.md) |
| **Branch da Iniciativa** | `feature/INIT-005-integracao-painel-chatbot` |
| **Padrão de Commit** | `feat(INIT-005): TASK-002 - descrição` |
| **Status** | ✅ Concluída |
| **Prioridade** | Alta |
| **Responsável** | Dev / AI |
| **Data de Criação** | 2026-12-22 |

---

## 1. 📖 Contexto & Motivação
Falta a porta de entrada das mensagens do lead. Enquanto o webhook do WhatsApp não existe, um **simulador** recebe a mensagem, grava, chama o bot (`analisar_mensagem`) quando a conversa está com o bot e aplica o transbordo. A mesma função (`receber_mensagem_lead`) será chamada pelo webhook real depois, sem mudar a regra.

Também entra um script de **dados de exemplo** para o painel não abrir vazio nas demonstrações.

---

## 2. 🗂️ Escopo Técnico & Arquivos Afetados

### Arquivos a Criar
- `prototipo-chatbot/seed.py` — apaga e recria as conversas de exemplo (as mesmas que o painel usava no código).

### Arquivos a Modificar
- `prototipo-chatbot/conversas.py` — `receber_mensagem_lead(telefone, nome, texto)`.
- `prototipo-chatbot/app.py` — rota `POST /simulador/mensagem`, ligada só se `SIMULADOR_ATIVO` não for `0`.
- `prototipo-chatbot/test_conversas.py` — testes do fluxo bot → transbordo → humano → bot.
- `prototipo-chatbot/README.md` — como simular uma conversa.

---

## 3. 🧩 Contratos de Dados & Interfaces

```typescript
// POST /simulador/mensagem
interface SimuladorEntrada {
  telefone: string;      // 8 a 20 caracteres; identifica a conversa
  nome?: string;         // usado só ao criar a conversa (padrão: o telefone)
  mensagem: string;      // 1 a 1000 caracteres
}

interface SimuladorSaida {
  conversaId: string;
  status: 'BOT' | 'WAITING_HUMAN' | 'IN_ATTENDANCE';  // estado depois da mensagem
  resposta: string | null;   // resposta do bot, ou null se o bot ficou em silêncio
  intencao: string | null;
  transbordo: boolean;
}
```

---

## 4. ⚖️ Regras de Negócio & Casos de Borda

### Regras de Negócio
1. Uma conversa por telefone: se já existe, a mensagem entra nela; senão, cria em `BOT`.
2. Conversa em `BOT`: grava a mensagem do lead, grava a resposta do bot (`senderName = "Bot IA"`, `status = "delivered"`). Se `transbordo = true`, muda para `WAITING_HUMAN` e conta a mensagem como não lida.
3. Conversa em `WAITING_HUMAN` ou `IN_ATTENDANCE`: grava a mensagem, soma 1 em `unreadCount` e **o bot não responde**.
4. Tudo numa transação só (`BEGIN IMMEDIATE`), para duas mensagens seguidas não furarem a regra.
5. `SIMULADOR_ATIVO=0` remove a rota (para produção).

### Casos de Borda
- [x] Mensagem vazia → `422`.
- [x] Lead pede humano de novo já estando em `WAITING_HUMAN` → bot continua em silêncio.

---

## 5. ✅ Critérios de Aceite

- [x] **Critério 1:** Dado um telefone novo, Quando chega "Oi, qual o preço?", Então nasce uma conversa em `BOT` com a mensagem do lead e a resposta do bot.
- [x] **Critério 2:** Dado uma conversa em `BOT`, Quando chega "Quero falar com uma pessoa", Então ela vai para `WAITING_HUMAN` com `unreadCount = 1`.
- [x] **Critério 3:** Dado uma conversa em `IN_ATTENDANCE`, Quando o lead escreve, Então não há resposta do bot e `unreadCount` aumenta.
- [x] **Critério 4:** Dado que o atendente devolveu ao bot, Quando o lead escreve de novo, Então o bot volta a responder.
- [x] **Critério 5:** `python seed.py` deixa 5 conversas de exemplo, nas 3 filas.

---

## 6. 🛠️ Checklist de Implementação Passo a Passo

- [x] **Passo 1:** Implementar `receber_mensagem_lead` com as regras acima.
- [x] **Passo 2:** Criar a rota do simulador e a chave `SIMULADOR_ATIVO`.
- [x] **Passo 3:** Criar `seed.py` com as conversas de exemplo.
- [x] **Passo 4:** Testes do fluxo completo.
- [x] **Passo 5 (Commit Atômico):** `git commit -m "feat(INIT-005): TASK-002 - receber mensagens do lead pelo simulador com bot e transbordo"`

---

## 7. 🧪 Guia de Teste e Validação

```bash
cd prototipo-chatbot
python seed.py                 # opcional: conversas de exemplo
uvicorn app:app --reload
```
Em `http://localhost:8000/docs`, abrir `POST /simulador/mensagem` e enviar `{"telefone": "+5551999990000", "nome": "Teste", "mensagem": "quero falar com uma pessoa"}`. Depois, `GET /conversas` deve mostrar a conversa em `WAITING_HUMAN`.
