import { useMemo, useState } from "react"
import { MessageSquareDashed } from "lucide-react"
import { ConversationList } from "@/components/chat/ConversationList"
import { initialConversations, toSummary } from "@/components/chat/mockConversations"

// Página da Caixa de Entrada (INIT-002). Guarda o estado das conversas;
// quando houver backend, os dados virão da API em vez do mock.
export function InboxPage() {
  const [conversations, setConversations] = useState(initialConversations)
  const [currentTab, setCurrentTab] = useState("WAITING_HUMAN")
  const [selectedId, setSelectedId] = useState(null)

  const summaries = useMemo(() => conversations.map(toSummary), [conversations])
  const selected = conversations.find((c) => c.id === selectedId) ?? null

  const handleSelect = (id) => {
    setSelectedId(id)
    // Abrir a conversa marca as mensagens como lidas.
    setConversations((prev) => prev.map((c) => (c.id === id ? { ...c, unreadCount: 0 } : c)))
  }

  return (
    <div className="grid h-full min-h-0 grid-cols-1 md:grid-cols-[400px_1fr] overflow-hidden rounded-xl border border-border/80 bg-card shadow-xs">
      <aside className="min-h-0 border-b md:border-b-0 md:border-r border-border/80">
        <ConversationList
          conversations={summaries}
          selectedConversationId={selectedId}
          onSelectConversation={handleSelect}
          currentTab={currentTab}
          onTabChange={setCurrentTab}
        />
      </aside>

      <section className="hidden md:flex min-h-0 flex-col items-center justify-center gap-2 p-6 text-center text-muted-foreground">
        <MessageSquareDashed className="size-10 opacity-50" />
        <p className="text-sm">
          {selected ? `Conversa com ${selected.contactName}` : "Selecione uma conversa para iniciar o atendimento"}
        </p>
      </section>
    </div>
  )
}
