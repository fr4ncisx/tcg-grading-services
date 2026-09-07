"use client";

import { useMemo, useState } from "react";
import {
  Inbox,
  Bug,
  Search,
  CheckCircle2,
  Clock,
  AlertCircle,
  XCircle,
  Copy,
  Check,
  Send,
  UserCheck,
  Globe,
  MessageSquare,
  ShieldAlert,
  Save,
  ChevronRight,
  X,
} from "lucide-react";
import type {
  ContactThread,
  ContactThreadStatus,
  ErrorReport,
  ErrorReportStatus,
} from "@/lib/data/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatDate } from "@/lib/data/format";

interface AdminMessagesTabsProps {
  initialThreads: ContactThread[];
  initialReports: ErrorReport[];
}

function getThreadBadge(status: ContactThreadStatus) {
  switch (status) {
    case "pending":
      return {
        label: "Pendiente",
        className: "bg-amber-500/15 text-amber-300 border-amber-500/30",
        icon: Clock,
      };
    case "in_progress":
      return {
        label: "En Gestión",
        className: "bg-sky-500/15 text-sky-300 border-sky-500/30",
        icon: AlertCircle,
      };
    case "resolved":
      return {
        label: "Respondido",
        className: "bg-emerald/15 text-emerald border-emerald/30",
        icon: CheckCircle2,
      };
    case "closed":
      return {
        label: "Cerrado",
        className: "bg-muted text-muted-foreground border-border",
        icon: XCircle,
      };
  }
}

function getReportBadge(status: ErrorReportStatus) {
  switch (status) {
    case "open":
      return {
        label: "Abierto",
        className: "bg-red-500/15 text-red-300 border-red-500/30",
        icon: AlertCircle,
      };
    case "investigating":
      return {
        label: "En Investigación",
        className: "bg-amber-500/15 text-amber-300 border-amber-500/30",
        icon: Clock,
      };
    case "resolved":
      return {
        label: "Resuelto",
        className: "bg-emerald/15 text-emerald border-emerald/30",
        icon: CheckCircle2,
      };
    case "dismissed":
      return {
        label: "Descartado",
        className: "bg-muted text-muted-foreground border-border",
        icon: XCircle,
      };
  }
}

export function AdminMessagesTabs({
  initialThreads,
  initialReports,
}: AdminMessagesTabsProps) {
  const [activeTab, setActiveTab] = useState<"threads" | "reports">("threads");
  const [threads, setThreads] = useState<ContactThread[]>(initialThreads);
  const [reports, setReports] = useState<ErrorReport[]>(initialReports);

  const [threadFilter, setThreadFilter] = useState<string>("all");
  const [threadQuery, setThreadQuery] = useState("");
  const [selectedThread, setSelectedThread] = useState<ContactThread | null>(
    null,
  );
  const [replyText, setReplyText] = useState("");
  const [threadAdminNotes, setThreadAdminNotes] = useState("");
  const [threadStatusTarget, setThreadStatusTarget] =
    useState<ContactThreadStatus>("resolved");
  const [isSendingReply, setIsSendingReply] = useState(false);
  const [replyFeedback, setReplyFeedback] = useState<string | null>(null);

  const [reportFilter, setReportFilter] = useState<string>("all");
  const [reportQuery, setReportQuery] = useState("");
  const [selectedReport, setSelectedReport] = useState<ErrorReport | null>(
    null,
  );
  const [reportStatusTarget, setReportStatusTarget] =
    useState<ErrorReportStatus>("open");
  const [reportAdminNotes, setReportAdminNotes] = useState("");
  const [isSavingReport, setIsSavingReport] = useState(false);
  const [copiedTicket, setCopiedTicket] = useState(false);
  const [reportFeedback, setReportFeedback] = useState<string | null>(null);

  const pendingThreadsCount = useMemo(
    () => threads.filter((t) => t.status === "pending").length,
    [threads],
  );
  const openReportsCount = useMemo(
    () => reports.filter((r) => r.status === "open").length,
    [reports],
  );

  const filteredThreads = useMemo(() => {
    return threads.filter((t) => {
      if (threadFilter !== "all" && t.status !== threadFilter) return false;
      if (threadQuery) {
        const q = threadQuery.toLowerCase();
        const matchName = t.name.toLowerCase().includes(q);
        const matchEmail = t.email.toLowerCase().includes(q);
        const matchSubject = t.subject.toLowerCase().includes(q);
        const matchId = t.id.toLowerCase().includes(q);
        if (!matchName && !matchEmail && !matchSubject && !matchId)
          return false;
      }
      return true;
    });
  }, [threads, threadFilter, threadQuery]);

  const filteredReports = useMemo(() => {
    return reports.filter((r) => {
      if (reportFilter !== "all" && r.status !== reportFilter) return false;
      if (reportQuery) {
        const q = reportQuery.toLowerCase();
        const matchTrace = r.traceId.toLowerCase().includes(q);
        const matchEmail = r.email.toLowerCase().includes(q);
        const matchDesc = r.description.toLowerCase().includes(q);
        if (!matchTrace && !matchEmail && !matchDesc) return false;
      }
      return true;
    });
  }, [reports, reportFilter, reportQuery]);

  function openThreadModal(thread: ContactThread) {
    setSelectedThread(thread);
    setReplyText("");
    setThreadAdminNotes(thread.adminNotes ?? "");
    setThreadStatusTarget(
      thread.status === "pending" ? "resolved" : thread.status,
    );
    setReplyFeedback(null);
  }

  function openReportModal(report: ErrorReport) {
    setSelectedReport(report);
    setReportStatusTarget(report.status);
    setReportAdminNotes(report.adminNotes ?? "");
    setReportFeedback(null);
    setCopiedTicket(false);
  }

  async function handleSendAdminReply(event: React.FormEvent) {
    event.preventDefault();
    if (!selectedThread || replyText.trim().length < 2) return;

    setIsSendingReply(true);
    setReplyFeedback(null);
    try {
      const res = await fetch(
        `/api/admin/messages/${selectedThread.id}/reply`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            content: replyText,
            status: threadStatusTarget,
            adminNotes: threadAdminNotes,
          }),
        },
      );

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        setReplyFeedback(data?.error ?? "Error al enviar la respuesta");
        return;
      }

      setThreads((prev) =>
        prev.map((t) => (t.id === selectedThread.id ? data.thread : t)),
      );
      setSelectedThread(data.thread);
      setReplyText("");
      setReplyFeedback("Respuesta despachada y notificada exitosamente.");
    } catch {
      setReplyFeedback("Error de comunicación con el servidor.");
    } finally {
      setIsSendingReply(false);
    }
  }

  async function handleUpdateThreadStatusOnly() {
    if (!selectedThread) return;
    setIsSendingReply(true);
    setReplyFeedback(null);
    try {
      const res = await fetch(
        `/api/admin/messages/${selectedThread.id}/status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            status: threadStatusTarget,
            adminNotes: threadAdminNotes,
          }),
        },
      );

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        setReplyFeedback(data?.error ?? "Error al actualizar el estado");
        return;
      }

      setThreads((prev) =>
        prev.map((t) => (t.id === selectedThread.id ? data.thread : t)),
      );
      setSelectedThread(data.thread);
      setReplyFeedback("Estado y notas actualizadas.");
    } catch {
      setReplyFeedback("Error de comunicación con el servidor.");
    } finally {
      setIsSendingReply(false);
    }
  }

  async function handleUpdateReport(event: React.FormEvent) {
    event.preventDefault();
    if (!selectedReport) return;

    setIsSavingReport(true);
    setReportFeedback(null);
    try {
      const res = await fetch(`/api/admin/error-reports/${selectedReport.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: reportStatusTarget,
          adminNotes: reportAdminNotes,
        }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        setReportFeedback(data?.error ?? "Error al actualizar el reporte");
        return;
      }

      setReports((prev) =>
        prev.map((r) => (r.id === selectedReport.id ? data.report : r)),
      );
      setSelectedReport(data.report);
      setReportFeedback("Reporte de fallo técnico actualizado.");
    } catch {
      setReportFeedback("Error de comunicación con el servidor.");
    } finally {
      setIsSavingReport(false);
    }
  }

  function copyTicketForEngineering(report: ErrorReport) {
    const text = [
      `### Reporte de Incidente #${report.traceId}`,
      `- **ID Interno**: ${report.id}`,
      `- **Fecha UTC**: ${report.createdAt}`,
      `- **Usuario**: ${report.email}${report.userId ? ` (UID: ${report.userId})` : " (Visitante)"}`,
      `- **Origen**: ${report.originUrl ?? "No especificado"}`,
      `- **User-Agent**: ${report.userAgent ?? "No especificado"}`,
      `- **Estado Actual**: ${report.status}`,
      "",
      "#### Descripción del Fallo:",
      report.description,
      "",
      report.adminNotes ? `#### Notas Internas:\n${report.adminNotes}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    if (typeof navigator !== "undefined") {
      navigator.clipboard.writeText(text);
      setCopiedTicket(true);
      setTimeout(() => setCopiedTicket(false), 2000);
    }
  }

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/80 pb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gold mb-2">
            <Inbox className="h-3.5 w-3.5" />
            <span>Centro de Entrada Operativa</span>
          </div>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Bandeja de Mensajes y Reportes
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
            Gestión de consultas de usuarios, visitantes externos y trazabilidad
            de fallos técnicos.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-white/10 bg-card p-1 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab("threads")}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
              activeTab === "threads"
                ? "bg-gold text-gold-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <MessageSquare className="h-4 w-4" />
            <span>Consultas de Contacto</span>
            {pendingThreadsCount > 0 && (
              <span
                className={`rounded-full px-1.5 py-0.2 font-mono text-[10px] font-extrabold ${
                  activeTab === "threads"
                    ? "bg-gold-foreground text-gold"
                    : "bg-amber-500/20 text-amber-300"
                }`}
              >
                {pendingThreadsCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("reports")}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
              activeTab === "reports"
                ? "bg-gold text-gold-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Bug className="h-4 w-4" />
            <span>Reportes de Errores</span>
            {openReportsCount > 0 && (
              <span
                className={`rounded-full px-1.5 py-0.2 font-mono text-[10px] font-extrabold ${
                  activeTab === "reports"
                    ? "bg-gold-foreground text-gold"
                    : "bg-red-500/20 text-red-300"
                }`}
              >
                {openReportsCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {activeTab === "threads" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                value={threadQuery}
                onChange={(e) => setThreadQuery(e.target.value)}
                placeholder="Buscar por nombre, correo, asunto…"
                className="pl-9 text-xs"
              />
            </div>

            <div className="flex gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
              {[
                { id: "all", label: "Todos" },
                { id: "pending", label: "Pendientes" },
                { id: "in_progress", label: "En Gestión" },
                { id: "resolved", label: "Respondidos" },
                { id: "closed", label: "Cerrados" },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setThreadFilter(f.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all shrink-0 cursor-pointer ${
                    threadFilter === f.id
                      ? "bg-white/10 text-foreground border border-white/20"
                      : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-border/80 bg-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-border/80 bg-muted/30 text-muted-foreground uppercase text-[10px] tracking-wider font-bold">
                    <th className="p-3.5">Ticket</th>
                    <th className="p-3.5">Remitente</th>
                    <th className="p-3.5">Tipo</th>
                    <th className="p-3.5">Asunto</th>
                    <th className="p-3.5">Estado</th>
                    <th className="p-3.5">Actualizado</th>
                    <th className="p-3.5 text-right">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {filteredThreads.length === 0 ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="p-8 text-center text-muted-foreground"
                      >
                        No se encontraron consultas con los filtros
                        seleccionados.
                      </td>
                    </tr>
                  ) : (
                    filteredThreads.map((t) => {
                      const badge = getThreadBadge(t.status);
                      const BadgeIcon = badge.icon;
                      const isClient = Boolean(t.userId);

                      return (
                        <tr
                          key={t.id}
                          className="hover:bg-white/2 transition-colors cursor-pointer"
                          onClick={() => openThreadModal(t)}
                        >
                          <td className="p-3.5 font-mono font-bold text-muted-foreground">
                            #{t.id}
                          </td>
                          <td className="p-3.5">
                            <div className="font-bold text-foreground">
                              {t.name}
                            </div>
                            <div className="text-[11px] text-muted-foreground font-mono">
                              {t.email}
                            </div>
                          </td>
                          <td className="p-3.5">
                            <span
                              className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-bold ${
                                isClient
                                  ? "bg-gold/15 text-gold border border-gold/30"
                                  : "bg-muted text-muted-foreground border border-border"
                              }`}
                            >
                              {isClient ? (
                                <>
                                  <UserCheck className="h-3 w-3" />
                                  <span>Cliente</span>
                                </>
                              ) : (
                                <>
                                  <Globe className="h-3 w-3" />
                                  <span>Visitante</span>
                                </>
                              )}
                            </span>
                          </td>
                          <td className="p-3.5 max-w-xs">
                            <div className="font-semibold text-foreground truncate">
                              {t.subject}
                            </div>
                            <div className="text-[11px] text-muted-foreground truncate">
                              {t.messages[t.messages.length - 1]?.content}
                            </div>
                          </td>
                          <td className="p-3.5">
                            <span
                              className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-bold ${badge.className}`}
                            >
                              <BadgeIcon className="h-3 w-3" />
                              <span>{badge.label}</span>
                            </span>
                          </td>
                          <td className="p-3.5 tabular-nums font-mono text-[11px] text-muted-foreground">
                            {formatDate(t.updatedAt)}
                          </td>
                          <td className="p-3.5 text-right">
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-7 text-xs gap-1"
                              onClick={(e) => {
                                e.stopPropagation();
                                openThreadModal(t);
                              }}
                            >
                              <span>Atender</span>
                              <ChevronRight className="h-3 w-3" />
                            </Button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === "reports" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                value={reportQuery}
                onChange={(e) => setReportQuery(e.target.value)}
                placeholder="Buscar por Trace ID, correo o detalle…"
                className="pl-9 text-xs"
              />
            </div>

            <div className="flex gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
              {[
                { id: "all", label: "Todos" },
                { id: "open", label: "Abiertos" },
                { id: "investigating", label: "En Investigación" },
                { id: "resolved", label: "Resueltos" },
                { id: "dismissed", label: "Descartados" },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setReportFilter(f.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all shrink-0 cursor-pointer ${
                    reportFilter === f.id
                      ? "bg-white/10 text-foreground border border-white/20"
                      : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-border/80 bg-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-border/80 bg-muted/30 text-muted-foreground uppercase text-[10px] tracking-wider font-bold">
                    <th className="p-3.5">Trace ID</th>
                    <th className="p-3.5">Reportante</th>
                    <th className="p-3.5">Descripción del Fallo</th>
                    <th className="p-3.5">Origen</th>
                    <th className="p-3.5">Estado</th>
                    <th className="p-3.5">Fecha</th>
                    <th className="p-3.5 text-right">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {filteredReports.length === 0 ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="p-8 text-center text-muted-foreground"
                      >
                        No se encontraron reportes técnicos con los filtros
                        seleccionados.
                      </td>
                    </tr>
                  ) : (
                    filteredReports.map((r) => {
                      const badge = getReportBadge(r.status);
                      const BadgeIcon = badge.icon;

                      return (
                        <tr
                          key={r.id}
                          className="hover:bg-white/2 transition-colors cursor-pointer"
                          onClick={() => openReportModal(r)}
                        >
                          <td className="p-3.5 font-mono font-bold text-gold">
                            {r.traceId}
                          </td>
                          <td className="p-3.5 font-mono text-[11px] text-foreground">
                            {r.email}
                          </td>
                          <td className="p-3.5 max-w-xs truncate text-muted-foreground">
                            {r.description}
                          </td>
                          <td className="p-3.5 font-mono text-[10px] text-muted-foreground/80 max-w-35 truncate">
                            {r.originUrl ?? "—"}
                          </td>
                          <td className="p-3.5">
                            <span
                              className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-bold ${badge.className}`}
                            >
                              <BadgeIcon className="h-3 w-3" />
                              <span>{badge.label}</span>
                            </span>
                          </td>
                          <td className="p-3.5 tabular-nums font-mono text-[11px] text-muted-foreground">
                            {formatDate(r.createdAt)}
                          </td>
                          <td className="p-3.5 text-right">
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-7 text-xs gap-1"
                              onClick={(e) => {
                                e.stopPropagation();
                                openReportModal(r);
                              }}
                            >
                              <span>Inspeccionar</span>
                              <ChevronRight className="h-3 w-3" />
                            </Button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {selectedThread && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-3xl rounded-2xl border border-white/10 bg-card p-6 shadow-2xl flex flex-col max-h-[90vh] overflow-hidden space-y-4">
            <div className="flex items-start justify-between border-b border-border/80 pb-4">
              <div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-mono font-bold text-gold">
                    #{selectedThread.id}
                  </span>
                  <span>•</span>
                  <span className="text-muted-foreground uppercase font-semibold">
                    {selectedThread.topic}
                  </span>
                  <span>•</span>
                  <span className="text-muted-foreground">
                    {selectedThread.name} ({selectedThread.email})
                  </span>
                </div>
                <h2 className="mt-1 text-lg font-bold text-foreground">
                  {selectedThread.subject}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedThread(null)}
                className="p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-white/10 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 p-2 bg-muted/20 rounded-xl border border-border/60 max-h-64">
              {selectedThread.messages.map((m) => {
                const isAdmin = m.senderRole === "admin";
                return (
                  <div
                    key={m.id}
                    className={`p-3 rounded-xl text-xs space-y-1 ${
                      isAdmin
                        ? "bg-gold/10 border border-gold/30 ml-4"
                        : "bg-card border border-border/80 mr-4"
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                      <span className="font-bold text-foreground">
                        {m.senderName} (
                        {isAdmin ? "Soporte Oficial" : "Remitente"})
                      </span>
                      <span className="tabular-nums font-mono">
                        {formatDate(m.createdAt)}
                      </span>
                    </div>
                    <p className="text-foreground whitespace-pre-line leading-relaxed">
                      {m.content}
                    </p>
                  </div>
                );
              })}
            </div>

            <form onSubmit={handleSendAdminReply} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-foreground block mb-1">
                  Redactar Respuesta Oficial (Se despachará por correo
                  electrónico
                  {selectedThread.userId ? " y se notificará en su panel" : ""})
                </label>
                <textarea
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Escribe la respuesta oficial que recibirá el consultante…"
                  rows={3}
                  className="w-full rounded-xl border border-input bg-background p-3 text-xs outline-none focus-visible:ring-2 focus-visible:ring-primary"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold text-foreground block mb-1">
                    Cambiar Estado
                  </label>
                  <select
                    value={threadStatusTarget}
                    onChange={(e) =>
                      setThreadStatusTarget(
                        e.target.value as ContactThreadStatus,
                      )
                    }
                    className="h-9 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none"
                  >
                    <option value="pending">Pendiente</option>
                    <option value="in_progress">En Gestión</option>
                    <option value="resolved">Respondido / Resuelto</option>
                    <option value="closed">Cerrado</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-foreground block mb-1">
                    Notas Internas de Administración (Privadas)
                  </label>
                  <Input
                    value={threadAdminNotes}
                    onChange={(e) => setThreadAdminNotes(e.target.value)}
                    placeholder="Comentarios internos no visibles para el cliente…"
                    className="h-9 text-xs"
                  />
                </div>
              </div>

              {replyFeedback && (
                <p className="text-xs font-semibold text-gold">
                  {replyFeedback}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border/80">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isSendingReply}
                  onClick={handleUpdateThreadStatusOnly}
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>Guardar Estado y Notas</span>
                </Button>

                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedThread(null)}
                  >
                    Cerrar
                  </Button>
                  <Button
                    type="submit"
                    size="sm"
                    disabled={isSendingReply || replyText.trim().length < 2}
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>
                      {isSendingReply
                        ? "Despachando…"
                        : "Enviar Respuesta Oficial"}
                    </span>
                  </Button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-2xl rounded-2xl border border-white/10 bg-card p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-border/80 pb-4">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-destructive mb-1">
                  <ShieldAlert className="h-3.5 w-3.5" />
                  <span>Reporte de Incidente</span>
                </div>
                <h2 className="text-lg font-bold font-mono text-gold">
                  Trace ID: {selectedReport.traceId}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedReport(null)}
                className="p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-white/10 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 text-xs bg-muted/20 p-4 rounded-xl border border-border/60">
              <div>
                <span className="text-muted-foreground block text-[10px] uppercase font-bold">
                  Correo Electrónico
                </span>
                <span className="font-mono text-foreground font-semibold">
                  {selectedReport.email}
                </span>
              </div>
              <div>
                <span className="text-muted-foreground block text-[10px] uppercase font-bold">
                  Fecha de Registro
                </span>
                <span className="font-mono tabular-nums text-foreground">
                  {formatDate(selectedReport.createdAt)}
                </span>
              </div>
              <div className="sm:col-span-2">
                <span className="text-muted-foreground block text-[10px] uppercase font-bold">
                  URL de Origen
                </span>
                <span className="font-mono text-foreground break-all">
                  {selectedReport.originUrl ?? "No especificada"}
                </span>
              </div>
              <div className="sm:col-span-2">
                <span className="text-muted-foreground block text-[10px] uppercase font-bold">
                  User-Agent del Cliente
                </span>
                <span className="font-mono text-[11px] text-muted-foreground break-all">
                  {selectedReport.userAgent ?? "No especificado"}
                </span>
              </div>
            </div>

            <div>
              <span className="text-xs font-bold text-foreground block mb-1">
                Descripción reportada por el usuario / QA:
              </span>
              <div className="rounded-xl border border-border/80 bg-background p-3.5 text-xs text-foreground whitespace-pre-line leading-relaxed">
                {selectedReport.description}
              </div>
            </div>

            <form onSubmit={handleUpdateReport} className="space-y-3 pt-2">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold text-foreground block mb-1">
                    Estado del Incidente
                  </label>
                  <select
                    value={reportStatusTarget}
                    onChange={(e) =>
                      setReportStatusTarget(e.target.value as ErrorReportStatus)
                    }
                    className="h-9 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none"
                  >
                    <option value="open">Abierto (Sin atender)</option>
                    <option value="investigating">En Investigación</option>
                    <option value="resolved">Resuelto / Corregido</option>
                    <option value="dismissed">Descartado</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-foreground block mb-1">
                    Notas Técnicas / Commit / Fix
                  </label>
                  <Input
                    value={reportAdminNotes}
                    onChange={(e) => setReportAdminNotes(e.target.value)}
                    placeholder="Ej. Corregido en commit #4f8a1…"
                    className="h-9 text-xs"
                  />
                </div>
              </div>

              {reportFeedback && (
                <p className="text-xs font-semibold text-gold">
                  {reportFeedback}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-border/80">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => copyTicketForEngineering(selectedReport)}
                >
                  {copiedTicket ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald" />
                      <span className="text-emerald">Ticket Copiado</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copiar Ticket para Ingeniería</span>
                    </>
                  )}
                </Button>

                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedReport(null)}
                  >
                    Cerrar
                  </Button>
                  <Button type="submit" size="sm" disabled={isSavingReport}>
                    <Save className="h-3.5 w-3.5" />
                    <span>
                      {isSavingReport ? "Guardando…" : "Actualizar Reporte"}
                    </span>
                  </Button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
