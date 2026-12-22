import { useMemo, useState } from "react"
import { ConversationList } from "@/components/chat/ConversationList"
import { ChatWindow, ChatWindowEmpty } from "@/components/chat/ChatWindow"
import { initialConversations, toSummary } from "@/components/chat/mockConversations"
import { cn } from "@/lib/utils"

// Simula a latência do backend enquanto a API real não existe.
const esperar = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

// Página da Caixa de Entrada (INIT-002). Guarda o estado das conversas;
// quando houver backend, os dados virão da API em vez do mock.
export function InboxPage() {
  const [conversations, setConversations] = useState(initialConversations)
  const [currentTab, setCurrentTab] = useState("WAITING_HUMAN")
  const [selectedId, setSelectedId] = useState(null)

  const summaries = useMemo(() => conversations.map(toSummary), [conversations])
  const selected = conversations.find((c) => c.id === selectedId) ?? null

  const updateConversation = (id, change) => {
    setConversations((prev) => prev.map((c) => (c.id === id ? { ...c, ...change(c) } : c)))
  }

  const handleSelect = (id) => {
    setSelectedId(id)
    // Abrir a conversa marca as mensagens como lidas.
    updateConversation(id, () => ({ unreadCount: 0 }))
  }

  const handleSendMessage = async (text) => {
    const id = selectedId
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

  return (
    <div className="grid h-full min-h-0 grid-cols-1 md:grid-cols-[400px_1fr] overflow-hidden rounded-xl border border-border/80 bg-card shadow-xs">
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
            onBack={() => setSelectedId(null)}
          />
        ) : (
          <ChatWindowEmpty />
        )}
      </section>
    </div>
  )
}
