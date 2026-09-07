import type { AddToCartInput, CartItem } from "./types";

export interface ICartRepository {
  get(): CartItem[];
  set(items: CartItem[]): void;
  clear(): void;
  add(input: AddToCartInput): void;
}

const KEY = "royal_cart";

export class LocalStorageCartRepository implements ICartRepository {
  constructor(
    private storage: Storage = typeof window !== "undefined"
      ? window.localStorage
      : (null as unknown as Storage),
  ) {}

  get(): CartItem[] {
    try {
      const raw = this.storage?.getItem(KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  set(items: CartItem[]): void {
    this.storage?.setItem(KEY, JSON.stringify(items));
  }

  clear(): void {
    this.storage?.removeItem(KEY);
  }

  add(input: AddToCartInput): void {
    const qty = input.quantity ?? 1;
    const items = this.get();
    const existing = items.find((i) => i.cardId === input.cardId);
    if (existing) {
      existing.quantity += qty;
    } else {
      items.push({ cardId: input.cardId, quantity: qty });
    }
    this.set(items);
  }
}
