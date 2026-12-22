# Núcleo3Pro-Curso-BFD

Projeto de desenvolvimento para a empresa **Núcleo3Pro**, focado em desenvolver um ecossistema composto por:
1. **Chatbot integrado à API do WhatsApp:** Capaz de guiar o usuário desde a dúvida inicial sobre editais e cursos até o fechamento e pagamento.
2. **Painel Administrativo Web:** Gerenciamento centralizado de cursos, editais, leads captados, atendimento humano e relatórios de vendas.

---

## 📚 Documentação & Spec-Driven Development (SDD)

Este repositório adota um fluxo de **Desenvolvimento Orientado a Especificações (Spec-Driven Development)** para manter o projeto perfeitamente contextualizado e otimizado para desenvolvimento assistido por IA:

- 📖 [Guia Geral de Documentação & SDD](docs/README.md)
- 🚀 [Iniciativas e Épicos](docs/iniciativas/README.md)
- 🏛️ [Decisões de Arquitetura (ADRs)](docs/arquitetura/README.md)
- 📝 [Modelos de Documentos (Templates)](docs/templates/)
  - [Template de Iniciativa](docs/templates/01-INICIATIVA-TEMPLATE.md)
  - [Template de Task Spec para IA](docs/templates/02-TASK-SPEC-TEMPLATE.md)
  - [Template de ADR](docs/templates/03-ADR-TEMPLATE.md)

---

## 🛠️ Stack Tecnológico

- **Frontend:** React 19, Vite 8, Tailwind CSS v4
- **UI & Componentes:** Shadcn/UI, Lucide React, Phosphor Icons
- **Qualidade de Código:** Oxlint
- **Chatbot / API:** Python 3.12, FastAPI, Pytest ([ADR-002](docs/arquitetura/adrs/ADR-002-backend-chatbot-fastapi.md))
- **Verificação automática:** GitHub Actions (lint, build e testes em todo Pull Request para o `main`)

---

## 🚀 Como Rodar o Projeto

```bash
# Instalar dependências
npm install

# Iniciar servidor local
npm run dev

# Executar checagem de lint
npm run lint

# Gerar build de produção
npm run build
```

### Chatbot (Python)

O protótipo do chatbot fica em [`prototipo-chatbot/`](prototipo-chatbot/). Instruções completas no [README dessa pasta](prototipo-chatbot/README.md).

```bash
cd prototipo-chatbot
pip install -r requirements-dev.txt

# Conversa no terminal
python chatbot.py

# API em http://localhost:8000/docs
uvicorn app:app --reload

# Testes
python -m pytest
```

### Painel + backend juntos (Caixa de Entrada)

A Caixa de Entrada lê as conversas da API do chatbot ([INIT-005](docs/iniciativas/INIT-005-integracao-painel-chatbot/spec.md)). Use dois terminais:

```bash
# Terminal 1: API em http://localhost:8000
cd prototipo-chatbot
python seed.py            # opcional: conversas de exemplo nas 3 filas
uvicorn app:app --reload

# Terminal 2: painel em http://localhost:5173
npm run dev
```

Para simular um lead escrevendo (enquanto o WhatsApp não está ligado), use `POST /simulador/mensagem` em http://localhost:8000/docs. A conversa aparece no painel em até 4 segundos. Se a API estiver em outro endereço, copie `.env.example` para `.env.local` e ajuste `VITE_API_URL`.

---

## ✅ Verificação Automática (CI)

Todo Pull Request para o `main` roda o workflow [`.github/workflows/ci.yml`](.github/workflows/ci.yml):

| Job | O que verifica |
| :--- | :--- |
| **Painel** | `npm ci`, `npm run lint` e `npm run build` |
| **Chatbot** | `pytest` em `prototipo-chatbot/` (quando o ramo tiver `requirements-dev.txt`) |

Se algum passo falhar, o PR mostra um ❌ e o problema deve ser corrigido antes do merge.
