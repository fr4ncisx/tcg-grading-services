"use client";

import { useState } from "react";
import { Boxes, Mail, Plus, ShieldAlert, X } from "lucide-react";
import { toast } from "sonner";
import type { SystemSettings } from "@/lib/data/types";
import {
  addGradedCasesWithDoubleConfirmationAction,
  saveInventorySettings,
} from "@/app/(app)/dashboard/admin/actions";
import { calculateActiveReservations } from "@/lib/data/inventory";

export function InventoryForm({
  initialSettings,
}: {
  initialSettings: SystemSettings;
}) {
  const [totalPhysical, setTotalPhysical] = useState(
    initialSettings.acrylicSlabStock,
  );
  const reservations = initialSettings.stockReservations ?? [];
  const waitlist = initialSettings.stockWaitlist ?? [];

  const { checkoutReserved, transferReserved, totalReserved } =
    calculateActiveReservations(reservations);
  const availableStock = Math.max(0, totalPhysical - totalReserved);

  const [unitsToAdd, setUnitsToAdd] = useState<string>("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [confirmInput, setConfirmInput] = useState("");
  const [pending, setPending] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  const parsedUnitsToAdd = parseInt(unitsToAdd, 10);
  const isValidAddition =
    Number.isInteger(parsedUnitsToAdd) && parsedUnitsToAdd > 0;
  const expectedTotal = isValidAddition
    ? totalPhysical + parsedUnitsToAdd
    : totalPhysical;

  function handleOpenModal(e: React.FormEvent) {
    e.preventDefault();
    if (!isValidAddition) {
      toast.error("Ingresá una cantidad entera positiva de graded cases");
      return;
    }
    setModalError(null);
    setConfirmInput("");
    setIsModalOpen(true);
  }

  async function handleConfirmAddition() {
    const parsedConfirm = parseInt(confirmInput, 10);
    if (parsedConfirm !== expectedTotal) {
      setModalError(
        `El número ingresado (${confirmInput}) no coincide con el total esperado (${expectedTotal}).`,
      );
      return;
    }

    setPending(true);
    setModalError(null);

    const result = await addGradedCasesWithDoubleConfirmationAction(
      parsedUnitsToAdd,
      expectedTotal,
    );
    setPending(false);

    if (result.ok) {
      toast.success(result.message);
      if (result.newTotal !== undefined) {
        setTotalPhysical(result.newTotal);
      }
      setIsModalOpen(false);
      setUnitsToAdd("");
      setConfirmInput("");
    } else {
      setModalError(result.message);
      toast.error(result.message);
    }
  }

  const [manualStock, setManualStock] = useState(String(totalPhysical));
  const [manualPending, setManualPending] = useState(false);

  async function handleManualSave(e: React.FormEvent) {
    e.preventDefault();
    const parsed = Number(manualStock);
    if (!Number.isInteger(parsed) || parsed < 0) {
      toast.error("El stock debe ser un entero no negativo");
      return;
    }
    setManualPending(true);
    const result = await saveInventorySettings(parsed);
    setManualPending(false);
    if (result.ok) {
      setTotalPhysical(parsed);
      toast.success("Stock ajustado manualmente");
    } else {
      toast.error(result.message);
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="flex items-center gap-2.5 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          <Boxes className="h-6 w-6 text-gold" aria-hidden />
          Inventario de Graded Cases
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Control en tiempo real del stock físico de graded cases ópticos para
          el Servicio de Certificación y asignación de reservas de checkout.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-white/10 bg-card p-5">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Stock Físico Total
          </span>
          <p className="mt-2 font-heading text-3xl font-extrabold tabular-nums text-foreground">
            {totalPhysical}
          </p>
          <span className="mt-1 block text-xs text-muted-foreground">
            Graded cases en depósito
          </span>
        </div>

        <div className="rounded-xl border border-white/10 bg-card p-5">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            En Checkout (15 min)
          </span>
          <p className="mt-2 font-heading text-3xl font-extrabold tabular-nums text-amber-400">
            {checkoutReserved}
          </p>
          <span className="mt-1 block text-xs text-muted-foreground">
            Retenidos en pasarela activa
          </span>
        </div>

        <div className="rounded-xl border border-white/10 bg-card p-5">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            En Transferencias (48h)
          </span>
          <p className="mt-2 font-heading text-3xl font-extrabold tabular-nums text-sky-400">
            {transferReserved}
          </p>
          <span className="mt-1 block text-xs text-muted-foreground">
            Pendientes de verificación bancaria
          </span>
        </div>

        <div className="rounded-xl border border-gold/30 bg-gold/5 p-5">
          <span className="text-xs font-semibold uppercase tracking-wider text-gold">
            Stock Neto Disponible
          </span>
          <p className="mt-2 font-heading text-3xl font-extrabold tabular-nums text-gold">
            {availableStock}
          </p>
          <span className="mt-1 block text-xs text-muted-foreground">
            {availableStock > 0 ? "Habilitado para nuevas ventas" : "Agotado"}
          </span>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-white/10 bg-card p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <Plus className="h-5 w-5 text-gold" aria-hidden />
            <h2 className="font-heading text-lg font-bold text-foreground">
              Ingresar Lote de Graded Cases
            </h2>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Añade un nuevo cargamento recibido. Para evitar accidentes de tipeo,
            la confirmación requiere doble verificación numérica.
          </p>

          <form onSubmit={handleOpenModal} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="units-to-add"
                className="block text-xs font-bold uppercase tracking-wider text-muted-foreground"
              >
                Cantidad de unidades a ingresar
              </label>
              <div className="mt-1.5 flex gap-2">
                <input
                  id="units-to-add"
                  type="number"
                  min="1"
                  step="1"
                  required
                  placeholder="Ej. 100"
                  value={unitsToAdd}
                  onChange={(e) => setUnitsToAdd(e.target.value)}
                  className="h-10 w-full rounded-lg border border-white/10 bg-background px-3 font-mono text-sm tabular-nums text-foreground outline-none focus:border-gold focus:ring-1 focus:ring-gold"
                />
                <button
                  type="submit"
                  disabled={!isValidAddition}
                  className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg bg-gold px-4 text-xs font-bold text-gold-foreground transition-all hover:bg-gold/90 disabled:opacity-40 cursor-pointer"
                >
                  <Plus className="h-4 w-4" aria-hidden />
                  Cargar Lote
                </button>
              </div>
            </div>

            {isValidAddition && (
              <div className="rounded-lg border border-white/10 bg-white/5 p-3 text-xs text-muted-foreground">
                <p>
                  Stock actual:{" "}
                  <strong className="text-foreground">{totalPhysical}</strong> +{" "}
                  <strong className="text-gold">+{parsedUnitsToAdd}</strong> =
                  Nuevo total:{" "}
                  <strong className="text-foreground">{expectedTotal}</strong>
                </p>
              </div>
            )}
          </form>
        </section>

        <section className="rounded-xl border border-white/10 bg-card p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <Mail className="h-5 w-5 text-sky-400" aria-hidden />
            <h2 className="font-heading text-lg font-bold text-foreground">
              Lista de Espera por Reposición
            </h2>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Clientes que solicitaron aviso automático por correo cuando se
            habilite nuevo stock de graded cases.
          </p>

          <div className="mt-4 space-y-3">
            <div className="flex items-center justify-between rounded-lg border border-white/5 bg-white/5 p-3">
              <span className="text-xs text-muted-foreground">
                Total de solicitudes en espera:
              </span>
              <span className="font-mono text-sm font-bold text-foreground">
                {waitlist.filter((w) => !w.notifiedAt).length} pendientes
              </span>
            </div>
            <p className="text-[11px] text-muted-foreground">
              Al confirmar el ingreso de nuevo stock, el sistema despacha
              automáticamente el correo transaccional de disponibilidad a cada
              uno de los clientes en espera.
            </p>
          </div>
        </section>
      </div>

      <section className="rounded-xl border border-white/10 bg-card p-6">
        <h2 className="font-heading text-base font-bold text-foreground">
          Ajuste Directo de Inventario (Override Administrativo)
        </h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Utilizar únicamente en caso de auditoría física o corrección de bajas
          por daño material.
        </p>

        <form
          onSubmit={handleManualSave}
          className="mt-4 flex flex-wrap items-end gap-3"
        >
          <div className="w-44">
            <label
              htmlFor="manual-stock"
              className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground"
            >
              Fijar stock exacto
            </label>
            <input
              id="manual-stock"
              type="number"
              min="0"
              step="1"
              value={manualStock}
              onChange={(e) => setManualStock(e.target.value)}
              className="mt-1 h-10 w-full rounded-lg border border-white/10 bg-background px-3 font-mono text-sm tabular-nums text-foreground outline-none focus:border-gold"
            />
          </div>
          <button
            type="submit"
            disabled={manualPending}
            className="inline-flex h-10 items-center rounded-lg border border-white/20 bg-white/5 px-4 text-xs font-semibold text-foreground hover:bg-white/10 disabled:opacity-50 cursor-pointer"
          >
            {manualPending ? "Guardando…" : "Actualizar Stock"}
          </button>
        </form>
      </section>

      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div className="relative w-full max-w-md rounded-2xl border border-amber-500/30 bg-[#16191f] p-6 shadow-2xl space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2 text-amber-400">
                <ShieldAlert className="h-6 w-6" aria-hidden />
                <h3 className="font-heading text-lg font-bold text-foreground">
                  Doble Confirmación Crítica
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-xl border border-amber-500/20 bg-amber-500/10 p-3.5 text-xs text-amber-200/90 leading-relaxed">
              <p className="font-semibold text-amber-300">
                Prevención de errores de stock:
              </p>
              <p className="mt-1">
                Una equivocación en la carga de stock habilitaría pedidos
                masivos sin respaldo físico, lo cual exigiría cancelaciones
                manuales inadmisibles.
              </p>
            </div>

            <div className="space-y-2 rounded-xl border border-white/10 bg-white/5 p-4 text-xs">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Stock actual:</span>
                <span className="font-mono font-bold text-foreground">
                  {totalPhysical}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Unidades a sumar:</span>
                <span className="font-mono font-bold text-gold">
                  +{parsedUnitsToAdd}
                </span>
              </div>
              <div className="flex justify-between border-t border-white/10 pt-2 text-sm">
                <span className="font-semibold text-foreground">
                  Nuevo total resultante:
                </span>
                <span className="font-mono font-extrabold text-emerald">
                  {expectedTotal}
                </span>
              </div>
            </div>

            <div>
              <label
                htmlFor="double-confirm-input"
                className="block text-xs font-bold text-foreground"
              >
                Para autorizar, escribí el nuevo total ({expectedTotal}):
              </label>
              <input
                id="double-confirm-input"
                type="number"
                placeholder={String(expectedTotal)}
                value={confirmInput}
                onChange={(e) => setConfirmInput(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-lg border border-white/20 bg-background px-3 font-mono text-center text-base font-bold text-foreground outline-none focus:border-gold focus:ring-1 focus:ring-gold"
              />
            </div>

            {modalError && (
              <p className="text-xs font-semibold text-destructive">
                {modalError}
              </p>
            )}

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="flex-1 rounded-lg border border-white/10 py-2.5 text-xs font-bold text-muted-foreground hover:text-foreground cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={
                  pending || parseInt(confirmInput, 10) !== expectedTotal
                }
                onClick={handleConfirmAddition}
                className="flex-1 rounded-lg bg-emerald px-4 py-2.5 text-xs font-bold text-black transition-all hover:bg-emerald/90 disabled:opacity-40 cursor-pointer"
              >
                {pending ? "Impactando…" : "Confirmar e Impactar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
