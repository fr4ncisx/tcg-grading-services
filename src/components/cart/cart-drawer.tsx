"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useCart } from "@/lib/cart/cart-context";
import { services } from "@/lib/data/mocks";
import { cards } from "@/lib/data/catalog";
import { formatARS } from "@/lib/data/format";

export function CartDrawer() {
  const router = useRouter();
  const { items, isOpen, closeDrawer, updateQuantity, removeItem } = useCart();
  const [pendingRemove, setPendingRemove] = useState<number | null>(null);

  const rows = items.map((item) => {
    const service = services.find((s) => s.id === item.cardId);
    const card = cards.find((c) => c.id === item.cardId);
    const name = service?.name ?? card?.name ?? `Ítem #${item.cardId}`;
    const unitPrice = service?.pricePerCard ?? 0;
    return { ...item, name, unitPrice, isService: Boolean(service) };
  });

  const total = rows.reduce((acc, r) => acc + r.unitPrice * r.quantity, 0);

  function handleCheckout() {
    closeDrawer();
    router.push("/dashboard/new");
  }

  if (!isOpen) return null;

  return (
    <Sheet
      open={isOpen}
      modal={false}
      onOpenChange={(v) => (!v ? closeDrawer() : undefined)}
    >
      <SheetContent side="right" className="flex w-full flex-col sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <ShoppingBag className="h-4.5 w-4.5 text-primary" aria-hidden />
            Carrito de Servicios
          </SheetTitle>
          <SheetDescription>
            Servicios de grading listos para convertir en solicitud.
          </SheetDescription>
        </SheetHeader>

        {rows.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 py-16 text-center">
            <ShoppingBag
              className="h-10 w-10 text-muted-foreground/40"
              aria-hidden
            />
            <p className="text-sm font-medium text-muted-foreground">
              Tu carrito está vacío
            </p>
          </div>
        ) : (
          <>
            <ul className="mt-6 flex-1 space-y-4 overflow-y-auto pr-1">
              {rows.map((row) => (
                <li
                  key={row.cardId}
                  className="rounded-xl border border-border bg-card p-4 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">
                        {row.name}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                        {formatARS(row.unitPrice)} / carta
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label={`Eliminar ${row.name}`}
                      onClick={() => setPendingRemove(row.cardId)}
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive focus-visible:ring-2 focus-visible:ring-primary"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex items-center rounded-md border border-border">
                      <button
                        type="button"
                        aria-label="Disminuir cantidad"
                        onClick={() =>
                          updateQuantity(row.cardId, row.quantity - 1)
                        }
                        disabled={row.quantity <= 1}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-l-md text-muted-foreground transition-colors hover:bg-muted disabled:opacity-40"
                      >
                        <Minus className="h-3.5 w-3.5" aria-hidden />
                      </button>
                      <span className="w-9 text-center text-sm font-semibold tabular-nums">
                        {row.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label="Aumentar cantidad"
                        onClick={() =>
                          updateQuantity(row.cardId, row.quantity + 1)
                        }
                        className="inline-flex h-8 w-8 items-center justify-center rounded-r-md text-muted-foreground transition-colors hover:bg-muted"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden />
                      </button>
                    </div>
                    <p className="font-heading text-sm font-bold tabular-nums">
                      {formatARS(row.unitPrice * row.quantity)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-4 border-t border-border pt-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-label font-medium text-muted-foreground">
                  Subtotal
                </span>
                <span className="font-heading text-h3 font-bold tabular-nums">
                  {formatARS(total)}
                </span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                El envío se calcula en el paso 3 del wizard.
              </p>
              <button
                type="button"
                onClick={handleCheckout}
                className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-md bg-primary text-sm font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              >
                Continuar al Checkout
              </button>
            </div>
          </>
        )}

        <AlertDialog
          open={pendingRemove !== null}
          onOpenChange={(v) => (!v ? setPendingRemove(null) : undefined)}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Quitar ítem del carrito</AlertDialogTitle>
              <AlertDialogDescription>
                Esta acción quitará el servicio de tu carrito. Podrás volver a
                agregarlo cuando quieras.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction
                className="bg-destructive text-white hover:bg-destructive/90"
                onClick={() => {
                  if (pendingRemove !== null) removeItem(pendingRemove);
                  setPendingRemove(null);
                }}
              >
                Sí, quitar ítem
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </SheetContent>
    </Sheet>
  );
}
