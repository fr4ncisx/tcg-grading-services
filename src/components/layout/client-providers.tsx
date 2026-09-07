"use client";

import type { ReactNode } from "react";
import { CartProvider } from "@/lib/cart/cart-context";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ScrollToTop } from "@/components/layout/scroll-to-top";
import { CommandPalette } from "@/components/ui/command-palette";
import { Toaster } from "@/components/ui/sonner";

export function ClientProviders({ children }: { children: ReactNode }) {
  return (
    <CartProvider>
      <TooltipProvider delayDuration={150}>
        {children}
        <CartDrawer />
        <ScrollToTop />
        <CommandPalette />
        <Toaster position="top-right" richColors closeButton />
      </TooltipProvider>
    </CartProvider>
  );
}
