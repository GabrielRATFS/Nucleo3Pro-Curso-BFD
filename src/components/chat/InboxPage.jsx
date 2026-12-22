import { useEffect, useMemo, useRef, useState } from "react"
import { CheckCircle2 } from "lucide-react"
import { ConversationList } from "@/components/chat/ConversationList"
import { ChatWindow, ChatWindowEmpty } from "@/components/chat/ChatWindow"
import { CircuitBreakerControl } from "@/components/chat/CircuitBreakerControl"
import { initialConversations, toSummary } from "@/components/chat/mockConversations"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

// Simula a latência do backend enquanto a API real não existe.
const esperar = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

// Página da Caixa de Entrada (INIT-002). Guarda o estado das conversas;
// quando houver backend, os dados virão da API em vez do mock.
export function InboxPage() {
  const [conversations, setConversations] = useState(initialConversations)
  const [currentTab, setCurrentTab] = useState("WAITING_HUMAN")
  const [selectedId, setSelectedId] = useState(null)
  const [switchingId, setSwitchingId] = useState(null) // conversa com troca de estado em andamento
  const [pendingText, setPendingText] = useState(null) // texto aguardando confirmação para assumir
  const [aviso, setAviso] = useState(null)
  const avisoTimer = useRef(null)
  const respostaPendente = useRef(null) // resolve a promessa do ChatInput ao confirmar/cancelar

  const summaries = useMemo(() => conversations.map(toSummary), [conversations])
  const selected = conversations.find((c) => c.id === selectedId) ?? null

  useEffect(() => () => clearTimeout(avisoTimer.current), [])

  const mostrarAviso = (texto) => {
    clearTimeout(avisoTimer.current)
    setAviso(texto)
    avisoTimer.current = setTimeout(() => setAviso(null), 4000)
  }

  const updateConversation = (id, change) => {
    setConversations((prev) => prev.map((c) => (c.id === id ? { ...c, ...change(c) } : c)))
  }

  const handleSelect = (id) => {
    setSelectedId(id)
    // Abrir a conversa marca as mensagens como lidas.
    updateConversation(id, () => ({ unreadCount: 0 }))
  }

  // Troca o estado do disjuntor. O bloqueio por "switchingId" impede cliques
  // repetidos; no backend a troca também precisa ser atômica (spec INIT-002 §7).
  const mudarEstado = async (id, novoStatus) => {
    if (switchingId) return false
    setSwitchingId(id)
    try {
      await esperar(500) // TODO: PATCH /conversas/{id}/estado no backend
      updateConversation(id, () => ({ status: novoStatus }))
      setCurrentTab(novoStatus) // a conversa muda de aba; a lista acompanha
      return true
    } finally {
      setSwitchingId(null)
    }
  }

  const handleTakeOver = async () => {
    const ok = await mudarEstado(selectedId, "IN_ATTENDANCE")
    if (ok) mostrarAviso("Você assumiu o atendimento. O bot foi pausado para este contato.")
  }

  const handleReturnToBot = async () => {
    const ok = await mudarEstado(selectedId, "BOT")
    if (ok) mostrarAviso(`Fluxo de IA reativado para ${selected?.phoneNumber ?? "este número"}.`)
  }

  const enviarMensagem = async (id, text) => {
    const messageId = `local-${Date.now()}`
    updateConversation(id, (c) => ({
      messages: [
        ...c.messages,
        {
          id: messageId,
          sender: "human_agent",
          senderName: "Você",
          text,
          mediaType: "none",
          timestamp: new Date().toISOString(),
          status: "sent",
        },
      ],
    }))
    await esperar(600) // TODO: POST para a API de envio (WhatsApp Cloud)
    updateConversation(id, (c) => ({
      messages: c.messages.map((m) => (m.id === messageId ? { ...m, status: "delivered" } : m)),
    }))
  }

  const handleSendMessage = async (text) => {
    if (selected?.status !== "IN_ATTENDANCE") {
      // Bot ainda no controle: pergunta antes de assumir e enviar.
      setPendingText(text)
      return new Promise((resolve) => {
        respostaPendente.current = resolve
      })
    }
    await enviarMensagem(selectedId, text)
  }

  const confirmarAssumirEEnviar = async () => {
    const texto = pendingText
    const id = selectedId
    const ok = await mudarEstado(id, "IN_ATTENDANCE")
    setPendingText(null)
    respostaPendente.current?.(ok)
    respostaPendente.current = null
    if (ok) {
      mostrarAviso("Você assumiu o atendimento. O bot foi pausado para este contato.")
      await enviarMensagem(id, texto)
    }
  }

  const cancelarAssumir = () => {
    setPendingText(null)
    respostaPendente.current?.(false)
    respostaPendente.current = null
  }

  return (
    <div className="relative grid h-full min-h-0 grid-cols-1 md:grid-cols-[400px_1fr] overflow-hidden rounded-xl border border-border/80 bg-card shadow-xs">
      {/* No celular mostra a lista OU o chat; no desktop, os dois lado a lado. */}
      <aside className={cn("min-h-0 md:border-r border-border/80", selected && "hidden md:block")}>
        <ConversationList
          conversations={summaries}
          selectedConversationId={selectedId}
          onSelectConversation={handleSelect}
          currentTab={currentTab}
          onTabChange={setCurrentTab}
        />
      </aside>

      <section className={cn("min-h-0", !selected && "hidden md:block")}>
        {selected ? (
          <ChatWindow
            conversationId={selected.id}
            contactName={selected.contactName}
            phoneNumber={selected.phoneNumber}
            messages={selected.messages}
            onSendMessage={handleSendMessage}
            inputPlaceholder={
              selected.status === "IN_ATTENDANCE"
                ? "Digite uma mensagem..."
                : "Ao enviar uma mensagem, você assume o atendimento."
            }
            onBack={() => setSelectedId(null)}
            controlBar={
              <CircuitBreakerControl
                state={selected.status}
                onTakeOver={handleTakeOver}
                onReturnToBot={handleReturnToBot}
                isLoading={switchingId === selected.id}
              />
            }
          />
        ) : (
          <ChatWindowEmpty />
        )}
      </section>

      {aviso && (
        <div
          role="status"
          className="absolute bottom-20 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2 rounded-lg bg-foreground px-3 py-2 text-xs text-background shadow-lg animate-in fade-in slide-in-from-bottom-2"
        >
          <CheckCircle2 className="size-4 text-emerald-400" />
          {aviso}
        </div>
      )}

      <Dialog open={pendingText !== null} onOpenChange={(aberto) => !aberto && cancelarAssumir()}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Assumir o atendimento?</DialogTitle>
            <DialogDescription>
              O bot ainda está no controle desta conversa. Para enviar tua mensagem, o atendimento passa para
              você e as respostas automáticas ficam pausadas para {selected?.contactName}.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={cancelarAssumir}>
              Cancelar
            </Button>
            <Button
              onClick={confirmarAssumirEEnviar}
              disabled={switchingId !== null}
              className="bg-emerald-600 text-white hover:bg-emerald-700"
            >
              Assumir e enviar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
