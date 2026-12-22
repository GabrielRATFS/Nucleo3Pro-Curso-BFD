# Protótipo do Chatbot PreparaPRO

Chatbot de atendimento em Python. Por enquanto ele reconhece o assunto da
mensagem por palavras-chave e responde com textos prontos. Pode ser usado
pelo terminal ou por uma API HTTP (FastAPI).

## Como rodar

Requer Python 3.10 ou mais novo.

```powershell
cd prototipo-chatbot
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements-dev.txt
```

### No terminal

```powershell
python chatbot.py          # conversa livre (mesmo comportamento da API)
python chatbot.py menu     # menu numerado (1 a 4)
```

### Como API

```powershell
uvicorn app:app --reload
```

Abra http://localhost:8000/docs para testar no navegador.

| Método | Rota | O que faz |
| :--- | :--- | :--- |
| `GET` | `/` | Verifica se a API está no ar |
| `POST` | `/mensagem` | Recebe a mensagem do cliente e devolve a resposta do bot |

Exemplo de `POST /mensagem`:

```json
// envio
{ "mensagem": "Oi, quero falar com uma pessoa" }

// resposta
{
  "resposta": "Oi! Vou solicitar o atendimento da profa. Lena. ...",
  "intencao": "atendimento_humano",
  "transbordo": true
}
```

- `intencao`: o assunto identificado: `saudacao`, `preco`, `aula`, `compra`,
  `pagamento`, `atendimento_humano`, `agradecimento`, `despedida` ou `nao_entendi`.
- `transbordo`: quando `true`, a conversa deve ir para a fila **Aguardando Humano**
  da Caixa de Entrada (INIT-002), e o bot para de responder até um atendente
  devolver a conversa. Isso acontece em `atendimento_humano` e `pagamento`.

A mensagem não pode ser vazia e tem no máximo 1000 caracteres (senão a API
responde `422`).

### Front end em outro endereço (CORS)

Por padrão a API aceita chamadas do painel em `http://localhost:5173` (Vite).
Para outros endereços, defina `CORS_ORIGINS` separando por vírgula:

```powershell
$env:CORS_ORIGINS = "https://painel.exemplo.com.br,http://localhost:5173"
uvicorn app:app
```

## Testes

```powershell
python -m pytest
```

- `test_chatbot.py`: frases reais e o assunto/transbordo esperado de cada uma.
- `test_app.py`: rotas da API, validação e CORS.

## Como adicionar um assunto novo

1. Em `chatbot.py`, acrescente o texto em `RESPOSTAS`.
2. Acrescente as palavras-chave em `RADICAIS` (começo da palavra, sem acento)
   ou em `EXATAS` (palavra inteira).
3. Coloque o assunto em `ORDEM_INTENCOES`. Quem vem antes tem prioridade.
4. Se o assunto precisar de um humano, inclua-o em `INTENCOES_COM_TRANSBORDO`.
5. Escreva frases de exemplo em `test_chatbot.py` e rode `python -m pytest`.
