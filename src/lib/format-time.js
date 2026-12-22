// Formata horários no estilo de aplicativos de mensagem:
// hoje → "14:32", ontem → "Ontem", nesta semana → "seg.", antes → "12/11".

const UM_DIA_MS = 24 * 60 * 60 * 1000

function inicioDoDia(data) {
  const copia = new Date(data)
  copia.setHours(0, 0, 0, 0)
  return copia
}

export function formatRelativeTime(isoString, agora = new Date()) {
  const data = new Date(isoString)
  if (Number.isNaN(data.getTime())) return ""

  const diasAtras = Math.round((inicioDoDia(agora) - inicioDoDia(data)) / UM_DIA_MS)

  if (diasAtras <= 0) return formatClock(data)
  if (diasAtras === 1) return "Ontem"
  if (diasAtras < 7) return data.toLocaleDateString("pt-BR", { weekday: "short" })
  return data.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })
}

export function formatClock(isoOrDate) {
  const data = new Date(isoOrDate)
  if (Number.isNaN(data.getTime())) return ""
  return data.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })
}
