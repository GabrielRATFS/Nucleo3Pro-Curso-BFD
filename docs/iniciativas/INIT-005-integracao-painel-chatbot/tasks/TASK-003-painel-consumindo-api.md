# [TASK-003] Painel Consumindo a API em vez dos Dados de Exemplo

| Metadado | Detalhe |
| :--- | :--- |
| **Iniciativa Relacionada** | [INIT-005 - Integração do Painel com o Backend](../spec.md) |
| **Branch da Iniciativa** | `feature/INIT-005-integracao-painel-chatbot` |
| **Padrão de Commit** | `feat(INIT-005): TASK-003 - descrição` |
| **Status** | ✅ Concluída |
| **Prioridade** | Crítica |
| **Responsável** | Dev / AI |
| **Data de Criação** | 2026-12-22 |

---

## 1. 📖 Contexto & Motivação
A Caixa de Entrada lê `mockConversations.js` e simula a latência com `setTimeout` (os dois `TODO` em `InboxPage.jsx`). Esta task troca isso pelas rotas da TASK-001, mantendo todo o comportamento visual da INIT-002.

---

## 2. 🗂️ Escopo Técnico & Arquivos Afetados

### Arquivos a Criar
- `src/lib/api.js` — chamadas à API (`fetch`), com o endereço em `VITE_API_URL`.
- `.env.example` — exemplo de `VITE_API_URL`.

### Arquivos a Modificar
- `src/components/chat/InboxPage.jsx` — carregar, atualizar e agir pela API.

### Arquivos a Remover
- `src/components/chat/mockConversations.js` — os exemplos passam para `prototipo-chatbot/seed.py`.

### Dependências & Bibliotecas
- Nenhuma nova (`fetch` nativo).

---

## 3. 🧩 Contratos de Dados & Interfaces
Os mesmos da [TASK-001](./TASK-001-persistencia-e-rotas-conversas.md). Funções de `src/lib/api.js`:

```typescript
listarConversas(): Promise<ConversationSummary[]>
obterConversa(id: string): Promise<ConversationDetail>
marcarComoLida(id: string): Promise<ConversationSummary>
mudarEstado(id: string, status: ConversationStatus): Promise<ConversationSummary>
enviarMensagem(id: string, texto: string): Promise<Message>
// Erros lançam ApiError { status: number, message: string } (message = "detail" da API, em português)
```

---

## 4. ⚖️ Regras de Negócio & Casos de Borda

### Regras de Negócio
1. A lista atualiza sozinha a cada 4 segundos; a conversa aberta também.
2. Abrir uma conversa (ou receber mensagem nova nela aberta) marca como lida na API.
3. "Assumir", "Encerrar" e "Assumir e enviar" chamam `PATCH /conversas/{id}/estado`. Em `409`, mostra o motivo, recarrega e não troca de aba.
4. Ao enviar, a mensagem aparece na hora (otimista) e é trocada pela versão do servidor. Se falhar, sai da tela e o texto volta ao campo.
5. Respostas que chegam atrasadas de outra conversa (o atendente já trocou) são descartadas.

### Casos de Borda & Estados de UI
- [x] **Carregando:** "Carregando conversas…" no primeiro acesso.
- [x] **Sem servidor:** faixa "Sem conexão com o servidor" e nova tentativa automática, sem quebrar a tela.
- [x] **Banco vazio:** estado vazio das abas (já existente).
- [x] **Responsividade:** comportamento do celular da INIT-002 mantido.

---

## 5. ✅ Critérios de Aceite

- [x] **Critério 1:** Com a API ligada e `seed.py` rodado, as 3 abas mostram as conversas do banco.
- [x] **Critério 2:** Uma mensagem enviada pelo simulador aparece no painel em até 5 segundos.
- [x] **Critério 3:** Assumir, responder e devolver ao bot ficam gravados (recarregar a página mantém o estado).
- [x] **Critério 4:** Com a API desligada, aparece o aviso de conexão e o painel volta sozinho quando ela liga.
- [x] **Critério 5:** `npm run lint` sem avisos novos e `npm run build` passando; console sem erros.

---

## 6. 🛠️ Checklist de Implementação Passo a Passo

- [x] **Passo 1:** Criar `src/lib/api.js` e `.env.example`.
- [x] **Passo 2:** Trocar o estado local da `InboxPage` por dados da API com polling.
- [x] **Passo 3:** Ligar disjuntor e envio às rotas, com tratamento de `409` e de falha de rede.
- [x] **Passo 4:** Remover `mockConversations.js`.
- [x] **Passo 5:** Testar no navegador com o simulador.
- [x] **Passo 6 (Commit Atômico):** `git commit -m "feat(INIT-005): TASK-003 - ligar caixa de entrada a API do backend"`

---

## 7. 🧪 Guia de Teste e Validação

1. Terminal 1: `cd prototipo-chatbot && python seed.py && uvicorn app:app --reload`.
2. Terminal 2: `npm run dev` e abrir `http://localhost:5173`.
3. Em `http://localhost:8000/docs`, mandar pelo simulador "quero falar com uma pessoa" e ver a conversa surgir em "Aguardando".
4. Assumir, responder, recarregar a página (estado mantido) e devolver ao bot.
5. Parar o `uvicorn` e conferir o aviso de conexão; ligar de novo e ver o painel voltar.
