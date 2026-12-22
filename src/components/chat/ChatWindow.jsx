import { useEffect, useRef } from "react"
import { ArrowLeft, MessagesSquare } from "lucide-react"
import { Button } from "@/components/ui/button"
import { MessageBubble } from "@/components/chat/MessageBubble"
import { ChatInput } from "@/components/chat/ChatInput"

export function ChatWindowEmpty() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center text-muted-foreground">
      <div className="flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <MessagesSquare className="size-8" />
      </div>
      <p className="text-sm font-medium text-foreground">Nenhuma conversa aberta</p>
      <p className="max-w-xs text-xs">Selecione uma conversa para iniciar o atendimento</p>
    </div>
  )
}

export function ChatWindow({
  conversationId,
  contactName,
  phoneNumber,
  messages,
  onSendMessage,
  isInputDisabled = false,
  inputPlaceholder,
  onBack,
  headerActions,
  controlBar,
}) {
  const fimRef = useRef(null)
  const primeiraRenderizacao = useRef(true)

  // Ao trocar de conversa, pula direto para o fim; nas mensagens novas, rola suave.
  useEffect(() => {
    primeiraRenderizacao.current = true
  }, [conversationId])

  useEffect(() => {
    fimRef.current?.scrollIntoView({
      behavior: primeiraRenderizacao.current ? "auto" : "smooth",
      block: "end",
    })
    primeiraRenderizacao.current = false
  }, [messages.length, conversationId])

  return (
    <div className="flex h-full min-h-0 flex-col">
      <header className="flex items-center gap-2 border-b border-border/80 px-3 py-2.5">
        {onBack && (
          <Button variant="ghost" size="icon-sm" onClick={onBack} className="md:hidden" aria-label="Voltar para a lista">
            <ArrowLeft />
          </Button>
        )}
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-sm font-semibold text-foreground">{contactName}</h2>
          <p className="text-xs text-muted-foreground">{phoneNumber}</p>
        </div>
        {headerActions}
      </header>

      {controlBar}

      <div className="min-h-0 flex-1 space-y-2 overflow-y-auto bg-slate-50/60 p-3 sm:p-4 dark:bg-slate-900/30">
        {messages.length === 0 ? (
          <p className="pt-10 text-center text-xs text-muted-foreground">Nenhuma mensagem ainda.</p>
        ) : (
          messages.map((message) => <MessageBubble key={message.id} message={message} />)
        )}
        <div ref={fimRef} />
      </div>

      <ChatInput onSend={onSendMessage} disabled={isInputDisabled} placeholder={inputPlaceholder} />
    </div>
  )
}
