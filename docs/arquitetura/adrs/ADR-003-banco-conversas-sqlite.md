# [ADR-003] Banco das Conversas: SQLite no MVP

| Metadado | Detalhe |
| :--- | :--- |
| **Status** | 📝 Proposto |
| **Data** | 2026-12-22 |
| **Autores** | Equipe Núcleo3Pro |
| **Iniciativa Relacionada** | [INIT-005](../../iniciativas/INIT-005-integracao-painel-chatbot/spec.md) |

---

## 1. 🔍 Contexto & Problema
A Caixa de Entrada precisa de conversas, mensagens e do estado do disjuntor guardados no backend. O time é pequeno, cada pessoa roda o projeto na própria máquina e ainda não há servidor de produção definido. O banco precisa funcionar sem instalar nada e permitir a troca de estado atômica pedida na INIT-002 (§7).

---

## 2. 💡 Decisão Proposta
Usar **SQLite** (módulo `sqlite3` da biblioteca padrão do Python) no MVP, com todo o acesso concentrado em `prototipo-chatbot/conversas.py`. O arquivo do banco vem de `DB_PATH` e nunca vai para o Git.

---

## 3. ⚖️ Consequências

### Pontos Positivos (Ganhos)
- Zero instalação: `pip install` e pronto, igual para todo o time e para a CI.
- Transações reais: a troca de estado usa `UPDATE ... WHERE status = ?`, então dois atendentes não assumem a mesma conversa.
- Acesso isolado num módulo só: trocar de banco depois não mexe nas rotas nem no painel.

### Pontos Negativos / Trade-offs (Custos & Riscos)
- Um arquivo local: não serve para vários servidores ao mesmo tempo.
- Hospedagens com disco temporário (algumas plataformas gratuitas) apagam o arquivo a cada deploy.
- SQL escrito à mão (sem ORM) — simples hoje, mais trabalhoso se o modelo crescer muito.

---

## 4. 🔄 Alternativas Consideradas & Motivo do Descarte

| Alternativa | Prós | Contras | Por que foi descartada? |
| :--- | :--- | :--- | :--- |
| **PostgreSQL** | Robusto, pronto para produção | Exige servidor ou Docker em cada máquina | Custo de setup alto para o momento do projeto |
| **Memória (dicionário Python)** | Mais simples ainda | Perde tudo ao reiniciar; sem atomicidade entre processos | Não atende o teste de ponta a ponta |
| **SQLAlchemy + SQLite** | Facilita migrar para Postgres | Dependência e conceitos a mais | Pode ser adotado quando o banco for trocado |

---

## 5. 📌 Diretrizes de Aplicação Prática
1. Todo acesso ao banco passa por `conversas.py`; rotas não escrevem SQL.
2. Trocas de estado sempre condicionais ao estado atual (`WHERE status = ?`).
3. Testes usam um banco temporário (`DB_PATH` apontando para `tmp_path`).
4. Ao ir para produção com vários servidores, abrir nova ADR para PostgreSQL.
