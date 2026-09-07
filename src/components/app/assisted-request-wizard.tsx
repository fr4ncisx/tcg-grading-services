"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  User,
  Phone,
  MapPin,
  Mail,
  Plus,
  Trash2,
  CheckCircle2,
  Copy,
  ExternalLink,
  ShieldCheck,
  Award,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  MessageSquare,
  FileText,
} from "lucide-react";
import type { Service, SystemSettings } from "@/lib/data/types";
import type { Card, CardSet, Game } from "@/lib/data/catalog";
import { calculateTotals } from "@/lib/data/calculations";
import { formatARS } from "@/lib/data/format";
import { cn } from "@/lib/utils";

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="2"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

interface AssistedWizardItem {
  key: string;
  cardId: number;
  quantity: number;
  expectedGrade: string;
}

interface AssistedRequestWizardProps {
  games: Game[];
  sets: CardSet[];
  cards: Card[];
  services: Service[];
  settings: SystemSettings;
}

const CHANNELS = [
  {
    id: "whatsapp",
    label: "WhatsApp",
    icon: MessageSquare,
    color: "text-emerald-400 border-emerald-500/30 bg-emerald-500/10",
  },
  {
    id: "instagram",
    label: "Instagram",
    icon: InstagramIcon,
    color: "text-pink-400 border-pink-500/30 bg-pink-500/10",
  },
  {
    id: "counter",
    label: "Mostrador",
    icon: User,
    color: "text-gold border-gold/30 bg-gold/10",
  },
  {
    id: "other",
    label: "Otro Canal",
    icon: FileText,
    color: "text-blue-400 border-blue-500/30 bg-blue-500/10",
  },
] as const;

export function AssistedRequestWizard({
  games,
  sets,
  cards,
  services,
}: AssistedRequestWizardProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  const [channel, setChannel] = useState<
    "whatsapp" | "instagram" | "counter" | "other"
  >("whatsapp");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [instagram, setInstagram] = useState("");
  const [address, setAddress] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");

  const [selectedServiceId, setSelectedServiceId] = useState<number>(() => {
    const active = services.filter((s) => s.isActive);
    return active[0]?.id ?? 1;
  });
  const [shippingType, setShippingType] = useState<
    "standard" | "express" | "pickup"
  >("standard");

  const [selectedGameId, setSelectedGameId] = useState<number>(
    games[0]?.id ?? 1,
  );
  const [selectedSetId, setSelectedSetId] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState("");

  const [items, setItems] = useState<AssistedWizardItem[]>([
    {
      key: "initial-1",
      cardId: cards[0]?.id ?? 1,
      quantity: 1,
      expectedGrade: "10",
    },
  ]);

  const [submitting, setSubmitting] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<{
    orderNumber: string;
    trackingNumber: string;
    whatsappShareMessage: string;
  } | null>(null);
  const [copiedMessage, setCopiedMessage] = useState(false);

  const currentService = useMemo(() => {
    return services.find((s) => s.id === selectedServiceId) ?? services[0];
  }, [services, selectedServiceId]);

  const availableSets = useMemo(() => {
    return sets.filter((s) => s.gameId === selectedGameId);
  }, [sets, selectedGameId]);

  const filteredCards = useMemo(() => {
    return cards.filter((c) => {
      const matchSet = selectedSetId > 0 ? c.setId === selectedSetId : true;
      const matchQuery = searchQuery
        ? c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.number.toLowerCase().includes(searchQuery.toLowerCase())
        : true;
      return matchSet && matchQuery;
    });
  }, [cards, selectedSetId, searchQuery]);

  const totals = useMemo(() => {
    if (!currentService) return { subtotal: 0, shippingCost: 0, total: 0 };
    return calculateTotals(
      items.map((i) => ({ ...i, id: i.key, requestId: "" })),
      currentService.pricePerCard,
      shippingType,
    );
  }, [items, currentService, shippingType]);

  function addItem(cardId: number) {
    const existingIndex = items.findIndex((i) => i.cardId === cardId);
    if (existingIndex >= 0) {
      setItems((prev) =>
        prev.map((i, idx) =>
          idx === existingIndex ? { ...i, quantity: i.quantity + 1 } : i,
        ),
      );
    } else {
      setItems((prev) => [
        ...prev,
        {
          key: `item-${Date.now()}-${crypto.randomUUID().split("-")[0]}`,
          cardId,
          quantity: 1,
          expectedGrade: "10",
        },
      ]);
    }
    toast.success("Carta agregada al pedido");
  }

  function removeItem(key: string) {
    if (items.length <= 1) {
      toast.error("El pedido debe contener al menos una carta");
      return;
    }
    setItems((prev) => prev.filter((i) => i.key !== key));
  }

  function updateItemQuantity(key: string, qty: number) {
    const clamped = Math.max(1, Math.min(100, qty));
    setItems((prev) =>
      prev.map((i) => (i.key === key ? { ...i, quantity: clamped } : i)),
    );
  }

  function validateStep1() {
    if (!name.trim() || name.trim().length < 2) {
      toast.error("Ingresá el nombre completo del cliente");
      return false;
    }
    if (!phone.trim() || phone.trim().length < 6) {
      toast.error("Ingresá un número de teléfono o WhatsApp válido");
      return false;
    }
    if (!address.trim() || address.trim().length < 5) {
      toast.error("Ingresá el domicilio o localidad de entrega");
      return false;
    }
    return true;
  }

  async function handleSubmitOrder() {
    if (!validateStep1()) {
      setStep(1);
      return;
    }
    if (items.length === 0) {
      toast.error("Debes incluir al menos una carta");
      setStep(2);
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/admin/requests/assisted", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientInfo: {
            name: name.trim(),
            phone: phone.trim(),
            instagram: instagram.trim() || undefined,
            address: address.trim(),
            channel,
            email: email.trim() || undefined,
            notes: notes.trim() || undefined,
          },
          serviceId: selectedServiceId,
          shippingType,
          items: items.map((i) => ({
            cardId: i.cardId,
            quantity: i.quantity,
            expectedGrade: i.expectedGrade,
          })),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(
          data.error || "No se pudo registrar el pedido asistido",
        );
      }

      setCreatedOrder({
        orderNumber: data.orderNumber,
        trackingNumber: data.trackingNumber,
        whatsappShareMessage: data.whatsappShareMessage,
      });
      setStep(4);
      toast.success("Pedido asistido registrado y marcado como pago con éxito");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error inesperado");
    } finally {
      setSubmitting(false);
    }
  }

  function handleCopyWhatsAppMessage() {
    if (!createdOrder?.whatsappShareMessage) return;
    navigator.clipboard.writeText(createdOrder.whatsappShareMessage);
    setCopiedMessage(true);
    toast.success("Mensaje para WhatsApp copiado al portapapeles");
    setTimeout(() => setCopiedMessage(false), 2500);
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-white/8 pb-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-3 py-0.5 text-[11px] font-bold text-gold uppercase tracking-wider mb-1.5">
            <Sparkles className="h-3.5 w-3.5" />
            Mesa de Administración
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground font-heading">
            Carga Asistida de Pedido de Cliente
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Registro directo para clientes de WhatsApp, Instagram o mostrador
            con confirmación inmediata de pago.
          </p>
        </div>

        {step < 4 && (
          <div className="flex items-center gap-1.5 bg-white/2 border border-white/8 p-1 rounded-xl text-xs font-semibold">
            <button
              type="button"
              onClick={() => setStep(1)}
              className={cn(
                "px-3 py-1.5 rounded-lg transition-all cursor-pointer",
                step === 1
                  ? "bg-gold text-gold-foreground font-bold"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              1. Cliente
            </button>
            <button
              type="button"
              onClick={() => {
                if (validateStep1()) setStep(2);
              }}
              className={cn(
                "px-3 py-1.5 rounded-lg transition-all cursor-pointer",
                step === 2
                  ? "bg-gold text-gold-foreground font-bold"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              2. Cartas y Servicio
            </button>
            <button
              type="button"
              onClick={() => {
                if (validateStep1()) setStep(3);
              }}
              className={cn(
                "px-3 py-1.5 rounded-lg transition-all cursor-pointer",
                step === 3
                  ? "bg-gold text-gold-foreground font-bold"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              3. Confirmar
            </button>
          </div>
        )}
      </div>

      {step === 1 && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-white/8 bg-card p-6 space-y-5">
            <h2 className="text-base font-bold text-foreground flex items-center gap-2">
              <User className="h-4 w-4 text-gold" />
              Canal de Origen del Cliente
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {CHANNELS.map((item) => {
                const Icon = item.icon;
                const isSelected = channel === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setChannel(item.id)}
                    className={cn(
                      "flex flex-col items-center justify-center p-4 rounded-xl border text-xs font-bold gap-2 transition-all cursor-pointer select-none",
                      isSelected
                        ? item.color + " ring-1 ring-gold/40 scale-[1.02]"
                        : "border-white/8 bg-white/2 text-muted-foreground hover:bg-white/2 hover:text-foreground",
                    )}
                  >
                    <Icon className="h-5 w-5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-muted-foreground flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5 text-gold" />
                  Nombre Completo del Cliente *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Juan Martín Pérez"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-white/10 bg-background text-foreground text-xs focus:outline-none focus:border-gold/60 focus:ring-1 focus:ring-gold/50"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-muted-foreground flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-emerald-400" />
                  Teléfono / WhatsApp *
                </label>
                <input
                  type="tel"
                  required
                  placeholder="Ej. +54 9 11 4455-6677"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-white/10 bg-background text-foreground text-xs focus:outline-none focus:border-gold/60 focus:ring-1 focus:ring-gold/50"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-muted-foreground flex items-center gap-1.5">
                  <InstagramIcon className="h-3.5 w-3.5 text-pink-400" />
                  Usuario de Instagram (Opcional)
                </label>
                <input
                  type="text"
                  placeholder="Ej. @colecciones_tcg"
                  value={instagram}
                  onChange={(e) => setInstagram(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-white/10 bg-background text-foreground text-xs focus:outline-none focus:border-gold/60 focus:ring-1 focus:ring-gold/50"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-muted-foreground flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-blue-400" />
                  Correo Electrónico (Opcional)
                </label>
                <input
                  type="email"
                  placeholder="cliente@ejemplo.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-white/10 bg-background text-foreground text-xs focus:outline-none focus:border-gold/60 focus:ring-1 focus:ring-gold/50"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-muted-foreground flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-gold" />
                Domicilio de Retorno y Entrega Postal *
              </label>
              <textarea
                rows={2}
                required
                placeholder="Calle, Número, Piso/Depto, Código Postal, Localidad y Provincia..."
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full p-3.5 rounded-xl border border-white/10 bg-background text-foreground text-xs focus:outline-none focus:border-gold/60 focus:ring-1 focus:ring-gold/50"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-muted-foreground flex items-center gap-1.5">
                <FileText className="h-3.5 w-3.5 text-muted-foreground" />
                Observaciones o Notas Internas del Pedido (Opcional)
              </label>
              <textarea
                rows={2}
                placeholder="Detalles acordados por chat, comprobante de transferencia bancaria, etc."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full p-3.5 rounded-xl border border-white/10 bg-background text-foreground text-xs focus:outline-none focus:border-gold/60 focus:ring-1 focus:ring-gold/50"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                if (validateStep1()) setStep(2);
              }}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gold px-6 text-xs font-bold text-gold-foreground hover:bg-gold/90 transition-all cursor-pointer"
            >
              <span>Continuar a Cartas y Servicio</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-5">
              <div className="rounded-2xl border border-white/8 bg-card p-5 space-y-4">
                <h2 className="text-sm font-bold text-foreground flex items-center gap-2">
                  <Award className="h-4 w-4 text-gold" />
                  Catálogo de Cartas
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <select
                    value={selectedGameId}
                    onChange={(e) => {
                      setSelectedGameId(Number(e.target.value));
                      setSelectedSetId(0);
                    }}
                    className="h-10 px-3 rounded-xl border border-white/10 bg-background text-foreground text-xs focus:outline-none"
                  >
                    {games.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.name}
                      </option>
                    ))}
                  </select>

                  <select
                    value={selectedSetId}
                    onChange={(e) => setSelectedSetId(Number(e.target.value))}
                    className="h-10 px-3 rounded-xl border border-white/10 bg-background text-foreground text-xs focus:outline-none"
                  >
                    <option value={0}>Todos los Sets</option>
                    {availableSets.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.year})
                      </option>
                    ))}
                  </select>

                  <input
                    type="text"
                    placeholder="Buscar carta o número..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="h-10 px-3 rounded-xl border border-white/10 bg-background text-foreground text-xs focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-72 overflow-y-auto pr-1">
                  {filteredCards.slice(0, 12).map((card) => (
                    <div
                      key={card.id}
                      className="flex items-center justify-between p-2.5 rounded-xl border border-white/8 bg-white/2 hover:bg-white/2 transition-all"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-foreground truncate">
                          {card.name}
                        </p>
                        <p className="text-[10px] text-muted-foreground truncate">
                          #{card.number} · {card.rarity}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => addItem(card.id)}
                        className="inline-flex h-8 items-center justify-center gap-1 rounded-lg bg-gold/10 border border-gold/30 px-2.5 text-[11px] font-bold text-gold hover:bg-gold/20 transition-all cursor-pointer shrink-0"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Agregar</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-white/8 bg-card p-5 space-y-3">
                <h2 className="text-sm font-bold text-foreground flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-emerald-400" />
                  Nivel de Servicio de Graduación
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {services
                    .filter((s) => s.isActive)
                    .map((srv) => {
                      const isSelected = selectedServiceId === srv.id;
                      return (
                        <button
                          key={srv.id}
                          type="button"
                          onClick={() => setSelectedServiceId(srv.id)}
                          className={cn(
                            "p-3.5 rounded-xl border text-left transition-all cursor-pointer select-none space-y-1",
                            isSelected
                              ? "border-gold bg-gold/10 ring-1 ring-gold/40"
                              : "border-white/8 bg-white/2 hover:bg-white/2",
                          )}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-foreground">
                              {srv.name}
                            </span>
                            <span className="text-xs font-mono font-bold text-gold">
                              {formatARS(srv.pricePerCard)}
                            </span>
                          </div>
                          <p className="text-[10px] text-muted-foreground">
                            Plazo: {srv.minDays} a {srv.maxDays} días hábiles
                          </p>
                        </button>
                      );
                    })}
                </div>
              </div>

              <div className="rounded-2xl border border-white/8 bg-card p-5 space-y-3">
                <h2 className="text-sm font-bold text-foreground flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-gold" />
                  Modalidad de Envío y Retorno
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    {
                      id: "standard",
                      label: "Envío Estándar",
                      desc: "Correo Argentino Clásico",
                    },
                    {
                      id: "express",
                      label: "Envío Express",
                      desc: "Entrega Prioritaria 24-48h",
                    },
                    {
                      id: "pickup",
                      label: "Retiro en Punto",
                      desc: "Pick-up en laboratorio",
                    },
                  ].map((shp) => (
                    <button
                      key={shp.id}
                      type="button"
                      onClick={() =>
                        setShippingType(
                          shp.id as "standard" | "express" | "pickup",
                        )
                      }
                      className={cn(
                        "p-3 rounded-xl border text-left transition-all cursor-pointer select-none space-y-0.5",
                        shippingType === shp.id
                          ? "border-gold bg-gold/10 ring-1 ring-gold/40"
                          : "border-white/8 bg-white/2 hover:bg-white/2",
                      )}
                    >
                      <span className="text-xs font-bold text-foreground block">
                        {shp.label}
                      </span>
                      <span className="text-[10px] text-muted-foreground block">
                        {shp.desc}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="rounded-2xl border border-white/8 bg-card p-5 space-y-4">
                <h2 className="text-sm font-bold text-foreground">
                  Cartas Seleccionadas (
                  {items.reduce((acc, i) => acc + i.quantity, 0)})
                </h2>

                <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                  {items.map((item) => {
                    const card = cards.find((c) => c.id === item.cardId);
                    return (
                      <div
                        key={item.key}
                        className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-white/8 bg-background/50"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-foreground truncate">
                            {card?.name || "Carta"}
                          </p>
                          <p className="text-[10px] text-muted-foreground">
                            #{card?.number}
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <input
                            type="number"
                            min={1}
                            max={100}
                            value={item.quantity}
                            onChange={(e) =>
                              updateItemQuantity(
                                item.key,
                                parseInt(e.target.value, 10) || 1,
                              )
                            }
                            className="w-12 h-7 rounded-lg border border-white/10 bg-background text-center text-xs font-bold"
                          />
                          <button
                            type="button"
                            onClick={() => removeItem(item.key)}
                            className="h-7 w-7 rounded-lg border border-rose-500/20 text-rose-400 hover:bg-rose-500/10 flex items-center justify-center cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="border-t border-white/8 pt-3 space-y-1.5 text-xs">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Subtotal Cartas:</span>
                    <span className="font-mono">
                      {formatARS(totals.subtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Envío:</span>
                    <span className="font-mono">
                      {formatARS(totals.shippingCost)}
                    </span>
                  </div>
                  <div className="flex justify-between font-bold text-foreground text-sm pt-1 border-t border-white/8">
                    <span>Total Estimado:</span>
                    <span className="font-mono text-gold">
                      {formatARS(totals.total)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/2 px-5 text-xs font-bold text-foreground hover:bg-white/2 transition-all cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Volver a Datos de Cliente</span>
            </button>
            <button
              type="button"
              onClick={() => setStep(3)}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gold px-6 text-xs font-bold text-gold-foreground hover:bg-gold/90 transition-all cursor-pointer"
            >
              <span>Continuar a Confirmación</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-white/8 bg-card p-6 space-y-6">
            <div className="flex items-center gap-3 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <div className="text-xs">
                <p className="font-bold">Pago Verificado por Administrador</p>
                <p className="text-emerald-400/80 mt-0.5">
                  Este pedido se creará automáticamente en estado{" "}
                  <strong>Confirmado (paid)</strong> con comprobante de canal
                  asignado.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-3 rounded-xl border border-white/8 bg-white/2 p-4">
                <h3 className="text-xs font-bold text-gold uppercase tracking-wider">
                  Resumen del Cliente
                </h3>
                <div className="space-y-1 text-xs">
                  <p>
                    <strong className="text-muted-foreground">Nombre:</strong>{" "}
                    {name}
                  </p>
                  <p>
                    <strong className="text-muted-foreground">Canal:</strong>{" "}
                    {channel.toUpperCase()}
                  </p>
                  <p>
                    <strong className="text-muted-foreground">Teléfono:</strong>{" "}
                    {phone}
                  </p>
                  {instagram && (
                    <p>
                      <strong className="text-muted-foreground">
                        Instagram:
                      </strong>{" "}
                      {instagram}
                    </p>
                  )}
                  {email && (
                    <p>
                      <strong className="text-muted-foreground">Email:</strong>{" "}
                      {email}
                    </p>
                  )}
                  <p>
                    <strong className="text-muted-foreground">
                      Dirección:
                    </strong>{" "}
                    {address}
                  </p>
                </div>
              </div>

              <div className="space-y-3 rounded-xl border border-white/8 bg-white/2 p-4">
                <h3 className="text-xs font-bold text-gold uppercase tracking-wider">
                  Resumen de Graduación
                </h3>
                <div className="space-y-1 text-xs">
                  <p>
                    <strong className="text-muted-foreground">Servicio:</strong>{" "}
                    {currentService?.name}
                  </p>
                  <p>
                    <strong className="text-muted-foreground">
                      Plazo Estimado:
                    </strong>{" "}
                    {currentService?.estimatedDays} días hábiles
                  </p>
                  <p>
                    <strong className="text-muted-foreground">
                      Cantidad de Cartas:
                    </strong>{" "}
                    {items.reduce((acc, i) => acc + i.quantity, 0)}
                  </p>
                  <p>
                    <strong className="text-muted-foreground">
                      Total Arancel:
                    </strong>{" "}
                    <span className="font-mono text-gold font-bold">
                      {formatARS(totals.total)}
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/2 px-5 text-xs font-bold text-foreground hover:bg-white/2 transition-all cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Modificar Cartas</span>
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={handleSubmitOrder}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-gold px-8 text-sm font-bold text-gold-foreground hover:bg-gold/90 transition-all cursor-pointer disabled:opacity-50"
            >
              <CheckCircle2 className="h-5 w-5" />
              <span>
                {submitting
                  ? "Registrando Pedido..."
                  : "Confirmar y Registrar Pedido"}
              </span>
            </button>
          </div>
        </div>
      )}

      {step === 4 && createdOrder && (
        <div className="rounded-3xl border border-gold/40 bg-card p-8 sm:p-10 text-center space-y-6 shadow-2xl">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-500/40 bg-emerald-500/10 text-emerald-400">
            <CheckCircle2 className="h-8 w-8" />
          </div>

          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-400 tracking-wider uppercase">
              Orden Creada y Pagada
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground font-heading">
              Pedido {createdOrder.orderNumber} Registrado
            </h2>
            <p className="text-xs text-muted-foreground max-w-md mx-auto">
              El pedido para <strong>{name}</strong> fue cargado en la base de
              datos oficial con el código de seguimiento asignado.
            </p>
          </div>

          <div className="mx-auto max-w-sm rounded-2xl border border-white/10 bg-background/60 p-4 space-y-2 text-left">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground font-medium">
                Tracking Number:
              </span>
              <code className="font-mono font-bold text-gold text-sm">
                {createdOrder.trackingNumber}
              </code>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground font-medium">
                Canal de Ingreso:
              </span>
              <span className="font-bold text-foreground uppercase">
                {channel}
              </span>
            </div>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleCopyWhatsAppMessage}
              className="w-full sm:w-auto inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 text-xs font-black text-slate-950 shadow-lg hover:bg-emerald-400 transition-all cursor-pointer"
            >
              {copiedMessage ? (
                <CheckCircle2 className="h-4 w-4" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
              <span>
                {copiedMessage
                  ? "¡Copiado al Portapapeles!"
                  : "Copiar mensaje para WhatsApp"}
              </span>
            </button>

            {phone && (
              <a
                href={`https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(createdOrder.whatsappShareMessage)}`}
                target="_blank"
                rel="noreferrer"
                className="w-full sm:w-auto inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-white/12 bg-white/2 px-6 text-xs font-bold text-foreground hover:bg-white/2 transition-all cursor-pointer"
              >
                <ExternalLink className="h-4 w-4 text-emerald-400" />
                <span>Abrir Chat de WhatsApp</span>
              </a>
            )}
          </div>

          <div className="pt-4 border-t border-white/8 flex items-center justify-center gap-4 text-xs font-semibold">
            <button
              type="button"
              onClick={() => {
                setName("");
                setPhone("");
                setInstagram("");
                setAddress("");
                setEmail("");
                setNotes("");
                setCreatedOrder(null);
                setStep(1);
              }}
              className="text-gold hover:underline cursor-pointer"
            >
              Cargar Otro Pedido
            </button>
            <span className="text-muted-foreground">·</span>
            <Link
              href="/dashboard/admin"
              className="text-muted-foreground hover:text-foreground"
            >
              Volver al Panel de Administración
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
