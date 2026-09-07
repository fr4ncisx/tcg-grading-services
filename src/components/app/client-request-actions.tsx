"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, RotateCcw, XCircle } from "lucide-react";
import { toast } from "sonner";
import type { RequestStatus } from "@/lib/data/types";

interface ClientRequestActionsProps {
  requestId: string;
  status: RequestStatus;
  paymentMethod?: string;
  createdAt: string;
}

export function ClientRequestActions({
  requestId,
  status,
  paymentMethod,
  createdAt,
}: ClientRequestActionsProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [isRefundModalOpen, setIsRefundModalOpen] = useState(false);

  const isPendingTransfer =
    paymentMethod === "transfer" &&
    status !== "paid" &&
    status !== "completed" &&
    status !== "delivered" &&
    status !== "cancelled" &&
    status !== "refunded";

  const elapsedHours =
    (Date.now() - new Date(createdAt).getTime()) / (1000 * 60 * 60);
  const canRefund = status === "paid" && elapsedHours <= 48;

  if (!isPendingTransfer && !canRefund) return null;

  async function handleAction(action: "cancel" | "refund") {
    setLoading(true);
    try {
      const res = await fetch(`/api/requests/${requestId}/cancel`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "No se pudo procesar la solicitud");
        return;
      }
      toast.success(data.message);
      setIsCancelModalOpen(false);
      setIsRefundModalOpen(false);
      router.refresh();
    } catch {
      toast.error("Error de conexión");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3 pt-2">
      {isPendingTransfer && (
        <>
          <button
            type="button"
            onClick={() => setIsCancelModalOpen(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-950/20 px-3.5 text-xs font-semibold text-red-300 hover:bg-red-950/40 transition-colors cursor-pointer"
          >
            <XCircle className="h-3.5 w-3.5" />
            <span>Cancelar Orden</span>
          </button>

          {isCancelModalOpen && (
            <div
              role="dialog"
              aria-modal="true"
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
            >
              <div className="relative w-full max-w-md rounded-2xl border border-white/10 bg-[#16191f] p-6 shadow-2xl space-y-4">
                <div className="flex items-center gap-2 text-destructive">
                  <AlertCircle className="h-5 w-5" />
                  <h3 className="font-heading text-base font-bold text-foreground">
                    ¿Cancelar orden de compra?
                  </h3>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Al cancelar esta solicitud, se anulará la reserva temporal de
                  graded cases en el inventario. Podrás generar una nueva orden
                  cuando lo desees.
                </p>
                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsCancelModalOpen(false)}
                    className="flex-1 rounded-lg border border-white/10 py-2.5 text-xs font-bold text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    Volver
                  </button>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => handleAction("cancel")}
                    className="flex-1 rounded-lg bg-destructive px-4 py-2.5 text-xs font-bold text-destructive-foreground transition-all hover:bg-destructive/90 disabled:opacity-50 cursor-pointer"
                  >
                    {loading ? "Cancelando…" : "Confirmar Cancelación"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {canRefund && (
        <>
          <button
            type="button"
            onClick={() => setIsRefundModalOpen(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-purple-500/30 bg-purple-950/20 px-3.5 text-xs font-semibold text-purple-300 hover:bg-purple-950/40 transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Solicitar Cancelación y Reembolso</span>
          </button>

          {isRefundModalOpen && (
            <div
              role="dialog"
              aria-modal="true"
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
            >
              <div className="relative w-full max-w-md rounded-2xl border border-purple-500/30 bg-[#16191f] p-6 shadow-2xl space-y-4">
                <div className="flex items-center gap-2 text-purple-300">
                  <RotateCcw className="h-5 w-5" />
                  <h3 className="font-heading text-base font-bold text-foreground">
                    Solicitud de Reembolso Previo al Despacho
                  </h3>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Estás dentro del plazo de 48 horas posteriores al pago y
                  previo al inicio del proceso de graduación técnica. Al
                  confirmar, se cancelará la orden, se emitirá el reembolso y se
                  reintegrará el stock de graded cases.
                </p>
                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsRefundModalOpen(false)}
                    className="flex-1 rounded-lg border border-white/10 py-2.5 text-xs font-bold text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    Volver
                  </button>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => handleAction("refund")}
                    className="flex-1 rounded-lg bg-purple-600 px-4 py-2.5 text-xs font-bold text-white transition-all hover:bg-purple-500 disabled:opacity-50 cursor-pointer"
                  >
                    {loading ? "Procesando…" : "Confirmar Reembolso"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
