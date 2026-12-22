import React, { useState } from "react"
import { LogOut, CheckCircle2, Bot, MessageSquare, Sparkles, KeyRound, AlertTriangle, Inbox, Settings2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { WhatsAppCloudCard } from "@/components/connection/WhatsAppCloudCard"
import { ConnectionModal } from "@/components/connection/ConnectionModal"
import { ConnectionBadge } from "@/components/connection/ConnectionBadge"
import { DisconnectDialog } from "@/components/connection/DisconnectDialog"
import { InboxPage } from "@/components/chat/InboxPage"
import { cn } from "@/lib/utils"

const VIEWS = [
  { value: "inbox", label: "Caixa de Entrada", icon: Inbox },
  { value: "connection", label: "Conexão WhatsApp", icon: Settings2 },
]

export default function App() {
  const [view, setView] = useState("inbox") // 'inbox' | 'connection'
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isDisconnectDialogOpen, setIsDisconnectDialogOpen] = useState(false)
  const [isDisconnecting, setIsDisconnecting] = useState(false)
  const [connectionStatus, setConnectionStatus] = useState("CONNECTED") // 'CONNECTED' | 'DISCONNECTED' | 'CONNECTING' | 'UNAUTHORIZED'

  // Dados oficiais da conta WhatsApp Business (Meta Cloud API)
  const [credentials, setCredentials] = useState({
    wabaId: "109283746501928",
    phoneNumberId: "102938475610293",
    accessToken: "EAAG...m4ZBQZDZD",
    verifyToken: "nucleo3pro_secret_token_2026",
    phoneNumber: "+55 (11) 98765-4321",
    businessName: "Núcleo3Pro Cursos & Treinamentos",
    qualityRating: "GREEN",
    messagingTier: "TIER_1K",
    webhookStatus: "ACTIVE",
  })

  const handleSaveCredentials = async (newValues) => {
    // Simula chamada de backend para validar as chaves junto à Graph API da Meta
    await new Promise((resolve) => setTimeout(resolve, 1200))
    setCredentials((prev) => ({
      ...prev,
      ...newValues,
      businessName: "Núcleo3Pro Cursos & Treinamentos",
      phoneNumber: "+55 (11) 98765-4321",
      qualityRating: "GREEN",
    }))
    setConnectionStatus("CONNECTED")
    setIsModalOpen(false)
  }

  const handleTriggerDisconnect = () => {
    setIsDisconnectDialogOpen(true)
  }

  const handleConfirmDisconnect = async () => {
    setIsDisconnecting(true)
    try {
      // Simula chamada de backend para revogar e limpar credenciais
      await new Promise((resolve) => setTimeout(resolve, 900))
      setConnectionStatus("DISCONNECTED")
      setIsDisconnectDialogOpen(false)
    } finally {
      setIsDisconnecting(false)
    }
  }

  const handleBadgeClick = () => {
    setIsModalOpen(true)
  }

  const handleTestConnection = async () => {
    // Simula ping de teste de envio de template na Meta Graph API
    await new Promise((resolve) => setTimeout(resolve, 1000))
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-foreground flex flex-col font-sans">
      {/* Header Superior do Painel com ConnectionBadge Visível */}
      <header className="sticky top-0 z-40 w-full border-b border-border/80 bg-background/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Logo e Nome da Plataforma */}
          <div className="flex items-center gap-3">
            <div className="size-9 rounded-xl bg-primary text-primary-foreground flex items-center justify-center font-bold text-lg shadow-sm">
              N3
            </div>
            <div className="hidden sm:block">
              <span className="font-bold text-base tracking-tight text-foreground">Núcleo3Pro</span>
              <span className="hidden sm:inline-block ml-2 text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">
                Curso BFD
              </span>
            </div>
          </div>

          {/* Navegação entre as telas do painel */}
          <nav className="flex items-center gap-1 rounded-lg bg-muted p-1" aria-label="Telas do painel">
            {VIEWS.map(({ value, label, icon: Icon }) => (
              <button
                key={value}
                type="button"
                onClick={() => setView(value)}
                aria-current={view === value ? "page" : undefined}
                className={cn(
                  "inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground",
                  view === value && "bg-background text-foreground shadow-sm"
                )}
              >
                <Icon className="size-3.5" />
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </nav>

          {/* Área de Ações e Status da Conexão */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Badge de Status Oficial do WhatsApp Cloud API */}
            <ConnectionBadge
              status={connectionStatus}
              phoneNumber={credentials.phoneNumber}
              onOpenModal={handleBadgeClick}
            />

            {/* Botão de Conectar / Desconectar */}
            {connectionStatus === "CONNECTED" ? (
              <Button
                variant="outline"
                size="sm"
                onClick={handleTriggerDisconnect}
                className="hidden md:inline-flex gap-1.5 text-xs text-destructive hover:bg-destructive/10 border-destructive/30"
              >
                <LogOut className="size-3.5" />
                <span>Revogar Acesso</span>
              </Button>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsModalOpen(true)}
                className="inline-flex gap-1.5 text-xs border-border/80 shadow-xs"
              >
                <KeyRound className="size-3.5 text-primary" />
                <span className="hidden sm:inline">Configurar Meta API</span>
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Conteúdo Principal do Painel */}
      {view === "inbox" ? (
        <main className="min-h-0 max-w-7xl w-full mx-auto p-2 sm:p-4 h-[calc(100dvh-4rem-1px)]">
          <InboxPage />
        </main>
      ) : (
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col items-center justify-center">
        <div className="w-full max-w-3xl space-y-6">
          {/* Card de Configuração e Diagnóstico da Cloud API Oficial */}
          <WhatsAppCloudCard
            status={connectionStatus}
            credentials={credentials}
            onSaveCredentials={handleSaveCredentials}
            onDisconnect={handleTriggerDisconnect}
            onTestConnection={handleTestConnection}
          />

          {/* Painel Informativo de Funcionalidades */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl border border-border/60 bg-card p-4 shadow-xs flex items-start gap-3">
              <div className="size-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <Bot className="size-4" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-semibold text-foreground">Disjuntor & Bot com Meta Cloud</h4>
                <p className="text-xs text-muted-foreground">
                  A IA processa mensagens recebidas via Webhook oficial da Meta com alta confiabilidade e latência reduzida.
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-border/60 bg-card p-4 shadow-xs flex items-start gap-3">
              <div className="size-8 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
                <MessageSquare className="size-4" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-semibold text-foreground">Caixa de Entrada & Transbordo</h4>
                <p className="text-xs text-muted-foreground">
                  Mensagens de texto e mídias são entregues diretamente para a fila de atendimento humano sem risco de bloqueio.
                </p>
              </div>
            </div>
          </div>

          {/* Controles de Simulação & Testes Rápidos da Cloud API */}
          <div className="rounded-xl border border-border/60 bg-card/60 p-4 text-xs text-muted-foreground shadow-xs flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 font-medium text-foreground">
              <Sparkles className="size-3.5 text-primary" />
              <span>Simular Cenários da Meta Graph API:</span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <Button
                variant={connectionStatus === "CONNECTED" ? "default" : "outline"}
                size="xs"
                onClick={() => setConnectionStatus("CONNECTED")}
                className={connectionStatus === "CONNECTED" ? "bg-emerald-600 hover:bg-emerald-700" : ""}
              >
                <CheckCircle2 className="size-3 mr-1" />
                Conectado (Alta Qualidade)
              </Button>
              <Button
                variant={connectionStatus === "UNAUTHORIZED" ? "default" : "outline"}
                size="xs"
                onClick={() => setConnectionStatus("UNAUTHORIZED")}
              >
                <AlertTriangle className="size-3 mr-1 text-amber-500" />
                Token Expirado (401)
              </Button>
              <Button
                variant={connectionStatus === "CONNECTING" ? "default" : "outline"}
                size="xs"
                onClick={() => setConnectionStatus("CONNECTING")}
              >
                Validando API...
              </Button>
              <Button
                variant={connectionStatus === "DISCONNECTED" ? "destructive" : "outline"}
                size="xs"
                onClick={() => setConnectionStatus("DISCONNECTED")}
              >
                Desconectado
              </Button>
            </div>
          </div>
        </div>
      </main>
      )}

      {/* Modal de Conexão WhatsApp Business Cloud API */}
      <ConnectionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        status={connectionStatus}
        credentials={credentials}
        onSaveCredentials={handleSaveCredentials}
        onDisconnect={handleTriggerDisconnect}
        onTestConnection={handleTestConnection}
      />

      {/* Diálogo de Confirmação de Desconexão / Revogação */}
      <DisconnectDialog
        isOpen={isDisconnectDialogOpen}
        onClose={() => setIsDisconnectDialogOpen(false)}
        onConfirmDisconnect={handleConfirmDisconnect}
        isDisconnecting={isDisconnecting}
      />
    </div>
  )
}