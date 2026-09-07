"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ExternalLink,
  Flame,
  Layers,
  Microscope,
  PackageCheck,
  Send,
  ShieldCheck,
  MessageSquare,
  User,
  CheckCircle2,
} from "lucide-react";
import type { GradingRequest } from "@/lib/data/types";
import { effectiveStatus } from "@/lib/data/status";
import { formatDate } from "@/lib/data/format";
import { ConfirmPaymentModal } from "@/components/app/confirm-payment-modal";
import { cn } from "@/lib/utils";

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="2"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

interface AdminKanbanProps {
  requests: GradingRequest[];
  graders: Array<{ id: number; name: string }>;
}

const COLUMNS = [
  {
    id: "draft",
    title: "0. Pendiente Pago",
    icon: Layers,
    color: "border-orange-500/40 bg-orange-950/20 text-orange-400",
  },
  {
    id: "received",
    title: "1. Recepción Física",
    icon: PackageCheck,
    color: "border-blue-500/40 bg-blue-950/20 text-blue-400",
  },
  {
    id: "in_progress",
    title: "2. Graduación Óptica",
    icon: Microscope,
    color: "border-gold/40 bg-amber-950/20 text-gold",
  },
  {
    id: "completed",
    title: "3. Sellado",
    icon: ShieldCheck,
    color: "border-purple-500/40 bg-purple-950/20 text-purple-400",
  },
  {
    id: "shipped_delivered",
    title: "4. Despacho / Entregada",
    icon: Send,
    color: "border-emerald/40 bg-emerald-950/20 text-emerald",
  },
] as const;

export function AdminKanban({ requests }: AdminKanbanProps) {
  const router = useRouter();
  const [filterSla, setFilterSla] = useState<string>("all");
  const [selectedReqForPayment, setSelectedReqForPayment] =
    useState<GradingRequest | null>(null);

  const normalizedRequests = requests.map((r) => {
    const status = effectiveStatus(r);
    let columnId:
      "draft" | "received" | "in_progress" | "completed" | "shipped_delivered" =
      "draft";
    if (status === "draft") columnId = "draft";
    else if (status === "paid" || status === "received") columnId = "received";
    else if (status === "in_progress") columnId = "in_progress";
    else if (status === "completed") columnId = "completed";
    else columnId = "shipped_delivered";

    return { ...r, effectiveStatus: status, columnId };
  });

  const filtered = normalizedRequests.filter((r) => {
    if (filterSla === "all") return true;
    if (filterSla === "express") return r.serviceId === 3 || r.serviceId === 2;
    if (filterSla === "standard") return r.serviceId === 1;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-border/80 bg-background/80 p-4 text-xs">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-gold" />
          <span className="font-bold text-foreground uppercase tracking-wider">
            Flujo de Producción del Laboratorio ({filtered.length} órdenes)
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-muted-foreground font-bold">
            Prioridad SLA:
          </span>
          {[
            { id: "all", label: "Todas" },
            { id: "express", label: "Express / Priority" },
            { id: "standard", label: "Estándar" },
          ].map((sla) => (
            <button
              key={sla.id}
              type="button"
              onClick={() => setFilterSla(sla.id)}
              className={cn(
                "rounded-lg px-3 py-1.5 transition-colors cursor-pointer",
                filterSla === sla.id
                  ? "bg-gold text-gold-foreground font-bold"
                  : "bg-card text-muted-foreground hover:text-foreground",
              )}
            >
              {sla.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {COLUMNS.map((col) => {
          const colRequests = filtered.filter((r) => r.columnId === col.id);
          const Icon = col.icon;

          return (
            <div
              key={col.id}
              className="rounded-2xl border border-border/80 bg-background/60 p-4 space-y-3 flex flex-col"
            >
              <div className="flex items-center justify-between border-b border-border/60 pb-2.5">
                <div className="flex items-center gap-2">
                  <div className={cn("p-1.5 rounded-lg border", col.color)}>
                    <Icon className="h-3.5 w-3.5" />
                  </div>
                  <span className="font-bold text-foreground text-xs">
                    {col.title}
                  </span>
                </div>
                <span className="rounded-full bg-card border border-border/40 px-2 py-0.5 text-[10px] font-bold text-muted-foreground">
                  {colRequests.length}
                </span>
              </div>

              <div className="space-y-3 flex-1 overflow-y-auto max-h-150 pr-0.5">
                {colRequests.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-border/60 p-6 text-center text-[11px] text-muted-foreground">
                    Sin órdenes en esta etapa
                  </div>
                ) : (
                  colRequests.map((req) => {
                    const isExpress = req.serviceId === 3;
                    const isPriority = req.serviceId === 2;
                    const totalCards = req.cardEntries.reduce(
                      (acc, c) => acc + c.quantity,
                      0,
                    );

                    return (
                      <div
                        key={req.id}
                        className="rounded-xl border border-border/80 bg-card/80 p-3.5 space-y-2.5 transition-all hover:border-gold/40 shadow-xs text-xs"
                      >
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="font-bold text-foreground font-mono">
                            {req.trackingNumber}
                          </span>
                          <div className="flex items-center gap-1">
                            {req.clientInfo && (
                              <span
                                className={cn(
                                  "inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase",
                                  req.clientInfo.channel === "whatsapp" &&
                                    "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30",
                                  req.clientInfo.channel === "instagram" &&
                                    "bg-pink-500/10 text-pink-400 border border-pink-500/30",
                                  req.clientInfo.channel === "counter" &&
                                    "bg-gold/10 text-gold border border-gold/30",
                                  req.clientInfo.channel === "other" &&
                                    "bg-blue-500/10 text-blue-400 border border-blue-500/30",
                                )}
                              >
                                {req.clientInfo.channel === "whatsapp" && (
                                  <MessageSquare className="h-2.5 w-2.5" />
                                )}
                                {req.clientInfo.channel === "instagram" && (
                                  <InstagramIcon className="h-2.5 w-2.5" />
                                )}
                                {req.clientInfo.channel === "counter" && (
                                  <User className="h-2.5 w-2.5" />
                                )}
                                <span>{req.clientInfo.channel}</span>
                              </span>
                            )}
                            {isExpress ? (
                              <span className="flex items-center gap-0.5 rounded-md border border-gold/40 bg-gold/10 px-1.5 py-0.5 text-[9px] font-bold text-gold">
                                <Flame className="h-2.5 w-2.5" />
                                Express
                              </span>
                            ) : isPriority ? (
                              <span className="rounded-md border border-blue-500/40 bg-blue-500/10 px-1.5 py-0.5 text-[9px] font-bold text-blue-300">
                                Priority
                              </span>
                            ) : null}
                          </div>
                        </div>

                        {req.clientInfo && (
                          <div className="rounded-lg bg-white/2 border border-white/8 p-1.5 text-[10px] space-y-0.5">
                            <p className="font-semibold text-foreground truncate">
                              {req.clientInfo.name}
                            </p>
                            <p className="text-muted-foreground truncate">
                              {req.clientInfo.phone}{" "}
                              {req.clientInfo.instagram
                                ? `· ${req.clientInfo.instagram}`
                                : ""}
                            </p>
                          </div>
                        )}

                        <div className="space-y-0.5 text-[11px] text-muted-foreground">
                          <p className="truncate font-semibold text-foreground">
                            {req.cardEntries[0]?.game ?? "TCG"} · {totalCards}{" "}
                            pieza(s)
                          </p>
                          <p className="text-[10px]">
                            Creado: {formatDate(req.createdAt)}
                          </p>
                        </div>

                        <div className="flex items-center justify-between border-t border-border/40 pt-2 text-[10px]">
                          <span className="text-muted-foreground">
                            Etapa:{" "}
                            <strong className="text-foreground uppercase">
                              {req.effectiveStatus}
                            </strong>
                          </span>
                          {req.effectiveStatus === "draft" ? (
                            <button
                              type="button"
                              onClick={() => setSelectedReqForPayment(req)}
                              className="inline-flex items-center gap-1 bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25 border border-emerald-500/30 px-2 py-1 rounded-lg font-bold transition-all cursor-pointer"
                            >
                              <CheckCircle2 className="h-3 w-3" />
                              <span>Confirmar Pago</span>
                            </button>
                          ) : (
                            <Link
                              href={`/dashboard/requests/${req.id.replace(/\D/g, "")}`}
                              className="inline-flex items-center gap-1 text-gold hover:underline font-bold"
                            >
                              <span>Ver</span>
                              <ExternalLink className="h-2.5 w-2.5" />
                            </Link>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      {selectedReqForPayment && (
        <ConfirmPaymentModal
          open={Boolean(selectedReqForPayment)}
          onOpenChange={(open) => {
            if (!open) setSelectedReqForPayment(null);
          }}
          requestId={selectedReqForPayment.id}
          trackingNumber={selectedReqForPayment.trackingNumber}
          clientName={selectedReqForPayment.clientInfo?.name}
          total={selectedReqForPayment.total}
          onSuccess={() => {
            router.refresh();
          }}
        />
      )}
    </div>
  );
}
