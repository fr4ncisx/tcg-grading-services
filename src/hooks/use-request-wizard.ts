"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type {
  Address,
  DiscountCode,
  Service,
  SystemSettings,
} from "@/lib/data/types";
import type { Card, Game } from "@/lib/data/catalog";
import { calculateTotals } from "@/lib/data/calculations";
import { useCart } from "@/lib/cart/cart-context";

export interface WizardEntry {
  key: string;
  cardId: number;
  quantity: number;
  customGame?: string;
  customSetName?: string;
  customCardName?: string;
  customCardNumber?: string;
  customYear?: number;
  customRarity?: string;
  customVariant?: string;
  declaredValueARS?: number;
}

interface UseRequestWizardProps {
  games: Game[];
  cards: Card[];
  services: Service[];
  addresses: Address[];
  settings: SystemSettings;
  activeDiscounts: DiscountCode[];
}

export function useRequestWizard({
  cards,
  services,
  addresses,
  activeDiscounts,
}: UseRequestWizardProps) {
  const router = useRouter();
  const { items: cartItems, clearCart } = useCart();

  const [step, setStep] = useState(1);
  const [entryMode, setEntryMode] = useState<"catalog" | "custom">("catalog");
  const [searchQuery, setSearchQuery] = useState("");
  const [serviceId, setServiceId] = useState<number | null>(null);
  const [entries, setEntries] = useState<WizardEntry[]>([]);
  const [addressId, setAddressId] = useState<number | null>(
    addresses.find((a) => a.isPrimary)?.id ?? addresses[0]?.id ?? null,
  );
  const [useNewAddress, setUseNewAddress] = useState(false);
  const [newCountry, setNewCountry] = useState("Argentina");
  const [shippingType, setShippingType] = useState<
    "domestic" | "international"
  >("domestic");
  const [paymentMethod, setPaymentMethod] = useState<
    "mercadopago" | "transfer"
  >("mercadopago");
  const [discountCode, setDiscountCode] = useState("");
  const [appliedDiscount, setAppliedDiscount] = useState<DiscountCode | null>(
    null,
  );
  const [discountError, setDiscountError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const idempotencyKeyRef = useRef<string>(
    `req-${Date.now()}-${crypto.randomUUID().split("-")[0]}`,
  );

  useEffect(() => {
    if (cartItems.length > 0 && entries.length === 0) {
      const initial = cartItems.map((item, idx) => ({
        key: `cart-${idx}`,
        cardId: cards.some((c) => c.id === item.cardId)
          ? item.cardId
          : (cards[0]?.id ?? 1),
        quantity: item.quantity,
      }));
      setEntries(initial);
      const serviceMatch = services.find((s) => s.id === cartItems[0]?.cardId);
      if (serviceMatch) setServiceId(serviceMatch.id);
    }
  }, [cartItems, cards, services, entries.length]);

  const selectedService = useMemo(
    () => services.find((s) => s.id === serviceId) ?? null,
    [services, serviceId],
  );

  const totalCards = useMemo(
    () => entries.reduce((acc, e) => acc + e.quantity, 0),
    [entries],
  );

  const discountAmount = useMemo(() => {
    if (!appliedDiscount || !selectedService) return 0;
    const subtotal = totalCards * selectedService.pricePerCard;
    if (appliedDiscount.type === "percentage") {
      return Math.round((subtotal * appliedDiscount.value) / 100);
    }
    return Math.min(appliedDiscount.value, subtotal);
  }, [appliedDiscount, totalCards, selectedService]);

  const totals = useMemo(() => {
    return calculateTotals(
      entries.map((e) => ({ quantity: e.quantity })),
      selectedService?.pricePerCard ?? 0,
      shippingType,
      discountAmount,
    );
  }, [entries, selectedService, shippingType, discountAmount]);

  function applyDiscount(code: string) {
    setDiscountError(null);
    const found = activeDiscounts.find(
      (d) => d.code.toUpperCase() === code.trim().toUpperCase(),
    );
    if (!found) {
      setDiscountError("El cupón ingresado no es válido o expiró");
      setAppliedDiscount(null);
      return;
    }
    setAppliedDiscount(found);
    toast.success(`Cupón ${found.code} aplicado`);
  }

  function removeDiscount() {
    setAppliedDiscount(null);
    setDiscountCode("");
    setDiscountError(null);
  }

  return {
    step,
    setStep,
    entryMode,
    setEntryMode,
    searchQuery,
    setSearchQuery,
    serviceId,
    setServiceId,
    selectedService,
    entries,
    setEntries,
    totalCards,
    totals,
    addressId,
    setAddressId,
    useNewAddress,
    setUseNewAddress,
    newCountry,
    setNewCountry,
    shippingType,
    setShippingType,
    paymentMethod,
    setPaymentMethod,
    discountCode,
    setDiscountCode,
    appliedDiscount,
    discountError,
    applyDiscount,
    removeDiscount,
    error,
    setError,
    isSubmitting,
    setIsSubmitting,
    idempotencyKeyRef,
    clearCart,
    router,
  };
}
