import { ArrowLeft, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ChatBubble } from "@/components/conversations/ChatBubble";
import { useConversations } from "@/hooks/useConversations";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useMemo, useState } from "react";

function resolveDisplayName(fullName?: string | null, leadName?: string | null, phone?: string | null): string {
  if (fullName && fullName.trim().length > 0) {
    return fullName;
  }
  if (leadName && leadName.trim().length > 0) {
    return leadName;
  }
  if (phone && phone.trim().length > 0) {
    return phone;
  }
  return "Sin contacto";
}

function resolveMessageText(message: { text?: string; content?: string }) {
  return message.text || message.content || "Sin contenido";
}

function resolveMessageTime(message: { createdAt?: string; timestamp?: string }) {
  const value = message.createdAt || message.timestamp;
  if (!value) return "--:--";
  return new Date(value).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function resolveMessageDirection(message: { direction?: string; sender?: string }) {
  if (message.direction) {
    return message.direction === "OUT" ? "OUT" : "IN";
  }

  return message.sender === "assistant" ? "OUT" : "IN";
}

function translateStage(stage?: string) {
  const map: Record<string, string> = {
    GREETING: "Saludo",
    QUALIFYING: "Calificando",
    INFORMATION: "Compartiendo información",
    PLAN_RECOMMENDATION: "Recomendando plan",
    SCHEDULING: "Agendando",
    PENDING_HUMAN: "Pendiente humano",
    COMPLETED: "Completada",
    COLLECTING_SERVICE: "Recopilando servicio"
  };

  return stage ? map[stage] ?? stage.replaceAll("_", " ").toLowerCase() : "Sin etapa";
}

export function ConversationsPage() {
  const {
    filteredConversations,
    selectedConversationId,
    setSelectedConversationId,
    conversationDetailQuery,
    search,
    setSearch
  } = useConversations();

  const isMobile = useMediaQuery("(max-width: 1023px)");
  const shouldShowList = !isMobile || !selectedConversationId;
  const conversationDetail = conversationDetailQuery.data;
  const [showContactsPanel, setShowContactsPanel] = useState(false);
  const showContactsList = showContactsPanel ? "block" : "hidden";

  const activeConversation = useMemo(() => {
    if (conversationDetail) return conversationDetail;
    return filteredConversations.find((item) => item.id === selectedConversationId) ?? null;
  }, [conversationDetail, filteredConversations, selectedConversationId]);

  return (
    <Card className="h-[calc(100dvh-8rem)] overflow-hidden border shadow-[0_24px_60px_-35px_rgba(18,28,51,0.28)]">
      <div className="grid h-full grid-cols-1 lg:grid-cols-[340px_1fr]">
        {shouldShowList && (
          <div className="border-r bg-card">
            <div className="border-b p-3">
              <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar por lead, teléfono o etapa" />
            </div>
            <ScrollArea className="h-[calc(100%-4.1rem)]">
              <div className="p-2 grid gap-3">
                {filteredConversations.map((conversation) => (
                  <button
                    key={conversation.id}
                    type="button"
                    className={`w-full rounded-xl p-3 text-left transition-colors cursor-pointer ${conversation.id === selectedConversationId ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}
                    onClick={() => setSelectedConversationId(conversation.id)}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-semibold">{resolveDisplayName(conversation.fullName, conversation.leadName, conversation.channelUserId)}</p>
                      <p className="text-[11px] opacity-70">{conversation.channelProvider}</p>
                    </div>
                    <p className="truncate pt-1 text-xs opacity-75">{translateStage(conversation.stage)}</p>
                    <p className="truncate pt-1 text-xs opacity-60">{conversation.channelUserId || "Sin número"}</p>
                  </button>
                ))}
              </div>
            </ScrollArea>
          </div>
        )}

        {(!isMobile || selectedConversationId) && (
          <div className="relative grid h-full grid-rows-[auto_1fr] bg-[linear-gradient(160deg,_rgba(61,126,98,0.08),_rgba(16,46,110,0.03))]">
            <div className={`absolute z-40 h-full w-full border-r bg-card transition-colors ${showContactsList}`}>
              <div className="border-b p-3">
                <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar por lead, teléfono o etapa" />
              </div>
              <ScrollArea className="h-[calc(100%-4.1rem)]">
                <div className="p-2">
                  {filteredConversations.map((conversation) => (
                    <button
                      key={conversation.id}
                      type="button"
                      className={`w-full rounded-xl p-3 text-left transition-colors ${conversation.id === selectedConversationId ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}
                      onClick={() => {
                        setSelectedConversationId(conversation.id);
                        setShowContactsPanel(false);
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-semibold">{resolveDisplayName(conversation.fullName, conversation.leadName, conversation.channelUserId)}</p>
                        <p className="text-[11px] opacity-70">{conversation.channelProvider}</p>
                      </div>
                      <p className="truncate pt-1 text-xs opacity-75">{translateStage(conversation.stage)}</p>
                      <p className="truncate pt-1 text-xs opacity-60">{conversation.channelUserId || "Sin número"}</p>
                    </button>
                  ))}
                </div>
              </ScrollArea>
            </div>

            <header className="flex items-center gap-2 border-b bg-background/85 px-4 py-3 backdrop-blur-sm">
              {isMobile && (
                <Button size="icon" variant="outline" onClick={() => setShowContactsPanel((value) => !value)}>
                  <ArrowLeft className="size-4" />
                </Button>
              )}
              <MessageSquare className="size-4 text-muted-foreground" />
              <div>
                <p className="text-sm font-semibold text-foreground">
                  {activeConversation ? resolveDisplayName(activeConversation.fullName, activeConversation.leadName, activeConversation.channelUserId) : "Selecciona una conversación"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {activeConversation ? `${activeConversation.channelUserId || "Sin número"} · ${translateStage(activeConversation.stage)}` : "Sin etapa"}
                </p>
              </div>
            </header>

            <ScrollArea className="h-dvh w-full pb-50">
              <div className="space-y-3 p-4">
                {conversationDetailQuery.isLoading && (
                  <p className="pt-8 text-center text-sm text-muted-foreground">Cargando detalle de la conversación...</p>
                )}

                {conversationDetailQuery.isError && (
                  <p className="pt-8 text-center text-sm text-rose-600">No se pudo cargar el detalle de la conversación.</p>
                )}

                {(conversationDetail?.messages ?? []).map((message) => (
                  <ChatBubble
                    key={message.id}
                    direction={resolveMessageDirection(message)}
                    text={resolveMessageText(message)}
                    time={resolveMessageTime(message)}
                  />
                ))}

                {!conversationDetailQuery.isLoading && (conversationDetail?.messages ?? []).length === 0 && (
                  <p className="pt-8 text-center text-sm text-muted-foreground">Esta conversación aún no tiene mensajes.</p>
                )}
              </div>
            </ScrollArea>
          </div>
        )}
      </div>
    </Card>
  );
}
