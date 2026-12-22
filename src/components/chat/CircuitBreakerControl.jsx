import { AlertTriangle, Bot, Loader2, Power, UserCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

// "Disjuntor" do transbordo: mostra quem controla a conversa e permite
// alternar entre o bot e o atendente humano.
// state: 'BOT' | 'WAITING_HUMAN' | 'IN_ATTENDANCE'
const ESTADOS = {
  BOT: {
    icone: Bot,
    rotulo: "Bot ativo",
    aviso: "O bot está respondendo automaticamente esta conversa.",
    classe: "border-sky-200 bg-sky-50 text-sky-900 dark:border-sky-800 dark:bg-sky-950/40 dark:text-sky-100",
    badge: "bg-sky-600 text-white",
  },
  WAITING_HUMAN: {
    icone: AlertTriangle,
    rotulo: "Aguardando humano",
    aviso: "O contato pediu atendimento humano. O bot está pausado aguardando um atendente.",
    classe: "border-orange-200 bg-orange-50 text-orange-900 dark:border-orange-800 dark:bg-orange-950/40 dark:text-orange-100",
    badge: "bg-orange-500 text-white",
  },
  IN_ATTENDANCE: {
    icone: UserCheck,
    rotulo: "Em atendimento",
    aviso: "Você está no controle desta conversa. Respostas automáticas do bot estão pausadas.",
    classe: "border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-100",
    badge: "bg-emerald-600 text-white",
  },
}

export function CircuitBreakerControl({ state, onTakeOver, onReturnToBot, isLoading = false }) {
  const info = ESTADOS[state] ?? ESTADOS.BOT
  const Icone = info.icone
  const emAtendimento = state === "IN_ATTENDANCE"

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn("flex flex-wrap items-center gap-x-3 gap-y-2 border-b px-3 py-2 text-xs", info.classe)}
    >
      <Badge className={cn("gap-1", info.badge)}>
        <Icone />
        {info.rotulo}
      </Badge>
      <p className="min-w-40 flex-1">{info.aviso}</p>

      {emAtendimento ? (
        <Button variant="outline" size="sm" onClick={onReturnToBot} disabled={isLoading} className="bg-background">
          {isLoading ? <Loader2 className="animate-spin" /> : <Power />}
          Encerrar Atendimento (Devolver ao Bot)
        </Button>
      ) : (
        <Button
          size="sm"
          onClick={onTakeOver}
          disabled={isLoading}
          className={cn(
            "bg-emerald-600 text-white hover:bg-emerald-700",
            state === "WAITING_HUMAN" && "ring-2 ring-emerald-500/40 ring-offset-1"
          )}
        >
          {isLoading ? <Loader2 className="animate-spin" /> : <UserCheck />}
          Assumir Atendimento
        </Button>
      )}
    </div>
  )
}
