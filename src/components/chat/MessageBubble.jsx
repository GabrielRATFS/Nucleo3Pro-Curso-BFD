import { useState } from "react"
import { Bot, Check, CheckCheck, Download, FileText, UserCheck } from "lucide-react"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"
import { formatClock } from "@/lib/format-time"

const ESTILOS = {
  lead: {
    alinhamento: "justify-start",
    balao: "bg-muted text-foreground rounded-bl-sm",
  },
  bot: {
    alinhamento: "justify-end",
    balao: "bg-sky-50 text-sky-950 border border-sky-200 rounded-br-sm dark:bg-sky-950/40 dark:text-sky-50 dark:border-sky-800",
    tag: { icone: Bot, texto: "Bot", classe: "text-sky-700 dark:text-sky-300" },
  },
  human_agent: {
    alinhamento: "justify-end",
    balao: "bg-primary text-primary-foreground rounded-br-sm",
    tag: { icone: UserCheck, texto: "Atendente", classe: "text-primary-foreground/80" },
  },
}

function StatusEntrega({ status }) {
  if (status === "read") return <CheckCheck className="size-3.5 text-sky-300" aria-label="Lida" />
  if (status === "delivered") return <CheckCheck className="size-3.5" aria-label="Entregue" />
  if (status === "sent") return <Check className="size-3.5" aria-label="Enviada" />
  return null
}

export function MessageBubble({ message }) {
  const [imagemAberta, setImagemAberta] = useState(false)
  const estilo = ESTILOS[message.sender] ?? ESTILOS.lead
  const Tag = estilo.tag?.icone

  return (
    <div className={cn("flex w-full", estilo.alinhamento)}>
      <div className={cn("max-w-[78%] sm:max-w-[65%] rounded-2xl px-3 py-2 shadow-xs", estilo.balao)}>
        {estilo.tag && (
          <div className={cn("mb-1 flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide", estilo.tag.classe)}>
            <Tag className="size-3" />
            <span>{message.senderName || estilo.tag.texto}</span>
          </div>
        )}

        {message.mediaType === "image" && message.mediaUrl && (
          <>
            <button
              type="button"
              onClick={() => setImagemAberta(true)}
              className="mb-1 block overflow-hidden rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              title="Abrir imagem em tamanho real"
            >
              <img
                src={message.mediaUrl}
                alt={message.mediaFileName || "Imagem enviada"}
                // Tamanho reservado: evita que a imagem "empurre" o chat ao carregar
                // e quebre a rolagem automática para a última mensagem.
                className="aspect-[3/2] w-64 max-w-full bg-black/5 object-cover"
              />
            </button>
            <Dialog open={imagemAberta} onOpenChange={setImagemAberta}>
              <DialogContent className="max-w-3xl p-2">
                <DialogTitle className="sr-only">{message.mediaFileName || "Imagem"}</DialogTitle>
                <img
                  src={message.mediaUrl}
                  alt={message.mediaFileName || "Imagem enviada"}
                  className="max-h-[80vh] w-full rounded-md object-contain"
                />
              </DialogContent>
            </Dialog>
          </>
        )}

        {message.mediaType === "pdf" && (
          <a
            href={message.mediaUrl || "#"}
            target="_blank"
            rel="noopener noreferrer"
            download={message.mediaFileName}
            className={cn(
              "mb-1 flex items-center gap-2 rounded-lg border px-2.5 py-2 text-xs transition-colors",
              message.sender === "human_agent"
                ? "border-primary-foreground/30 bg-primary-foreground/10 hover:bg-primary-foreground/20"
                : "border-border bg-background/70 hover:bg-background"
            )}
          >
            <FileText className="size-6 shrink-0 text-red-500" />
            <span className="min-w-0 flex-1 truncate font-medium">{message.mediaFileName || "documento.pdf"}</span>
            <Download className="size-4 shrink-0" aria-label="Baixar" />
          </a>
        )}

        {message.text && <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{message.text}</p>}

        <div className="mt-1 flex items-center justify-end gap-1 text-[10px] opacity-70">
          <span>{formatClock(message.timestamp)}</span>
          {message.sender !== "lead" && <StatusEntrega status={message.status} />}
        </div>
      </div>
    </div>
  )
}
