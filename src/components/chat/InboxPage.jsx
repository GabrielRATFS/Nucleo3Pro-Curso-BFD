import { useCallback, useEffect, useRef, useState } from "react"
import { AlertCircle, CheckCircle2, Loader2, WifiOff } from "lucide-react"
import { ConversationList } from "@/components/chat/ConversationList"
import { ChatWindow, ChatWindowEmpty } from "@/components/chat/ChatWindow"
import { CircuitBreakerControl } from "@/components/chat/CircuitBreakerControl"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import * as api from "@/lib/api"
import { cn } from "@/lib/utils"

// De quanto em quanto tempo a lista e a conversa aberta são atualizadas.
const INTERVALO_ATUALIZACAO_MS = 4000

// Página da Caixa de Entrada (INIT-002), ligada ao backend na INIT-005.
// Os dados vêm de prototipo-chatbot/app.py; nada fica fixo no código.
export function InboxPage() {
  const [summaries, setSummaries] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [semConexao, setSemConexao] = useState(false)
  const [currentTab, setCurrentTab] = useState("WAITING_HUMAN")
  const [selectedId, setSelectedId] = useState(null)
  const [detalhe, setDetalhe] = useState(null) // conversa aberta, com as mensagens
  const [pendentes, setPendentes] = useState([]) // mensagens enviadas aguardando o servidor
  const [switchingId, setSwitchingId] = useState(null) // conversa com troca de estado em andamento
  const [pendingText, setPendingText] = useState(null) // texto aguardando confirmação para assumir
  const [aviso, setAviso] = useState(null) // { texto, tipo: "ok" | "erro" }
  const avisoTimer = useRef(null)
  const respostaPendente = useRef(null) // resolve a promessa do ChatInput ao confirmar/cancelar
  const selecionadaRef = useRef(null) // conversa aberta agora (para descartar respostas atrasadas)
  // Muda a cada ação do atendente: uma atualização automática que começou
  // antes da ação é descartada, para não desfazer na tela o que acabou de mudar.
  const versao = useRef(0)

  const selectedSummary = summaries.find((c) => c.id === selectedId) ?? null
  const detalheAberto = detalhe?.id === selectedId ? detalhe : null
  const statusAtual = detalheAberto?.status ?? selectedSummary?.status

  const mostrarAviso = useCallback((texto, tipo = "ok") => {
    clearTimeout(avisoTimer.current)
    setAviso({ texto, tipo })
    avisoTimer.current = setTimeout(() => setAviso(null), 4000)
  }, [])

  const substituirResumo = (resumo) => {
    setSummaries((prev) => prev.map((c) => (c.id === resumo.id ? resumo : c)))
  }

  const fecharConversa = () => {
    selecionadaRef.current = null
    setSelectedId(null)
    setDetalhe(null)
  }

  const atualizarLista = useCallback(async () => {
    const inicio = versao.current
    try {
      const lista = await api.listarConversas()
      if (versao.current === inicio) setSummaries(lista)
      setSemConexao(false)
    } catch {
      setSemConexao(true)
    } finally {
      setCarregando(false)
    }
  }, [])

  const atualizarDetalhe = useCallback(
    async (id) => {
      const inicio = versao.current
      try {
        const conversa = await api.obterConversa(id)
        if (selecionadaRef.current !== id || versao.current !== inicio) return
        setDetalhe(conversa)
        // Conversa aberta na tela: mensagens novas já contam como lidas.
        if (conversa.unreadCount > 0) {
          const resumo = await api.marcarComoLida(id)
          setSummaries((prev) => prev.map((c) => (c.id === resumo.id ? resumo : c)))
        }
      } catch (erro) {
        if (erro.status === 404 && selecionadaRef.current === id) {
          selecionadaRef.current = null
          setSelectedId(null)
          setDetalhe(null)
          mostrarAviso("Esta conversa não existe mais.", "erro")
        } else if (erro.status === 0) {
          setSemConexao(true)
        }
      }
    },
    [mostrarAviso]
  )

  // Carrega ao abrir e atualiza sozinho (polling; o MVP não usa WebSocket).
  useEffect(() => {
    const atualizar = () => {
      atualizarLista()
      if (selecionadaRef.current) atualizarDetalhe(selecionadaRef.current)
    }
    const primeira = setTimeout(atualizar, 0)
    const timer = setInterval(atualizar, INTERVALO_ATUALIZACAO_MS)
    return () => {
      clearTimeout(primeira)
      clearInterval(timer)
    }
  }, [atualizarLista, atualizarDetalhe])

  useEffect(() => () => clearTimeout(avisoTimer.current), [])

  const handleSelect = (id) => {
    selecionadaRef.current = id
    setSelectedId(id)
    setDetalhe(null)
    setSummaries((prev) => prev.map((c) => (c.id === id ? { ...c, unreadCount: 0 } : c)))
    atualizarDetalhe(id)
  }

  // Troca o estado do disjuntor no backend. O bloqueio por "switchingId" evita
  // cliques repetidos; a troca em si é atômica no servidor (409 se outro chegou antes).
  const mudarEstado = async (id, novoStatus) => {
    if (switchingId) return false
    setSwitchingId(id)
    versao.current += 1
    try {
      const resumo = await api.mudarEstado(id, novoStatus)
      substituirResumo(resumo)
      setDetalhe((d) => (d?.id === id ? { ...d, status: resumo.status } : d))
      setCurrentTab(resumo.status) // a conversa muda de aba; a lista acompanha
      return true
    } catch (erro) {
      mostrarAviso(erro.message, "erro")
      atualizarLista()
      if (selecionadaRef.current === id) atualizarDetalhe(id)
      return false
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
    if (ok) mostrarAviso(`Fluxo de IA reativado para ${selectedSummary?.phoneNumber ?? "este número"}.`)
  }

  // Mostra a mensagem na hora e troca pela versão gravada no servidor.
  // Devolve false se falhar, para o ChatInput devolver o texto ao campo.
  const enviarMensagem = async (id, text) => {
    const local = {
      id: `local-${Date.now()}`,
      conversationId: id,
      sender: "human_agent",
      senderName: "Atendente",
      text,
      mediaType: "none",
      timestamp: new Date().toISOString(),
      status: null, // sem ✓ enquanto não confirmar
    }
    setPendentes((p) => [...p, local])
    versao.current += 1
    try {
      const gravada = await api.enviarMensagem(id, text)
      setDetalhe((d) =>
        d?.id === id ? { ...d, messages: [...d.messages.filter((m) => m.id !== gravada.id), gravada] } : d
      )
      return true
    } catch (erro) {
      mostrarAviso(`Mensagem não enviada: ${erro.message}`, "erro")
      return false
    } finally {
      setPendentes((p) => p.filter((m) => m.id !== local.id))
      atualizarLista()
    }
  }

  const handleSendMessage = async (text) => {
    if (statusAtual !== "IN_ATTENDANCE") {
      // Bot ainda no controle: pergunta antes de assumir e enviar.
      setPendingText(text)
      return new Promise((resolve) => {
        respostaPendente.current = resolve
      })
    }
    return enviarMensagem(selectedId, text)
  }

  const confirmarAssumirEEnviar = async () => {
    const texto = pendingText
    const id = selectedId
    const ok = await mudarEstado(id, "IN_ATTENDANCE")
    setPendingText(null)
    if (ok) mostrarAviso("Você assumiu o atendimento. O bot foi pausado para este contato.")
    const enviado = ok ? await enviarMensagem(id, texto) : false
    respostaPendente.current?.(enviado)
    respostaPendente.current = null
  }

  const cancelarAssumir = () => {
    setPendingText(null)
    respostaPendente.current?.(false)
    respostaPendente.current = null
  }

  const mensagens = [
    ...(detalheAberto?.messages ?? []),
    ...pendentes.filter((m) => m.conversationId === selectedId),
  ]

  return (
    <div className="relative grid h-full min-h-0 grid-cols-1 md:grid-cols-[400px_1fr] overflow-hidden rounded-xl border border-border/80 bg-card shadow-xs">
      {semConexao && (
        <div
          role="alert"
          className="absolute inset-x-0 top-0 z-20 flex items-center justify-center gap-2 bg-amber-100 px-3 py-1.5 text-xs font-medium text-amber-900"
        >
          <WifiOff className="size-3.5" />
          Sem conexão com o servidor ({api.API_URL}). Tentando de novo…
        </div>
      )}

      {/* No celular mostra a lista OU o chat; no desktop, os dois lado a lado. */}
      <aside className={cn("min-h-0 md:border-r border-border/80", selectedSummary && "hidden md:block")}>
        {carregando ? (
          <div className="flex h-full items-center justify-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" />
            Carregando conversas…
          </div>
        ) : (
          <ConversationList
            conversations={summaries}
            selectedConversationId={selectedId}
            onSelectConversation={handleSelect}
            currentTab={currentTab}
            onTabChange={setCurrentTab}
          />
        )}
      </aside>

      <section className={cn("min-h-0", !selectedSummary && "hidden md:block")}>
        {selectedSummary ? (
          <ChatWindow
            conversationId={selectedSummary.id}
            contactName={selectedSummary.contactName}
            phoneNumber={selectedSummary.phoneNumber}
            messages={mensagens}
            onSendMessage={handleSendMessage}
            inputPlaceholder={
              statusAtual === "IN_ATTENDANCE"
                ? "Digite uma mensagem..."
                : "Ao enviar uma mensagem, você assume o atendimento."
            }
            onBack={fecharConversa}
            controlBar={
              <CircuitBreakerControl
                state={statusAtual}
                onTakeOver={handleTakeOver}
                onReturnToBot={handleReturnToBot}
                isLoading={switchingId === selectedSummary.id}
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
          className="absolute bottom-20 left-1/2 z-10 flex max-w-[90%] -translate-x-1/2 items-center gap-2 rounded-lg bg-foreground px-3 py-2 text-xs text-background shadow-lg animate-in fade-in slide-in-from-bottom-2"
        >
          {aviso.tipo === "erro" ? (
            <AlertCircle className="size-4 shrink-0 text-red-400" />
          ) : (
            <CheckCircle2 className="size-4 shrink-0 text-emerald-400" />
          )}
          {aviso.texto}
        </div>
      )}

      <Dialog open={pendingText !== null} onOpenChange={(aberto) => !aberto && cancelarAssumir()}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Assumir o atendimento?</DialogTitle>
            <DialogDescription>
              O bot ainda está no controle desta conversa. Para enviar tua mensagem, o atendimento passa para
              você e as respostas automáticas ficam pausadas para {selectedSummary?.contactName}.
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
