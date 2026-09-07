"use client";

import { Plus } from "lucide-react";
import { useCart } from "@/lib/cart/cart-context";
import { cn } from "@/lib/utils";

interface AddToCartButtonProps {
  serviceId: number;
  label?: string;
  className?: string;
}

export function AddToCartButton({
  serviceId,
  label,
  className,
}: AddToCartButtonProps) {
  const { addItem, openDrawer } = useCart();

  return (
    <button
      type="button"
      aria-label={label ?? "Agregar al carrito"}
      onClick={() => {
        addItem({ cardId: serviceId, quantity: 1 });
        openDrawer();
      }}
      className={cn(
        "inline-flex h-10 items-center justify-center gap-1.5 whitespace-nowrap rounded-md bg-primary px-5 text-xs font-semibold text-primary-foreground shadow-xs outline-none transition-all hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
        className,
      )}
    >
      <Plus className="h-3.5 w-3.5" aria-hidden />
      {label ?? "Agregar al carrito"}
    </button>
  );
}
