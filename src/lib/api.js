// Chamadas à API do backend (prototipo-chatbot/app.py), INIT-005.
// O endereço vem de VITE_API_URL (veja .env.example); padrão: uvicorn local.

export const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:8000").replace(/\/+$/, "")

export class ApiError extends Error {
  // status 0 = sem conexão com o servidor
  constructor(status, message) {
    super(message)
    this.name = "ApiError"
    this.status = status
  }
}

async function pedir(caminho, { method = "GET", body } = {}) {
  let resposta
  try {
    resposta = await fetch(`${API_URL}${caminho}`, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError(0, "Sem conexão com o servidor.")
  }

  if (!resposta.ok) {
    let mensagem = `Erro ${resposta.status} no servidor.`
    try {
      const corpo = await resposta.json()
      if (typeof corpo.detail === "string") mensagem = corpo.detail // motivo em português (ex.: 409)
    } catch {
      // resposta sem JSON: fica a mensagem genérica
    }
    throw new ApiError(resposta.status, mensagem)
  }
  return resposta.json()
}

const rota = (id) => `/conversas/${encodeURIComponent(id)}`

export const listarConversas = () => pedir("/conversas")
export const obterConversa = (id) => pedir(rota(id))
export const marcarComoLida = (id) => pedir(`${rota(id)}/lida`, { method: "POST" })
export const mudarEstado = (id, status) => pedir(`${rota(id)}/estado`, { method: "PATCH", body: { status } })
export const enviarMensagem = (id, texto) => pedir(`${rota(id)}/mensagens`, { method: "POST", body: { texto } })
