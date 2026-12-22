import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { formatRelativeTime } from "@/lib/format-time"

function iniciais(nome) {
  return nome
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0].toUpperCase())
    .join("")
}

export function ConversationCard({ conversation, isSelected, onSelect }) {
  const { contactName, phoneNumber, avatarUrl, lastMessageText, lastMessageTimestamp, unreadCount } =
    conversation

  return (
    <button
      type="button"
      onClick={() => onSelect(conversation.id)}
      aria-current={isSelected ? "true" : undefined}
      className={cn(
        "w-full flex items-start gap-3 rounded-lg border border-transparent px-3 py-2.5 text-left transition-colors",
        "hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
        isSelected && "bg-accent border-primary/30"
      )}
    >
      <Avatar size="lg">
        {avatarUrl && <AvatarImage src={avatarUrl} alt={contactName} />}
        <AvatarFallback className="bg-primary/10 text-primary font-semibold">
          {iniciais(contactName)}
        </AvatarFallback>
      </Avatar>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-sm font-semibold text-foreground">{contactName}</span>
          <span className="shrink-0 text-[11px] text-muted-foreground">
            {formatRelativeTime(lastMessageTimestamp)}
          </span>
        </div>
        <div className="text-[11px] text-muted-foreground">{phoneNumber}</div>
        <div className="mt-0.5 flex items-center justify-between gap-2">
          <p className="truncate text-xs text-muted-foreground">{lastMessageText}</p>
          {unreadCount > 0 && (
            <Badge className="h-4.5 min-w-4.5 px-1.5 text-[10px] bg-emerald-600 text-white">
              {unreadCount}
            </Badge>
          )}
        </div>
      </div>
    </button>
  )
}
