"use client";

import type { ReactNode } from "react";
import { useCart, useCartStore } from "./use-cart-store";
import type { ICartRepository } from "./cart-repository";

export function CartProvider({
  children,
}: {
  children: ReactNode;
  repository?: ICartRepository;
}) {
  return <>{children}</>;
}

export { useCart, useCartStore };
