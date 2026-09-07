"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { AddToCartInput, CartItem } from "./types";
import { calculateCartSummary } from "./cart-calculations";

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  addItem: (input: AddToCartInput) => void;
  removeItem: (cardId: number) => void;
  updateQuantity: (cardId: number, qty: number) => void;
  clearCart: () => void;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      isOpen: false,
      addItem: (input: AddToCartInput) => {
        const qty = Math.min(Math.max(1, input.quantity ?? 1), 100);
        set((state) => {
          const existing = state.items.find(
            (item) => item.cardId === input.cardId,
          );
          if (existing) {
            return {
              items: state.items.map((item) =>
                item.cardId === input.cardId
                  ? { ...item, quantity: Math.min(item.quantity + qty, 100) }
                  : item,
              ),
            };
          }
          return {
            items: [...state.items, { cardId: input.cardId, quantity: qty }],
          };
        });
      },
      removeItem: (cardId: number) => {
        set((state) => ({
          items: state.items.filter((item) => item.cardId !== cardId),
        }));
      },
      updateQuantity: (cardId: number, qty: number) => {
        const clamped = Math.min(Math.max(1, qty), 100);
        set((state) => ({
          items: state.items.map((item) =>
            item.cardId === cardId ? { ...item, quantity: clamped } : item,
          ),
        }));
      },
      clearCart: () => set({ items: [] }),
      openDrawer: () => set({ isOpen: true }),
      closeDrawer: () => set({ isOpen: false }),
      toggleDrawer: () => set((state) => ({ isOpen: !state.isOpen })),
    }),
    {
      name: "royal_cart",
      storage: createJSONStorage(() =>
        typeof window !== "undefined"
          ? localStorage
          : {
              getItem: () => null,
              setItem: () => {},
              removeItem: () => {},
            },
      ),
      partialize: (state) => ({ items: state.items }),
    },
  ),
);

export function useCart() {
  const items = useCartStore((state) => state.items);
  const isOpen = useCartStore((state) => state.isOpen);
  const addItem = useCartStore((state) => state.addItem);
  const removeItem = useCartStore((state) => state.removeItem);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const clearCart = useCartStore((state) => state.clearCart);
  const openDrawer = useCartStore((state) => state.openDrawer);
  const closeDrawer = useCartStore((state) => state.closeDrawer);

  const summary = calculateCartSummary(items);

  return {
    items,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    totalItems: summary.totalItems,
    isOpen,
    openDrawer,
    closeDrawer,
  };
}
