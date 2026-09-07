export interface CartItem {
  cardId: number;
  quantity: number;
}

export interface AddToCartInput {
  cardId: number;
  quantity?: number;
}

export interface CartSummary {
  items: CartItem[];
  totalItems: number;
}
