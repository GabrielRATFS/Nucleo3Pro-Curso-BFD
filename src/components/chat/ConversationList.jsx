import { Bot, Hourglass, UserCheck, Inbox } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { ConversationCard } from "@/components/chat/ConversationCard"

const ABAS = [
  { value: "BOT", label: "Com o Bot", icon: Bot },
  { value: "WAITING_HUMAN", label: "Aguardando", icon: Hourglass },
  { value: "IN_ATTENDANCE", label: "Em Atendimento", icon: UserCheck },
]

export function ConversationList({
  conversations,
  selectedConversationId,
  onSelectConversation,
  currentTab,
  onTabChange,
}) {
  const contagem = (status) => conversations.filter((c) => c.status === status).length

  return (
    <Tabs value={currentTab} onValueChange={onTabChange} className="flex h-full min-h-0 flex-col gap-0">
      <div className="border-b border-border/80 p-3">
        <TabsList className="grid w-full grid-cols-3">
          {ABAS.map(({ value, label, icon: Icon }) => {
            const total = contagem(value)
            const ehAlerta = value === "WAITING_HUMAN" && total > 0
            return (
              <TabsTrigger key={value} value={value} className="min-w-0 gap-1 px-1 text-xs" title={label}>
                <Icon className="hidden xl:block size-3.5" />
                <span className="truncate">{label}</span>
                <Badge
                  variant={ehAlerta ? "default" : "secondary"}
                  aria-label={`${total} ${total === 1 ? "conversa" : "conversas"}`}
                  className={cn(
                    "h-4.5 min-w-4.5 px-1 text-[10px]",
                    ehAlerta && "bg-orange-500 text-white animate-pulse"
                  )}
                >
                  {total}
                </Badge>
              </TabsTrigger>
            )
          })}
        </TabsList>
      </div>

      {ABAS.map(({ value }) => {
        const daAba = conversations
          .filter((c) => c.status === value)
          .sort((a, b) => new Date(b.lastMessageTimestamp) - new Date(a.lastMessageTimestamp))

        return (
          <TabsContent key={value} value={value} className="min-h-0 flex-1 overflow-y-auto p-2">
            {daAba.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center text-muted-foreground">
                <Inbox className="size-8 opacity-50" />
                <p className="text-sm">Nenhuma conversa nesta fila no momento</p>
              </div>
            ) : (
              <ul className="space-y-1">
                {daAba.map((conversation) => (
                  <li key={conversation.id}>
                    <ConversationCard
                      conversation={conversation}
                      isSelected={conversation.id === selectedConversationId}
                      onSelect={onSelectConversation}
                    />
                  </li>
                ))}
              </ul>
            )}
          </TabsContent>
        )
      })}
    </Tabs>
  )
}
