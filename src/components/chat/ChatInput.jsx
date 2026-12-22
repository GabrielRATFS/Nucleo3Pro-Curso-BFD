import { useState } from "react"
import { Send } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

// Enter envia; Shift+Enter quebra linha.
export function ChatInput({ onSend, disabled = false, placeholder = "Digite uma mensagem..." }) {
  const [texto, setTexto] = useState("")
  const [enviando, setEnviando] = useState(false)

  const podeEnviar = texto.trim().length > 0 && !disabled && !enviando

  const enviar = async () => {
    if (!podeEnviar) return
    const mensagem = texto.trim()
    setTexto("") // limpa na hora, antes da resposta do servidor
    setEnviando(true)
    try {
      // onSend pode devolver false (ex.: o atendente cancelou): o texto volta ao campo.
      const enviado = await onSend(mensagem)
      if (enviado === false) setTexto(mensagem)
    } catch {
      setTexto(mensagem) // devolve o texto se o envio falhar
    } finally {
      setEnviando(false)
    }
  }

  const handleKeyDown = (evento) => {
    if (evento.key === "Enter" && !evento.shiftKey && !evento.nativeEvent.isComposing) {
      evento.preventDefault()
      enviar()
    }
  }

  return (
    <form
      className="flex items-end gap-2 border-t border-border/80 bg-background p-3"
      onSubmit={(evento) => {
        evento.preventDefault()
        enviar()
      }}
    >
      <textarea
        value={texto}
        onChange={(evento) => setTexto(evento.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        disabled={disabled}
        rows={1}
        aria-label="Mensagem"
        className={cn(
          "field-sizing-content max-h-36 min-h-9 flex-1 resize-none rounded-lg border border-input bg-transparent px-3 py-2 text-sm",
          "outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50"
        )}
      />
      <Button type="submit" size="icon" disabled={!podeEnviar} aria-label="Enviar mensagem">
        <Send />
      </Button>
    </form>
  )
}
