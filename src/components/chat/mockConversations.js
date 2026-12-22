// Dados de exemplo da caixa de entrada enquanto o backend não existe.
// Formato segue os contratos das specs INIT-002 (TASK-001 e TASK-002).
//
// status: 'BOT' | 'WAITING_HUMAN' | 'IN_ATTENDANCE'
// sender: 'lead' | 'bot' | 'human_agent'

// Imagem de exemplo gerada localmente (sem depender de site externo).
const IMAGEM_EXEMPLO =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400"><rect width="100%" height="100%" fill="#e2e8f0"/><rect x="60" y="80" width="480" height="240" rx="16" fill="#fff" stroke="#cbd5e1"/><text x="300" y="190" font-family="sans-serif" font-size="28" text-anchor="middle" fill="#334155">Boleto</text><text x="300" y="235" font-family="sans-serif" font-size="20" text-anchor="middle" fill="#dc2626">Código de barras inválido</text></svg>'
  )

function minutosAtras(minutos) {
  return new Date(Date.now() - minutos * 60 * 1000).toISOString()
}

export const CONVERSATION_STATUS = {
  BOT: "BOT",
  WAITING_HUMAN: "WAITING_HUMAN",
  IN_ATTENDANCE: "IN_ATTENDANCE",
}

export const initialConversations = [
  {
    id: "c1",
    contactName: "Mariana Souza",
    phoneNumber: "+55 51 99812-3344",
    status: "WAITING_HUMAN",
    unreadCount: 3,
    messages: [
      { id: "m1", sender: "lead", text: "Oi, tudo bem? Quero me inscrever no curso preparatório.", mediaType: "none", timestamp: minutosAtras(42) },
      { id: "m2", sender: "bot", senderName: "Bot IA", text: "Oi! Vou encaminhar teu interesse para o atendimento administrativo.", mediaType: "none", timestamp: minutosAtras(41) },
      { id: "m3", sender: "lead", text: "Tentei pagar o boleto mas o código não funciona.", mediaType: "none", timestamp: minutosAtras(12) },
      { id: "m4", sender: "lead", mediaType: "image", mediaUrl: IMAGEM_EXEMPLO, mediaFileName: "print-boleto.png", text: "Olha o erro que aparece", timestamp: minutosAtras(11) },
      { id: "m5", sender: "lead", text: "Quero falar com uma pessoa, por favor.", mediaType: "none", timestamp: minutosAtras(10) },
    ],
  },
  {
    id: "c2",
    contactName: "Carlos Henrique",
    phoneNumber: "+55 51 98450-1122",
    status: "WAITING_HUMAN",
    unreadCount: 1,
    messages: [
      { id: "m1", sender: "lead", text: "Vocês aceitam pagamento parcelado no cartão?", mediaType: "none", timestamp: minutosAtras(95) },
      { id: "m2", sender: "bot", senderName: "Bot IA", text: "Não consegui identificar tua dúvida. Posso te ajudar com cursos, preços, aulas ou encaminhar teu atendimento.", mediaType: "none", timestamp: minutosAtras(94) },
      { id: "m3", sender: "lead", text: "Atendimento humano", mediaType: "none", timestamp: minutosAtras(90) },
    ],
  },
  {
    id: "c3",
    contactName: "Juliana Prates",
    phoneNumber: "+55 54 99177-8890",
    status: "BOT",
    unreadCount: 0,
    messages: [
      { id: "m1", sender: "lead", text: "Boa tarde! As aulas são online?", mediaType: "none", timestamp: minutosAtras(5) },
      { id: "m2", sender: "bot", senderName: "Bot IA", text: "Oi! Tu quer saber sobre as aulas ou a modalidade de algum curso específico?", mediaType: "none", timestamp: minutosAtras(5) },
    ],
  },
  {
    id: "c4",
    contactName: "Roberto Lima",
    phoneNumber: "+55 51 99300-4455",
    status: "BOT",
    unreadCount: 0,
    messages: [
      { id: "m1", sender: "lead", text: "Quanto custa o curso de enfermagem?", mediaType: "none", timestamp: minutosAtras(60 * 26) },
      { id: "m2", sender: "bot", senderName: "Bot IA", text: "Posso te ajudar com os preços! Qual curso tu gostaria de consultar?", mediaType: "none", timestamp: minutosAtras(60 * 26) },
    ],
  },
  {
    id: "c5",
    contactName: "Patrícia Gomes",
    phoneNumber: "+55 53 98111-2233",
    status: "IN_ATTENDANCE",
    unreadCount: 0,
    messages: [
      { id: "m1", sender: "lead", text: "Preciso do edital do concurso, vocês têm?", mediaType: "none", timestamp: minutosAtras(30) },
      { id: "m2", sender: "human_agent", senderName: "Atendente", text: "Oi Patrícia! Segue o edital em PDF.", mediaType: "none", timestamp: minutosAtras(25) },
      { id: "m3", sender: "human_agent", senderName: "Atendente", mediaType: "pdf", mediaUrl: "#", mediaFileName: "edital-concurso-2027.pdf", timestamp: minutosAtras(25) },
      { id: "m4", sender: "lead", text: "Obrigada! Vou ler e te retorno.", mediaType: "none", timestamp: minutosAtras(20) },
    ],
  },
]

// Resumo usado pela lista lateral (contrato ConversationSummary da TASK-001).
export function toSummary(conversation) {
  const ultima = conversation.messages[conversation.messages.length - 1]
  let lastMessageText = ultima?.text ?? ""
  if (!lastMessageText && ultima?.mediaType === "image") lastMessageText = "📷 Imagem"
  if (!lastMessageText && ultima?.mediaType === "pdf") lastMessageText = `📄 ${ultima.mediaFileName ?? "Documento"}`

  return {
    id: conversation.id,
    contactName: conversation.contactName,
    phoneNumber: conversation.phoneNumber,
    avatarUrl: conversation.avatarUrl,
    status: conversation.status,
    lastMessageText,
    lastMessageTimestamp: ultima?.timestamp ?? "",
    unreadCount: conversation.unreadCount,
  }
}
