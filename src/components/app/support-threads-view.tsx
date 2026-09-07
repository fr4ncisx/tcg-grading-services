"use client";

import { useState } from "react";
import Link from "next/link";
import {
  LifeBuoy,
  MessageSquare,
  Send,
  CheckCircle2,
  Clock,
  AlertCircle,
  PlusCircle,
  ShieldCheck,
  User,
} from "lucide-react";
import type { ContactThread, ContactThreadStatus } from "@/lib/data/types";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/data/format";

interface SupportThreadsViewProps {
  initialThreads: ContactThread[];
  activeThreadId?: string;
}

function getStatusBadge(status: ContactThreadStatus) {
  switch (status) {
    case "pending":
      return {
        label: "Pendiente",
        className: "bg-amber-500/10 text-amber-400 border-amber-500/30",
        icon: Clock,
      };
    case "in_progress":
      return {
        label: "En Gestión",
        className: "bg-sky-500/10 text-sky-400 border-sky-500/30",
        icon: AlertCircle,
      };
    case "resolved":
      return {
        label: "Respondido",
        className: "bg-emerald/10 text-emerald border-emerald/30",
        icon: CheckCircle2,
      };
    case "closed":
      return {
        label: "Cerrado",
        className: "bg-muted text-muted-foreground border-border",
        icon: CheckCircle2,
      };
  }
}

export function SupportThreadsView({
  initialThreads,
  activeThreadId,
}: SupportThreadsViewProps) {
  const [threads, setThreads] = useState<ContactThread[]>(initialThreads);
  const [selectedId, setSelectedId] = useState<string>(
    activeThreadId && threads.some((t) => t.id === activeThreadId)
      ? activeThreadId
      : (threads[0]?.id ?? ""),
  );
  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedThread = threads.find((t) => t.id === selectedId);

  async function handleSendReply(event: React.FormEvent) {
    event.preventDefault();
    if (!selectedThread || replyText.trim().length < 2) return;

    setSending(true);
    setError(null);
    try {
      const res = await fetch(`/api/contact/${selectedThread.id}/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: replyText }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        setError(data?.error ?? "No se pudo enviar la respuesta");
        return;
      }

      setThreads((prev) =>
        prev.map((t) => (t.id === selectedThread.id ? data.thread : t)),
      );
      setReplyText("");
    } catch {
      setError("Error de comunicación al enviar la respuesta.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/80 pb-6">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gold mb-1">
            <LifeBuoy className="h-3.5 w-3.5" />
            <span>Mesa de Ayuda</span>
          </div>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Soporte y Consultas Oficiales
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
            Comunícate directamente con los especialistas de Royal Mint
            Certification y realiza seguimiento de tus consultas.
          </p>
        </div>

        <Link
          href="/contact"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-gold px-4 text-xs font-bold uppercase tracking-wider text-gold-foreground hover:bg-gold/90 transition-all cursor-pointer shrink-0"
        >
          <PlusCircle className="h-4 w-4" />
          <span>Nueva Consulta</span>
        </Link>
      </div>

      {threads.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/50 p-12 text-center space-y-4">
          <MessageSquare className="mx-auto h-12 w-12 text-muted-foreground/50" />
          <h2 className="font-heading text-lg font-bold text-foreground">
            No tienes consultas registradas
          </h2>
          <p className="mx-auto max-w-sm text-xs text-muted-foreground leading-relaxed">
            Si tienes dudas sobre tus envíos, certificados o servicios de
            graduación, inicia una consulta con nuestro equipo técnico.
          </p>
          <div className="pt-2">
            <Link
              href="/contact"
              className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-gold px-4 text-xs font-bold uppercase text-gold-foreground hover:bg-gold/90 transition-all"
            >
              Iniciar Consulta
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-5 xl:col-span-4">
            <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
              Tus Tickets ({threads.length})
            </span>

            <div className="space-y-2">
              {threads.map((thread) => {
                const isSelected = thread.id === selectedId;
                const badge = getStatusBadge(thread.status);
                const BadgeIcon = badge.icon;
                const lastMsg = thread.messages[thread.messages.length - 1];

                return (
                  <button
                    key={thread.id}
                    type="button"
                    onClick={() => setSelectedId(thread.id)}
                    className={`w-full text-left p-4 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? "bg-gold/10 border-gold/40 shadow-xs"
                        : "bg-card hover:bg-muted/40 border-border/80"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="font-mono text-xs font-bold text-gold">
                        #{thread.id}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded border ${badge.className}`}
                      >
                        <BadgeIcon className="h-3 w-3" />
                        <span>{badge.label}</span>
                      </span>
                    </div>

                    <h3 className="font-semibold text-sm text-foreground line-clamp-1">
                      {thread.subject}
                    </h3>

                    {lastMsg && (
                      <p className="text-xs text-muted-foreground line-clamp-2 mt-1">
                        {lastMsg.content}
                      </p>
                    )}

                    <div className="flex items-center justify-between text-[11px] text-muted-foreground/70 mt-3 pt-2 border-t border-border/40">
                      <span className="uppercase tracking-wider font-semibold">
                        {thread.topic}
                      </span>
                      <span className="tabular-nums font-mono">
                        {formatDate(thread.updatedAt)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-7 xl:col-span-8">
            {selectedThread ? (
              <div className="rounded-2xl border border-border/80 bg-card overflow-hidden shadow-sm flex flex-col min-h-125">
                <div className="border-b border-border/80 p-4 sm:p-5 bg-muted/20 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-gold">
                        #{selectedThread.id}
                      </span>
                      <span className="text-xs text-muted-foreground">•</span>
                      <span className="text-xs uppercase tracking-wider font-semibold text-muted-foreground">
                        {selectedThread.topic}
                      </span>
                    </div>
                    <h2 className="mt-1 text-base sm:text-lg font-bold text-foreground">
                      {selectedThread.subject}
                    </h2>
                  </div>

                  <div className="flex items-center gap-2">
                    {(() => {
                      const badge = getStatusBadge(selectedThread.status);
                      const BadgeIcon = badge.icon;
                      return (
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1 text-xs font-bold ${badge.className}`}
                        >
                          <BadgeIcon className="h-3.5 w-3.5" />
                          <span>{badge.label}</span>
                        </span>
                      );
                    })()}
                  </div>
                </div>

                <div className="flex-1 p-4 sm:p-6 space-y-4 overflow-y-auto max-h-125">
                  {selectedThread.messages.map((msg) => {
                    const isAdmin = msg.senderRole === "admin";

                    return (
                      <div
                        key={msg.id}
                        className={`flex gap-3 max-w-[85%] ${
                          isAdmin ? "mr-auto" : "ml-auto flex-row-reverse"
                        }`}
                      >
                        <div
                          className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold ${
                            isAdmin
                              ? "bg-gold text-gold-foreground"
                              : "bg-white/10 text-foreground"
                          }`}
                        >
                          {isAdmin ? (
                            <ShieldCheck className="h-4 w-4" />
                          ) : (
                            <User className="h-4 w-4" />
                          )}
                        </div>

                        <div className="space-y-1">
                          <div
                            className={`flex items-center gap-2 text-[11px] text-muted-foreground ${
                              isAdmin ? "justify-start" : "justify-end"
                            }`}
                          >
                            <span className="font-semibold text-foreground">
                              {isAdmin ? "Equipo Oficial" : "Tú"}
                            </span>
                            <span>•</span>
                            <span className="tabular-nums font-mono">
                              {formatDate(msg.createdAt)}
                            </span>
                          </div>

                          <div
                            className={`p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                              isAdmin
                                ? "bg-muted/60 border border-border/80 text-foreground rounded-tl-sm"
                                : "bg-gold/15 border border-gold/30 text-foreground rounded-tr-sm"
                            }`}
                          >
                            <p className="whitespace-pre-line">{msg.content}</p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="border-t border-border/80 p-4 sm:p-5 bg-background/50">
                  {selectedThread.status === "closed" ? (
                    <p className="text-center text-xs text-muted-foreground py-2">
                      Esta consulta se encuentra cerrada. Si requieres nueva
                      asistencia, inicia una nueva consulta.
                    </p>
                  ) : (
                    <form onSubmit={handleSendReply} className="space-y-3">
                      <textarea
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder="Escribe tu respuesta o antecedentes adicionales para el equipo técnico…"
                        rows={3}
                        required
                        className="w-full rounded-xl border border-input bg-card p-3 text-xs sm:text-sm shadow-2xs outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      />

                      {error && (
                        <p className="text-xs font-medium text-destructive">
                          {error}
                        </p>
                      )}

                      <div className="flex justify-end">
                        <Button
                          type="submit"
                          disabled={sending || replyText.trim().length < 2}
                          className="cursor-pointer"
                        >
                          {sending ? (
                            "Transmitiendo…"
                          ) : (
                            <>
                              <Send className="h-3.5 w-3.5" />
                              <span>Enviar Respuesta</span>
                            </>
                          )}
                        </Button>
                      </div>
                    </form>
                  )}
                </div>
              </div>
            ) : (
              <div className="h-full flex items-center justify-center p-12 border border-dashed rounded-2xl text-center text-muted-foreground text-xs">
                Selecciona una consulta para ver la conversación
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
