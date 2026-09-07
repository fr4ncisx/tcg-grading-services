"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Plus,
  Trash2,
  Search,
  Sparkles,
  ShieldCheck,
  Award,
} from "lucide-react";
import type {
  Address,
  DiscountCode,
  GradingRequest,
  Service,
  SystemSettings,
} from "@/lib/data/types";
import type { Card, CardSet, Game } from "@/lib/data/catalog";
import { calculateTotals } from "@/lib/data/calculations";
import { formatARS } from "@/lib/data/format";
import { evaluateDiscount, discountLabel } from "@/lib/data/discounts";
import { useCart } from "@/lib/cart/cart-context";
import { CountrySelect } from "@/components/auth/country-select";
import { cn } from "@/lib/utils";

interface WizardEntry {
  key: string;
  cardId: number;
  quantity: number;
  customName?: string;
  customSet?: string;
  customNumber?: string;
}

interface RequestWizardProps {
  games: Game[];
  sets: CardSet[];
  cards: Card[];
  services: Service[];
  settings: SystemSettings;
  discountCodes: DiscountCode[];
  addresses: Address[];
  userId: number;
  role?: string;
  availableStock?: number;
}

const STEPS = [
  "1. Cartas",
  "2. Nivel de Servicio",
  "3. Envío y Pago",
  "4. Confirmación",
];

export function RequestWizard({
  games,
  sets,
  cards,
  services,
  discountCodes,
  addresses,
  userId,
  role,
  availableStock = 100,
}: RequestWizardProps) {
  const router = useRouter();
  const { items: cartItems, clearCart } = useCart();

  const [step, setStep] = useState(1);
  const [entryMode, setEntryMode] = useState<"catalog" | "custom">("catalog");
  const [selectedGameId, setSelectedGameId] = useState<number>(
    games[0]?.id ?? 1,
  );
  const [searchQuery, setSearchQuery] = useState("");

  const cartServiceId = useMemo(
    () =>
      cartItems
        .map((i) => services.find((s) => s.id === i.cardId))
        .find(Boolean)?.id ?? null,
    [cartItems, services],
  );
  const [serviceId, setServiceId] = useState<number | null>(cartServiceId);
  const [entries, setEntries] = useState<WizardEntry[]>(() =>
    cartItems.map((item, idx) => ({
      key: `cart-${idx}`,
      cardId: cards.some((c) => c.id === item.cardId)
        ? item.cardId
        : (cards[0]?.id ?? 1),
      quantity: item.quantity,
    })),
  );
  const [hasSyncedCart, setHasSyncedCart] = useState(false);
  useEffect(() => {
    if (!hasSyncedCart && cartItems.length > 0 && entries.length === 0) {
      const svc = cartItems
        .map((i) => services.find((s) => s.id === i.cardId))
        .find(Boolean);
      if (svc) setServiceId(svc.id);
      setEntries(
        cartItems.map((item, idx) => ({
          key: `cart-${idx}`,
          cardId: cards.some((c) => c.id === item.cardId)
            ? item.cardId
            : (cards[0]?.id ?? 1),
          quantity: item.quantity,
        })),
      );
      setHasSyncedCart(true);
    }
  }, [cartItems, hasSyncedCart, cards, services, entries.length]);

  const [shippingType, setShippingType] = useState<
    "domestic" | "international"
  >("domestic");
  const [addressId, setAddressId] = useState<number | null>(
    addresses.find((a) => a.isPrimary)?.id ?? addresses[0]?.id ?? null,
  );
  const [newCountry, setNewCountry] = useState("Argentina");
  const [useNewAddress, setUseNewAddress] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<
    "mercadopago" | "transfer"
  >("mercadopago");
  const [discountCode, setDiscountCode] = useState("");
  const [discountApplied, setDiscountApplied] = useState<{
    code: string;
    amount: number;
    label: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [reservationId, setReservationId] = useState<string | null>(null);
  const entryKey = useRef(0);

  useEffect(() => {
    return () => {
      if (reservationId) {
        fetch("/api/inventory/reserve", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reservationId }),
          keepalive: true,
        }).catch(() => null);
      }
    };
  }, [reservationId]);

  const [adminClientChannel, setAdminClientChannel] = useState("whatsapp");
  const [adminClientName, setAdminClientName] = useState("");
  const [adminClientPhone, setAdminClientPhone] = useState("");
  const [adminClientIG, setAdminClientIG] = useState("");
  const [adminVerifyTransfer, setAdminVerifyTransfer] = useState(true);

  const [customGame, setCustomGame] = useState("Pokémon");
  const [customSet, setCustomSet] = useState("");
  const [customName, setCustomName] = useState("");
  const [customNumber, setCustomNumber] = useState("");
  const [customQty] = useState(1);

  const visibleSets = useMemo(
    () => sets.filter((s) => s.gameId === selectedGameId),
    [sets, selectedGameId],
  );
  const [rawSetId, setRawSetId] = useState<number>(0);
  const setId =
    rawSetId !== 0 && visibleSets.some((s) => s.id === rawSetId)
      ? rawSetId
      : null;

  const visibleCards = useMemo(() => {
    let list = setId === null ? cards : cards.filter((c) => c.setId === setId);
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.number.toLowerCase().includes(q) ||
          c.rarity.toLowerCase().includes(q),
      );
    }
    return list;
  }, [cards, setId, searchQuery]);
  const currentBatchTotal = entries.reduce((acc, e) => acc + e.quantity, 0);

  function addCard(formData: FormData) {
    const cardId = Number(formData.get("cardId"));
    const quantity = Math.min(
      Math.max(1, Number(formData.get("quantity")) || 1),
      100,
    );
    if (!cardId || isNaN(cardId)) {
      setError("Selecciona una carta válida.");
      return;
    }
    if (currentBatchTotal + quantity > availableStock) {
      setError("Capacidad operativa completa para esta fecha.");
      toast.error("Capacidad operativa completa para esta fecha.");
      return;
    }
    entryKey.current += 1;
    setEntries((prev) => [
      ...prev,
      {
        key: `card-${entryKey.current}-${Date.now()}`,
        cardId,
        quantity,
      },
    ]);
    setError(null);
    toast.success("Carta agregada al lote");
  }

  function addCustomCard() {
    if (!customName.trim()) {
      setError("Ingresa el nombre de la carta.");
      return;
    }
    if (currentBatchTotal + customQty > availableStock) {
      setError("Capacidad operativa completa para esta fecha.");
      toast.error("Capacidad operativa completa para esta fecha.");
      return;
    }
    entryKey.current += 1;
    const fallbackId = cards[0]?.id ?? 1;
    setEntries((prev) => [
      ...prev,
      {
        key: `custom-${entryKey.current}-${Date.now()}`,
        cardId: fallbackId,
        quantity: Math.max(1, customQty),
        customName: customName.trim(),
        customSet: customSet.trim() || customGame,
        customNumber: customNumber.trim() || "S/N",
      },
    ]);
    setCustomName("");
    setCustomNumber("");
    setError(null);
    toast.success("Carta personalizada agregada al lote");
  }

  const effectiveEntries = entries;
  const effectiveServiceId = serviceId ?? services[0]?.id ?? 1;
  const service =
    services.find((s) => s.id === effectiveServiceId) ?? services[0];

  const totals = useMemo(() => {
    if (!service) return null;
    return calculateTotals(
      effectiveEntries.map((e) => ({ quantity: e.quantity })),
      service.pricePerCard,
      shippingType,
      discountApplied?.amount ?? 0,
    );
  }, [effectiveEntries, service, shippingType, discountApplied]);

  async function handleNext() {
    setError(null);
    if (step === 1) {
      if (effectiveEntries.length === 0) {
        setError("Agrega al menos una carta para continuar.");
        return;
      }
      const totalCards = effectiveEntries.reduce(
        (acc, e) => acc + e.quantity,
        0,
      );
      if (totalCards > availableStock) {
        setError("Capacidad operativa completa para esta fecha.");
        toast.error("Capacidad operativa completa para esta fecha.");
        return;
      }
    }
    if (step === 2) {
      if (!serviceId) {
        setError("Selecciona un nivel de servicio.");
        return;
      }
      const totalCards = effectiveEntries.reduce(
        (acc, e) => acc + e.quantity,
        0,
      );
      try {
        const res = await fetch("/api/inventory/reserve", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            quantity: totalCards,
            type:
              paymentMethod === "transfer" ? "transfer_48h" : "checkout_15m",
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(
            data.error ?? "Capacidad operativa completa para esta fecha.",
          );
          toast.error(
            data.error ?? "Capacidad operativa completa para esta fecha.",
          );
          return;
        }
        if (data.reservationId) {
          setReservationId(data.reservationId);
        }
      } catch {}
    }
    if (step === 3) {
      if (useNewAddress) {
        const form = document.getElementById(
          "new-address-form",
        ) as HTMLFormElement | null;
        if (!form) return;
        const formData = new FormData(form);
        const street = String(formData.get("street") ?? "").trim();
        const city = String(formData.get("city") ?? "").trim();
        const region = String(formData.get("region") ?? "").trim();
        const postalCode = String(formData.get("postalCode") ?? "").trim();
        const country = String(formData.get("country") ?? "").trim();

        if (!street || !city || !region || !postalCode || !country) {
          setError("Completa todos los campos obligatorios de la dirección");
          return;
        }
        try {
          const res = await fetch("/api/addresses", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ street, city, region, postalCode, country }),
          });
          const data = await res.json();
          if (!res.ok) {
            setError(data.error ?? "No se pudo guardar la dirección");
            return;
          }
          setAddressId(data.address.id as number);
          setUseNewAddress(false);
        } catch {
          setError("Error de conexión al guardar la dirección");
          return;
        }
      } else if (!addressId) {
        setError("Selecciona una dirección de entrega");
        return;
      }
    }
    setStep((s) => Math.min(4, s + 1));
  }

  function applyDiscount() {
    const code = discountCodes.find(
      (c) => c.code.toUpperCase() === discountCode.trim().toUpperCase(),
    );
    const subtotal = service
      ? effectiveEntries.reduce((acc, e) => acc + e.quantity, 0) *
        service.pricePerCard
      : 0;

    const evaluation = evaluateDiscount(code, subtotal, userId);
    if (!evaluation.ok || !code) {
      setDiscountApplied(null);
      setError(evaluation.reason ?? "Código inválido o expirado");
      toast.error(evaluation.reason ?? "Código inválido o expirado");
      return;
    }

    setDiscountApplied({
      code: code.code,
      amount: evaluation.amount ?? 0,
      label: discountLabel(code),
    });
    setError(null);
    toast.success(`Cupón ${code.code} aplicado correctamente`);
  }

  async function handlePay() {
    if (!service || !addressId || effectiveEntries.length === 0) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/requests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": crypto.randomUUID(),
        },
        body: JSON.stringify({
          serviceId: service.id,
          addressId,
          shippingType,
          paymentMethod,
          couponCode: discountApplied ? discountApplied.code : undefined,
          reservationId: reservationId ?? undefined,
          items: effectiveEntries.map((e) => ({
            cardId: e.cardId,
            quantity: e.quantity,
          })),
          adminData:
            role === "admin"
              ? {
                  channel: adminClientChannel,
                  name: adminClientName,
                  phone: adminClientPhone,
                  ig: adminClientIG,
                  verifiedTransfer: adminVerifyTransfer,
                }
              : undefined,
        }),
      });
      const data = (await res.json()) as {
        request?: GradingRequest;
        error?: string;
      };
      if (!res.ok || !data.request) {
        setError(data.error ?? "No se pudo crear la solicitud");
        setSubmitting(false);
        return;
      }
      clearCart();
      toast.success(
        `Solicitud ${data.request.trackingNumber} creada con éxito`,
      );
      const numericId = data.request.trackingNumber.replace(/\D/g, "");
      router.push(`/dashboard/requests/${numericId}`);
    } catch {
      setError("Error de conexión. Intenta nuevamente.");
      setSubmitting(false);
    }
  }

  const gameLabel = (g: Game) =>
    g.name.replace("Fútbol - Panini", "Fútbol — Panini");

  return (
    <div className="overflow-hidden rounded-3xl border border-border/80 bg-background/90 shadow-2xl backdrop-blur-md">
      <ol
        className="grid grid-cols-2 sm:grid-cols-4 border-b border-border/60 bg-card/40 p-4 gap-2 text-xs "
        aria-label="Pasos de la solicitud"
      >
        {STEPS.map((label, i) => {
          const n = i + 1;
          const active = step === n;
          const done = step > n;
          return (
            <li
              key={label}
              className={cn(
                "flex items-center gap-2 rounded-xl px-3 py-2 transition-all",
                active
                  ? "bg-gold/10 border border-gold/40 text-gold font-bold"
                  : done
                    ? "text-emerald font-medium"
                    : "text-muted-foreground opacity-60",
              )}
            >
              <span
                className={cn(
                  "flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-black",
                  active
                    ? "bg-gold text-gold-foreground"
                    : done
                      ? "bg-emerald text-gold-foreground"
                      : "bg-muted text-muted-foreground",
                )}
              >
                {done ? <Check className="h-3 w-3" /> : n}
              </span>
              <button
                type="button"
                onClick={() => n < step && setStep(n)}
                disabled={n >= step}
                className={cn(
                  "truncate text-left",
                  n < step && "cursor-pointer hover:underline",
                )}
              >
                {label}
              </button>
            </li>
          );
        })}
      </ol>

      <div className="p-6 sm:p-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            {step === 1 && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/60 pb-4">
                  <div>
                    <h2 className="font-heading text-lg font-bold text-foreground">
                      Paso 1: Agregar Cartas al Lote de Graduación
                    </h2>
                    <p className="text-xs text-muted-foreground mt-0.5 ">
                      Busca piezas en el catálogo oficial de Royal Mint o añade
                      ítems personalizados.
                    </p>
                  </div>
                  <div className="flex items-center gap-1 rounded-xl border border-border/80 bg-card p-1 text-xs">
                    <button
                      type="button"
                      onClick={() => setEntryMode("catalog")}
                      className={cn(
                        "rounded-lg px-3 py-1.5 font-bold transition-all cursor-pointer",
                        entryMode === "catalog"
                          ? "bg-gold text-gold-foreground shadow-xs"
                          : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      Catálogo Oficial
                    </button>
                    <button
                      type="button"
                      onClick={() => setEntryMode("custom")}
                      className={cn(
                        "rounded-lg px-3 py-1.5 font-bold transition-all cursor-pointer",
                        entryMode === "custom"
                          ? "bg-gold text-gold-foreground shadow-xs"
                          : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      Ingreso Manual
                    </button>
                  </div>
                </div>

                {entryMode === "catalog" ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      addCard(new FormData(e.currentTarget));
                    }}
                    className="space-y-5"
                  >
                    <div>
                      <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        Juego / Franquicia
                      </label>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {games.map((g) => (
                          <button
                            key={g.id}
                            type="button"
                            onClick={() => setSelectedGameId(g.id)}
                            className={cn(
                              "rounded-xl px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer",
                              selectedGameId === g.id
                                ? "bg-gold text-gold-foreground shadow-md shadow-gold/10"
                                : "border border-border/80 bg-card/60 text-muted-foreground hover:text-foreground",
                            )}
                          >
                            {gameLabel(g)}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="relative">
                      <Search className="absolute left-3.5 top-3 h-4 w-4 text-gold" />
                      <input
                        type="text"
                        placeholder="Buscador predictivo: escribe nombre, número o rareza (ej. Charizard, Messi, Secret Rare)..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="h-10 w-full rounded-xl border border-border/80 bg-card/80 pl-10 pr-4 text-xs text-foreground placeholder:text-muted-foreground outline-none focus:border-gold/60 focus:ring-1 focus:ring-gold/40"
                      />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-[1.5fr_2.5fr_100px]">
                      <div>
                        <label
                          htmlFor="wizard-set"
                          className="text-xs font-bold text-muted-foreground"
                        >
                          Set / Expansión
                        </label>
                        <select
                          id="wizard-set"
                          name="setId"
                          value={rawSetId}
                          onChange={(e) => setRawSetId(Number(e.target.value))}
                          className="mt-1.5 h-10 w-full rounded-xl border border-border/80 bg-card px-3 text-xs text-foreground outline-none focus:border-gold/60"
                        >
                          <option value={0}>
                            Todos los sets ({visibleSets.length})
                          </option>
                          {visibleSets.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="wizard-card"
                          className="text-xs font-bold text-muted-foreground"
                        >
                          Carta Seleccionada ({visibleCards.length} disponibles)
                        </label>
                        <select
                          id="wizard-card"
                          name="cardId"
                          className="mt-1.5 h-10 w-full rounded-xl border border-border/80 bg-card px-3 text-xs text-foreground outline-none focus:border-gold/60"
                        >
                          {visibleCards.map((c) => (
                            <option key={c.id} value={c.id}>
                              {`${c.name} #${c.number} · ${c.rarity}`}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="wizard-qty"
                          className="text-xs font-bold text-muted-foreground"
                        >
                          Cantidad
                        </label>
                        <input
                          id="wizard-qty"
                          name="quantity"
                          type="number"
                          min={1}
                          max={100}
                          defaultValue={1}
                          className="mt-1.5 h-10 w-full rounded-xl border border-border/80 bg-card px-3 text-center text-xs font-bold text-foreground outline-none focus:border-gold/60"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="inline-flex h-10 items-center gap-2 rounded-xl bg-gold/10 border border-gold/40 px-4 text-xs font-bold text-gold hover:bg-gold/20 transition-all cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Agregar al Lote</span>
                    </button>
                  </form>
                ) : (
                  <div className="rounded-2xl border border-border/80 bg-card/40 p-5 space-y-4">
                    <div className="flex items-center gap-2 text-gold text-xs font-bold">
                      <Sparkles className="h-4 w-4" />
                      <span>
                        Ingreso de Pieza Personalizada / No Catalogada
                      </span>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                      <div>
                        <label className="text-[11px] text-muted-foreground font-bold">
                          Juego / Franquicia
                        </label>
                        <input
                          type="text"
                          placeholder="Ej. One Piece, Lorcana, Panini"
                          value={customGame}
                          onChange={(e) => setCustomGame(e.target.value)}
                          className="mt-1 h-9 w-full rounded-xl border border-border/80 bg-background px-3 text-xs text-foreground "
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-muted-foreground font-bold">
                          Set / Edición
                        </label>
                        <input
                          type="text"
                          placeholder="Ej. Romance Dawn OP-01"
                          value={customSet}
                          onChange={(e) => setCustomSet(e.target.value)}
                          className="mt-1 h-9 w-full rounded-xl border border-border/80 bg-background px-3 text-xs text-foreground "
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-muted-foreground font-bold">
                          Nombre de la Carta
                        </label>
                        <input
                          type="text"
                          placeholder="Ej. Monkey D. Luffy Manga Rare"
                          value={customName}
                          onChange={(e) => setCustomName(e.target.value)}
                          className="mt-1 h-9 w-full rounded-xl border border-border/80 bg-background px-3 text-xs text-foreground "
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-muted-foreground font-bold">
                          Número / Rareza
                        </label>
                        <input
                          type="text"
                          placeholder="Ej. #OP01-024 / SEC"
                          value={customNumber}
                          onChange={(e) => setCustomNumber(e.target.value)}
                          className="mt-1 h-9 w-full rounded-xl border border-border/80 bg-background px-3 text-xs text-foreground "
                        />
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={addCustomCard}
                      className="inline-flex h-9 items-center gap-2 rounded-xl bg-gold px-4 text-xs font-bold text-gold-foreground hover:bg-gold/90 transition-all cursor-pointer shadow-sm"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Añadir Carta Personalizada</span>
                    </button>
                  </div>
                )}

                {effectiveEntries.length > 0 && (
                  <div className="space-y-3 pt-4 border-t border-border/60">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        Lote Actual (
                        {effectiveEntries.reduce(
                          (acc, e) => acc + e.quantity,
                          0,
                        )}{" "}
                        ejemplares)
                      </span>
                      <span className="text-xs text-gold font-bold">
                        Tarifa plana sin comisión
                      </span>
                    </div>
                    <ul className="space-y-2">
                      {effectiveEntries.map((entry) => {
                        const card = cards.find((c) => c.id === entry.cardId);
                        const displayName =
                          entry.customName ||
                          (card
                            ? `${card.name} #${card.number}`
                            : `Carta #${entry.cardId}`);
                        const setInfo =
                          entry.customSet ||
                          (card ? `${card.rarity}` : "Catalogada");
                        return (
                          <li
                            key={entry.key}
                            className="flex items-center justify-between gap-3 rounded-2xl border border-border/80 bg-card/60 px-4 py-3 shadow-xs"
                          >
                            <div className="min-w-0 flex-1">
                              <span className="font-bold text-foreground text-xs sm:text-sm block truncate">
                                {displayName}
                              </span>
                              <span className="text-[11px] text-muted-foreground ">
                                {setInfo} · {entry.quantity} unidad(es)
                              </span>
                            </div>
                            <button
                              type="button"
                              aria-label="Quitar"
                              onClick={() =>
                                setEntries((prev) =>
                                  prev.filter((p) => p.key !== entry.key),
                                )
                              }
                              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-heading text-lg font-bold text-foreground">
                    Paso 2: Seleccionar Plan de Servicio de Laboratorio
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5 ">
                    Todos los planes incluyen 5 subgrados analíticos,
                    encapsulado y código QR inmutable.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {services
                    .filter((s) => s.isActive)
                    .map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          setServiceId(s.id);
                          setError(null);
                        }}
                        className={cn(
                          "rounded-2xl border p-5 text-left transition-all cursor-pointer relative space-y-3",
                          effectiveServiceId === s.id
                            ? "border-gold bg-card/90 ring-1 ring-gold shadow-lg shadow-gold/10"
                            : "border-border/80 bg-card/60 hover:bg-card",
                        )}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-heading text-sm font-bold text-foreground">
                            {s.name}
                          </span>
                          <Award className="h-4 w-4 text-gold" />
                        </div>
                        <span className="block font-heading text-2xl font-black text-gold tabular-nums">
                          {formatARS(s.pricePerCard)}
                        </span>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                          Turnaround:{" "}
                          <strong>
                            {s.minDays} a {s.maxDays} días hábiles
                          </strong>{" "}
                          de laboratorio.
                        </p>
                      </button>
                    ))}
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-heading text-lg font-bold text-foreground">
                    Paso 3: Envío Postal y Medio de Pago
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5 ">
                    Logística oficial con seguimiento digital punto a punto.
                  </p>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-muted-foreground">
                    Tipo de Destino
                  </label>
                  <div className="flex gap-2">
                    {[
                      {
                        id: "domestic" as const,
                        label: "Nacional (Correo Argentino)",
                      },
                      {
                        id: "international" as const,
                        label: "Internacional (DHL Express)",
                      },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setShippingType(opt.id)}
                        className={cn(
                          "rounded-xl px-4 py-2 text-xs font-bold transition-colors cursor-pointer",
                          shippingType === opt.id
                            ? "bg-gold text-gold-foreground shadow-xs"
                            : "border border-border/80 bg-card text-muted-foreground hover:text-foreground",
                        )}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {!useNewAddress ? (
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-muted-foreground">
                      Dirección Guardada
                    </label>
                    <div className="space-y-2">
                      {addresses.map((a) => (
                        <label
                          key={a.id}
                          className={cn(
                            "flex cursor-pointer items-start gap-3 rounded-2xl border p-3.5 transition-colors",
                            addressId === a.id
                              ? "border-gold/50 bg-gold/10"
                              : "border-border/80 bg-card/60",
                          )}
                        >
                          <input
                            type="radio"
                            name="addressId"
                            value={a.id}
                            checked={addressId === a.id}
                            onChange={() => setAddressId(a.id)}
                            className="mt-0.5 accent-gold"
                          />
                          <div className="text-xs space-y-0.5">
                            <strong className="font-bold text-foreground">
                              {a.street}
                            </strong>
                            <p className="text-muted-foreground">
                              {a.city}, {a.region} — CP {a.postalCode} (
                              {a.country})
                            </p>
                          </div>
                        </label>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => setUseNewAddress(true)}
                      className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-gold hover:underline cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Usar una nueva dirección</span>
                    </button>
                  </div>
                ) : (
                  <form
                    id="new-address-form"
                    className="grid gap-3 rounded-2xl border border-border/80 bg-card/60 p-5 sm:grid-cols-2 text-xs "
                  >
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="na-street"
                        className="font-bold text-muted-foreground"
                      >
                        Calle y Número
                      </label>
                      <input
                        id="na-street"
                        name="street"
                        required
                        minLength={5}
                        placeholder="Ej. Av. Santa Fe 1234, Piso 4B"
                        className="mt-1 h-9 w-full rounded-xl border border-border bg-background px-3 text-foreground"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="na-city"
                        className="font-bold text-muted-foreground"
                      >
                        Ciudad / Localidad
                      </label>
                      <input
                        id="na-city"
                        name="city"
                        required
                        minLength={2}
                        placeholder="Ej. Rosario"
                        className="mt-1 h-9 w-full rounded-xl border border-border bg-background px-3 text-foreground"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="na-region"
                        className="font-bold text-muted-foreground"
                      >
                        Provincia
                      </label>
                      <input
                        id="na-region"
                        name="region"
                        required
                        minLength={2}
                        placeholder="Ej. Santa Fe"
                        className="mt-1 h-9 w-full rounded-xl border border-border bg-background px-3 text-foreground"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="na-postal"
                        className="font-bold text-muted-foreground"
                      >
                        Código Postal
                      </label>
                      <input
                        id="na-postal"
                        name="postalCode"
                        required
                        minLength={3}
                        placeholder="Ej. 1414"
                        className="mt-1 h-9 w-full rounded-xl border border-border bg-background px-3 text-foreground"
                      />
                    </div>
                    <div>
                      <CountrySelect
                        id="na-country"
                        name="country"
                        label="País"
                        value={newCountry}
                        onChange={(name) => setNewCountry(name)}
                        required
                      />
                    </div>
                  </form>
                )}

                <div className="space-y-2">
                  <label className="text-xs font-bold text-muted-foreground">
                    Método de Pago
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("mercadopago")}
                      className={cn(
                        "rounded-xl px-4 py-2.5 text-xs font-bold transition-colors cursor-pointer",
                        paymentMethod === "mercadopago"
                          ? "bg-gold text-gold-foreground"
                          : "border border-border/80 bg-card text-muted-foreground hover:text-foreground",
                      )}
                    >
                      Mercado Pago (Tarjetas / Cuotas)
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("transfer")}
                      className={cn(
                        "rounded-xl px-4 py-2.5 text-xs font-bold transition-colors cursor-pointer",
                        paymentMethod === "transfer"
                          ? "bg-gold text-gold-foreground"
                          : "border border-border/80 bg-card text-muted-foreground hover:text-foreground",
                      )}
                    >
                      Transferencia Directa (10% OFF)
                    </button>
                  </div>
                </div>

                <div className="flex items-end gap-2 pt-2">
                  <div className="flex-1 max-w-xs">
                    <label
                      htmlFor="discount-code"
                      className="text-xs font-bold text-muted-foreground"
                    >
                      Cupón de Descuento
                    </label>
                    <input
                      id="discount-code"
                      value={discountCode}
                      onChange={(e) => setDiscountCode(e.target.value)}
                      placeholder="Ej: ROYAL10"
                      className="mt-1 h-9 w-full rounded-xl border border-border bg-card px-3 text-xs uppercase text-foreground"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={applyDiscount}
                    className="h-9 rounded-xl border border-gold/40 bg-gold/10 px-4 text-xs font-bold text-gold hover:bg-gold/20 cursor-pointer"
                  >
                    Aplicar
                  </button>
                </div>
              </div>
            )}

            {step === 4 && totals && service && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-heading text-lg font-bold text-foreground">
                    Paso 4: Revisión y Confirmación
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5 ">
                    Verifica los datos antes de emitir tu solicitud a
                    laboratorio.
                  </p>
                </div>

                <div className="rounded-2xl border border-border/80 bg-card/60 p-6 space-y-4 text-xs">
                  <div className="flex justify-between border-b border-border/40 pb-2">
                    <span className="text-muted-foreground">
                      Servicio Contratado:
                    </span>
                    <span className="font-bold text-foreground">
                      {service.name}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-border/40 pb-2">
                    <span className="text-muted-foreground">
                      Cantidad de Ejemplares:
                    </span>
                    <span className="font-bold text-foreground">
                      {effectiveEntries.reduce((acc, e) => acc + e.quantity, 0)}{" "}
                      pieza(s)
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-border/40 pb-2">
                    <span className="text-muted-foreground">
                      Subtotal Graduación:
                    </span>
                    <span className="font-bold text-foreground">
                      {formatARS(totals.subtotal)}
                    </span>
                  </div>
                  {discountApplied && discountApplied.amount > 0 && (
                    <div className="flex justify-between border-b border-border/40 pb-2 text-emerald">
                      <span>Descuento ({discountApplied.label}):</span>
                      <span className="font-bold">
                        - {formatARS(discountApplied.amount)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between border-b border-border/40 pb-2">
                    <span className="text-muted-foreground">
                      Costo de Retorno Postal:
                    </span>
                    <span className="font-bold text-foreground">
                      {formatARS(totals.shippingCost)}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 text-base font-black text-gold">
                    <span>TOTAL FINAL:</span>
                    <span>{formatARS(totals.total)}</span>
                  </div>
                </div>

                <div className="rounded-2xl border border-gold/30 bg-card/60 p-4 space-y-1.5 text-xs text-muted-foreground">
                  <div className="flex items-center gap-2 text-gold font-bold">
                    <ShieldCheck className="h-4 w-4" />
                    <span>Protocolo de Custodia y Despacho Postal</span>
                  </div>
                  <p className="leading-relaxed">
                    Al confirmar la orden, el cliente declara aceptar que los
                    servicios de certificación y graduación ejecutados no son
                    reembolsables y que el transporte postal se rige por el
                    seguimiento oficial de la empresa logística designada.
                  </p>
                </div>

                {role === "admin" && (
                  <div className="rounded-2xl border border-gold/50 bg-gold/10 p-5 space-y-4 text-xs mt-4">
                    <div className="flex items-center gap-2 text-gold font-bold mb-2">
                      <Sparkles className="h-4 w-4" />
                      <span>Carga Asistida de Cliente (Admin)</span>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="font-bold text-muted-foreground">
                          Canal de Origen
                        </label>
                        <select
                          value={adminClientChannel}
                          onChange={(e) =>
                            setAdminClientChannel(e.target.value)
                          }
                          className="mt-1 h-9 w-full rounded-xl border border-gold/30 bg-background px-3 text-foreground"
                        >
                          <option value="whatsapp">WhatsApp</option>
                          <option value="instagram">Instagram</option>
                          <option value="mostrador">
                            Mostrador / Presencial
                          </option>
                        </select>
                      </div>
                      <div>
                        <label className="font-bold text-muted-foreground">
                          Nombre Completo del Cliente
                        </label>
                        <input
                          type="text"
                          value={adminClientName}
                          onChange={(e) => setAdminClientName(e.target.value)}
                          placeholder="Ej. Juan Pérez"
                          className="mt-1 h-9 w-full rounded-xl border border-gold/30 bg-background px-3 text-foreground"
                        />
                      </div>
                      <div>
                        <label className="font-bold text-muted-foreground">
                          Teléfono / WhatsApp
                        </label>
                        <input
                          type="text"
                          value={adminClientPhone}
                          onChange={(e) => setAdminClientPhone(e.target.value)}
                          placeholder="Ej. +54 9 11 1234-5678"
                          className="mt-1 h-9 w-full rounded-xl border border-gold/30 bg-background px-3 text-foreground"
                        />
                      </div>
                      <div>
                        <label className="font-bold text-muted-foreground">
                          Usuario Instagram (Opcional)
                        </label>
                        <input
                          type="text"
                          value={adminClientIG}
                          onChange={(e) => setAdminClientIG(e.target.value)}
                          placeholder="Ej. @juanperez"
                          className="mt-1 h-9 w-full rounded-xl border border-gold/30 bg-background px-3 text-foreground"
                        />
                      </div>
                    </div>
                    <div className="pt-2">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={adminVerifyTransfer}
                          onChange={(e) =>
                            setAdminVerifyTransfer(e.target.checked)
                          }
                          className="accent-gold h-4 w-4"
                        />
                        <span className="font-bold text-foreground">
                          Confirmación Inmediata de Pago (Transferencia
                          Verificada)
                        </span>
                      </label>
                      <p className="text-[10px] text-muted-foreground ml-6 mt-1">
                        Al marcar esta opción, la orden ingresará directamente
                        como pagada, sin requerir pasarela de pago.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {error && (
          <p className="mt-4 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs font-bold text-destructive">
            {error}
          </p>
        )}

        <div className="mt-8 flex items-center justify-between border-t border-border/60 pt-6">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-border/80 bg-card px-4 text-xs font-bold text-foreground hover:bg-muted transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Anterior</span>
            </button>
          ) : (
            <div />
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-gold px-6 text-xs font-bold text-gold-foreground hover:scale-[1.02] transition-all cursor-pointer hover:bg-gold/90 shadow-sm"
            >
              <span>Siguiente</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handlePay}
              disabled={submitting}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-gold px-8 text-xs font-black text-gold-foreground shadow-lg hover:scale-[1.02] transition-all cursor-pointer disabled:opacity-50 hover:bg-gold/90"
            >
              {submitting ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  <span>Generando Solicitud...</span>
                </>
              ) : role === "admin" ? (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>Confirmar y Cargar Pedido Verificado</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>Confirmar Orden y Proceder al Pago</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
