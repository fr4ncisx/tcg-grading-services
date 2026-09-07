"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRightLeft,
  CheckCircle2,
  Clock,
  Layers,
  Phone,
  RefreshCw,
  Search,
  ShieldCheck,
  User,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import type { GradingRequest } from "@/lib/data/types";
import { formatARS, formatDate } from "@/lib/data/format";
import { getTransferUrgency } from "@/lib/data/business-hours";
import { ConfirmPaymentModal } from "@/components/app/confirm-payment-modal";
import { cn } from "@/lib/utils";

interface TransfersViewProps {
  initialOrders: GradingRequest[];
}

export function TransfersView({ initialOrders }: TransfersViewProps) {
  const router = useRouter();
  const [orders, setOrders] = useState<GradingRequest[]>(initialOrders);
  const [search, setSearch] = useState("");
  const [filterLevel, setFilterLevel] = useState<string>("all");
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const [selectedForOtp, setSelectedForOtp] = useState<GradingRequest | null>(
    null,
  );
  const [otpModalOpen, setOtpModalOpen] = useState(false);

  const filteredOrders = orders.filter((order) => {
    const term = search.toLowerCase().trim();
    const matchesSearch =
      !term ||
      order.trackingNumber.toLowerCase().includes(term) ||
      order.id.toLowerCase().includes(term) ||
      (order.clientInfo?.name &&
        order.clientInfo.name.toLowerCase().includes(term)) ||
      (order.clientInfo?.phone && order.clientInfo.phone.includes(term));

    if (!matchesSearch) return false;

    if (filterLevel !== "all" && order.transferExpiresAt) {
      const urgency = getTransferUrgency(order.transferExpiresAt);
      if (urgency.level !== filterLevel) return false;
    }

    return true;
  });

  async function handleCancelOrder(order: GradingRequest) {
    if (
      !confirm(
        `¿Rechazar el pedido ${order.trackingNumber} y liberar de inmediato los graded cases retenidos?`,
      )
    ) {
      return;
    }

    setCancellingId(order.id);
    try {
      const res = await fetch("/api/admin/orders/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requestId: order.id,
          reason: "Rechazo de transferencia bancaria por administrador",
        }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success(
          `Pedido ${order.trackingNumber} cancelado. Graded cases liberados.`,
        );
        setOrders((prev) => prev.filter((o) => o.id !== order.id));
        router.refresh();
      } else {
        toast.error(data.error ?? "No se pudo cancelar el pedido");
      }
    } catch {
      toast.error("Error de conexión al cancelar pedido");
    } finally {
      setCancellingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2.5 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            <ArrowRightLeft className="h-6 w-6 text-gold" aria-hidden />
            Verificación de Transferencias Bancarias
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Cola priorizada de órdenes por transferencia con ventana de 48 hs
            hábiles y semáforo cromático de vencimiento.
          </p>
        </div>

        <button
          type="button"
          onClick={() => router.refresh()}
          className="inline-flex h-9 items-center gap-1.5 self-start rounded-lg border border-white/10 bg-white/5 px-3 text-xs font-semibold text-foreground hover:bg-white/10 transition-colors cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Actualizar</span>
        </button>
      </div>

      <div className="rounded-xl border border-white/10 bg-card p-4 space-y-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
          Semáforo Cromático de Plazo de 48hs Hábiles:
        </span>
        <div className="flex flex-wrap gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 rounded-md border border-red-500/30 bg-red-500/15 px-2.5 py-1 font-semibold text-red-300">
            Crítico (&lt; 8h)
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-md border border-orange-500/30 bg-orange-500/15 px-2.5 py-1 font-semibold text-orange-300">
            Urgente (8–16h)
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-md border border-yellow-500/30 bg-yellow-500/15 px-2.5 py-1 font-semibold text-yellow-300">
            Atención (16–28h)
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-md border border-lime-500/30 bg-lime-500/15 px-2.5 py-1 font-semibold text-lime-300">
            Moderado (28–38h)
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-1 font-semibold text-emerald-300">
            Holgado (&gt; 38h)
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Buscar por seguimiento, cliente o teléfono…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-10 w-full rounded-lg border border-white/10 bg-background pl-9 pr-3 text-xs text-foreground outline-none focus:border-gold"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto text-xs">
          {[
            { id: "all", label: "Todas" },
            { id: "critical", label: "Críticas" },
            { id: "high", label: "Urgentes" },
            { id: "medium", label: "Atención" },
            { id: "safe", label: "Holgadas" },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilterLevel(f.id)}
              className={cn(
                "whitespace-nowrap rounded-lg px-3 py-1.5 font-medium transition-colors cursor-pointer",
                filterLevel === f.id
                  ? "bg-gold text-gold-foreground font-bold"
                  : "border border-white/10 bg-white/5 text-muted-foreground hover:text-foreground",
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {filteredOrders.length === 0 ? (
        <div className="rounded-xl border border-white/10 bg-card p-12 text-center space-y-3">
          <CheckCircle2 className="mx-auto h-8 w-8 text-emerald" />
          <h2 className="font-heading text-lg font-bold text-foreground">
            No hay transferencias pendientes
          </h2>
          <p className="text-xs text-muted-foreground max-w-md mx-auto">
            Todas las transferencias registradas han sido verificadas con OTP o
            canceladas.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredOrders.map((order) => {
            const urgency = order.transferExpiresAt
              ? getTransferUrgency(order.transferExpiresAt)
              : null;
            const cardQty =
              order.items?.reduce((sum, i) => sum + i.quantity, 0) ||
              order.cardEntries?.reduce((sum, i) => sum + i.quantity, 0) ||
              1;

            return (
              <div
                key={order.id}
                className={cn(
                  "rounded-xl border p-4 transition-all space-y-3",
                  urgency ? urgency.rowClass : "border-white/10 bg-card",
                )}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-sm font-bold text-foreground">
                        {order.trackingNumber}
                      </span>
                      {order.clientInfo?.channel && (
                        <span className="rounded-md bg-white/10 px-2 py-0.5 text-[10px] font-bold uppercase text-foreground">
                          {order.clientInfo.channel}
                        </span>
                      )}
                      {urgency && (
                        <span
                          className={cn(
                            "rounded-md px-2.5 py-0.5 text-[11px] font-bold flex items-center gap-1.5",
                            urgency.badgeClass,
                          )}
                        >
                          <Clock className="h-3 w-3" />
                          <span>
                            {urgency.label}: {urgency.formattedTime}
                          </span>
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Emisión: {formatDate(order.createdAt)}
                    </p>
                  </div>

                  <div className="flex items-center gap-4 sm:text-right">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-muted-foreground block">
                        Total a Confirmar
                      </span>
                      <span className="font-heading text-lg font-extrabold tabular-nums text-gold">
                        {formatARS(order.total)}
                      </span>
                    </div>

                    <div className="border-l border-white/10 pl-4">
                      <span className="text-[10px] uppercase font-bold text-muted-foreground block">
                        Graded Cases
                      </span>
                      <span className="font-mono text-sm font-bold text-foreground flex items-center gap-1 justify-end">
                        <Layers className="h-3.5 w-3.5 text-muted-foreground" />
                        {cardQty} retenidos
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-t border-white/5 pt-3">
                  <div className="flex items-center gap-4 text-xs text-muted-foreground flex-wrap">
                    {order.clientInfo?.name && (
                      <span className="flex items-center gap-1 text-foreground font-medium">
                        <User className="h-3.5 w-3.5 text-gold" />
                        {order.clientInfo.name}
                      </span>
                    )}
                    {order.clientInfo?.phone && (
                      <span className="flex items-center gap-1">
                        <Phone className="h-3.5 w-3.5" />
                        {order.clientInfo.phone}
                      </span>
                    )}
                    {order.receiptUrl && (
                      <span className="font-mono text-[11px] text-muted-foreground">
                        Ref: {order.receiptUrl}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={cancellingId === order.id}
                      onClick={() => handleCancelOrder(order)}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-red-500/20 bg-red-950/20 px-3 text-xs font-semibold text-red-300 hover:bg-red-950/40 transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      <span>Rechazar y Liberar</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedForOtp(order);
                        setOtpModalOpen(true);
                      }}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-gold px-3 text-xs font-bold text-gold-foreground hover:bg-gold/90 transition-all cursor-pointer"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" />
                      <span>Confirmar Pago (OTP)</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selectedForOtp && (
        <ConfirmPaymentModal
          open={otpModalOpen}
          onOpenChange={(open) => {
            setOtpModalOpen(open);
            if (!open) setSelectedForOtp(null);
          }}
          requestId={selectedForOtp.id}
          trackingNumber={selectedForOtp.trackingNumber}
          clientName={selectedForOtp.clientInfo?.name}
          total={selectedForOtp.total}
          onSuccess={() => {
            toast.success(
              `Pago de orden ${selectedForOtp.trackingNumber} confirmado y graded cases descontados`,
            );
            setOrders((prev) => prev.filter((o) => o.id !== selectedForOtp.id));
            setOtpModalOpen(false);
            setSelectedForOtp(null);
            router.refresh();
          }}
        />
      )}
    </div>
  );
}
