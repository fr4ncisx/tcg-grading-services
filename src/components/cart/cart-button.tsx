"use client";

import { ShoppingCart } from "lucide-react";
import { useCart } from "@/lib/cart/cart-context";
import { cn } from "@/lib/utils";

export function CartButton() {
  const { totalItems, openDrawer } = useCart();

  return (
    <button
      type="button"
      aria-label={`Carrito de compras (${totalItems} ítem${totalItems === 1 ? "" : "s"})`}
      aria-haspopup="dialog"
      aria-expanded={totalItems > 0 ? undefined : false}
      onClick={openDrawer}
      className="relative inline-flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition-all duration-200 hover:bg-white/5 hover:text-foreground active:scale-95 focus-visible:ring-2 focus-visible:ring-gold cursor-pointer"
    >
      <ShoppingCart className="h-4.5 w-4.5" aria-hidden />
      {totalItems > 0 && (
        <span className="absolute -top-1 -right-1 inline-flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-black text-gold-foreground tabular-nums shadow-md shadow-gold/20 animate-in zoom-in-50 duration-150">
          {totalItems}
        </span>
      )}
    </button>
  );
}

export function CartBadgeCount({ className }: { className?: string }) {
  const { totalItems } = useCart();
  if (totalItems === 0) return null;
  return (
    <span className={cn("font-bold tabular-nums", className)}>
      {totalItems}
    </span>
  );
}
