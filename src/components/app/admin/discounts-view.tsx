"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  Dices,
  Plus,
  Sparkles,
  Tag,
  Trash2,
} from "lucide-react";
import type {
  DiscountCode,
  LoyaltyRule,
  LoyaltyTriggerType,
} from "@/lib/data/types";
import { discountLabel } from "@/lib/data/discounts";
import { formatARS, formatDate } from "@/lib/data/format";
import { toggleDiscountActive } from "@/app/(app)/dashboard/admin/actions";
import { cn } from "@/lib/utils";

interface AdminDiscountsViewProps {
  initialDiscounts: DiscountCode[];
  initialLoyaltyRules?: LoyaltyRule[];
}

export function AdminDiscountsView({
  initialDiscounts,
  initialLoyaltyRules = [],
}: AdminDiscountsViewProps) {
  const [activeTab, setActiveTab] = useState<"coupons" | "loyalty">("coupons");
  const [discounts, setDiscounts] = useState(initialDiscounts);
  const [loyaltyRules, setLoyaltyRules] = useState(initialLoyaltyRules);
  const [pending, setPending] = useState(false);
  const [showCreateCoupon, setShowCreateCoupon] = useState(false);
  const [showCreateRule, setShowCreateRule] = useState(false);

  const [couponCode, setCouponCode] = useState("");
  const [couponType, setCouponType] = useState<"percentage" | "fixed">(
    "percentage",
  );
  const [couponValue, setCouponValue] = useState<number | "">("");
  const [couponScope, setCouponScope] = useState<"global" | "individual">(
    "global",
  );
  const [couponAssignedUser, setCouponAssignedUser] = useState<string>("");
  const [couponMaxUses, setCouponMaxUses] = useState<number>(100);
  const [couponExpiresAt, setCouponExpiresAt] = useState<string>("");
  const [couponOncePerUser, setCouponOncePerUser] = useState<boolean>(true);

  const [ruleName, setRuleName] = useState("");
  const [ruleTrigger, setRuleTrigger] =
    useState<LoyaltyTriggerType>("orders_count");
  const [ruleThreshold, setRuleThreshold] = useState<number | "">("");
  const [ruleDiscountType, setRuleDiscountType] = useState<
    "percentage" | "fixed"
  >("percentage");
  const [ruleDiscountValue, setRuleDiscountValue] = useState<number | "">("");
  const [ruleValidityDays, setRuleValidityDays] = useState<number>(30);

  function generateRandomCoupon() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let res = "ROYAL-";
    for (let i = 0; i < 6; i++) {
      res += chars.charAt(
        crypto.getRandomValues(new Uint32Array(1))[0] % chars.length,
      );
    }
    setCouponCode(res);
  }

  async function handleCreateCoupon(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!couponCode.trim() || !couponValue || Number(couponValue) <= 0) {
      toast.error("Por favor completa el código y un valor válido");
      return;
    }
    setPending(true);
    try {
      const res = await fetch("/api/admin/discounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: couponCode.trim().toUpperCase(),
          type: couponType,
          value: Number(couponValue),
          scope: couponScope,
          assignedUserId:
            couponScope === "individual" && couponAssignedUser
              ? Number(couponAssignedUser)
              : undefined,
          maxUses: Number(couponMaxUses) || 100,
          expiresAt: couponExpiresAt
            ? new Date(couponExpiresAt).toISOString()
            : undefined,
          oncePerUser: couponOncePerUser,
        }),
      });
      const body = await res.json();
      if (!res.ok) {
        toast.error(body.error ?? "No se pudo crear el cupón");
        return;
      }
      toast.success("Cupón creado exitosamente");
      setDiscounts((prev) => [...prev, body.discountCode as DiscountCode]);
      setShowCreateCoupon(false);
      setCouponCode("");
      setCouponValue("");
      setCouponExpiresAt("");
    } catch {
      toast.error("Error de conexión");
    } finally {
      setPending(false);
    }
  }

  async function handleToggleCoupon(id: number, isActive: boolean) {
    const result = await toggleDiscountActive(id, isActive);
    if (result.ok) {
      toast.success(result.message);
      setDiscounts((prev) =>
        prev.map((d) => (d.id === id ? { ...d, isActive } : d)),
      );
    } else {
      toast.error(result.message);
    }
  }

  async function handleCreateRule(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ruleName.trim() || !ruleThreshold || !ruleDiscountValue) {
      toast.error("Por favor completa todos los parámetros requeridos");
      return;
    }
    setPending(true);
    try {
      const res = await fetch("/api/admin/loyalty-rules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: ruleName.trim(),
          triggerType: ruleTrigger,
          threshold: Number(ruleThreshold),
          discountType: ruleDiscountType,
          discountValue: Number(ruleDiscountValue),
          validityDays: Number(ruleValidityDays) || 30,
        }),
      });
      const body = await res.json();
      if (!res.ok) {
        toast.error(body.error ?? "No se pudo crear la regla");
        return;
      }
      toast.success("Regla de fidelidad configurada");
      setLoyaltyRules((prev) => [...prev, body.loyaltyRule as LoyaltyRule]);
      setShowCreateRule(false);
      setRuleName("");
      setRuleThreshold("");
      setRuleDiscountValue("");
    } catch {
      toast.error("Error de conexión");
    } finally {
      setPending(false);
    }
  }

  async function handleToggleRule(rule: LoyaltyRule) {
    try {
      const nextActive = !rule.isActive;
      const res = await fetch(`/api/admin/loyalty-rules/${rule.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: nextActive }),
      });
      if (!res.ok) throw new Error();
      setLoyaltyRules((prev) =>
        prev.map((r) =>
          r.id === rule.id ? { ...r, isActive: nextActive } : r,
        ),
      );
      toast.success(nextActive ? "Regla activada" : "Regla pausada");
    } catch {
      toast.error("No se pudo actualizar el estado de la regla");
    }
  }

  async function handleDeleteRule(id: number) {
    if (!confirm("¿Deseas eliminar permanentemente esta regla de fidelidad?"))
      return;
    try {
      const res = await fetch(`/api/admin/loyalty-rules/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error();
      setLoyaltyRules((prev) => prev.filter((r) => r.id !== id));
      toast.success("Regla eliminada");
    } catch {
      toast.error("No se pudo eliminar la regla");
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-h1 font-semibold tracking-tight text-foreground">
            <Tag className="h-6 w-6 text-gold" aria-hidden />
            Promociones y Fidelidad
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Gestión de cupones manuales con restricciones y reglas de recompra
            automática.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {activeTab === "coupons" ? (
            <button
              type="button"
              onClick={() => setShowCreateCoupon(!showCreateCoupon)}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-gold px-4 text-sm font-semibold text-gold-foreground shadow-sm transition-colors hover:bg-gold/90 cursor-pointer"
            >
              <Plus className="h-4 w-4" aria-hidden />
              Nuevo Cupón
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowCreateRule(!showCreateRule)}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-gold px-4 text-sm font-semibold text-gold-foreground shadow-sm transition-colors hover:bg-gold/90 cursor-pointer"
            >
              <Sparkles className="h-4 w-4" aria-hidden />
              Nueva Regla de Fidelidad
            </button>
          )}
        </div>
      </div>

      <div className="flex border-b border-white/10 gap-6 text-sm">
        <button
          type="button"
          onClick={() => setActiveTab("coupons")}
          className={cn(
            "pb-3 font-semibold transition-colors relative cursor-pointer",
            activeTab === "coupons"
              ? "text-gold"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          Cupones Activos ({discounts.length})
          {activeTab === "coupons" && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gold" />
          )}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("loyalty")}
          className={cn(
            "pb-3 font-semibold transition-colors relative flex items-center gap-2 cursor-pointer",
            activeTab === "loyalty"
              ? "text-gold"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <Sparkles className="h-4 w-4 text-gold" />
          Reglas de Fidelidad Automática ({loyaltyRules.length})
          {activeTab === "loyalty" && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gold" />
          )}
        </button>
      </div>

      {activeTab === "coupons" && (
        <div className="space-y-6">
          {showCreateCoupon && (
            <form
              onSubmit={handleCreateCoupon}
              className="rounded-xl border border-white/10 bg-card p-6 shadow-xl space-y-4"
            >
              <h2 className="text-base font-bold text-foreground flex items-center gap-2">
                <Tag className="h-4 w-4 text-gold" />
                Crear Nuevo Cupón de Promoción
              </h2>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label
                    htmlFor="coupon-code"
                    className="text-xs font-bold uppercase tracking-wider text-muted-foreground"
                  >
                    Código
                  </label>
                  <div className="mt-1 flex gap-2">
                    <input
                      id="coupon-code"
                      value={couponCode}
                      onChange={(e) =>
                        setCouponCode(e.target.value.toUpperCase())
                      }
                      placeholder="EJ: EXPO26"
                      className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm font-mono uppercase focus-visible:ring-2 focus-visible:ring-gold"
                    />
                    <button
                      type="button"
                      onClick={generateRandomCoupon}
                      title="Generar código aleatorio"
                      className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/10 bg-white/5 text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                      <Dices className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="coupon-type"
                    className="text-xs font-bold uppercase tracking-wider text-muted-foreground"
                  >
                    Tipo de Descuento
                  </label>
                  <select
                    id="coupon-type"
                    value={couponType}
                    onChange={(e) =>
                      setCouponType(e.target.value as "percentage" | "fixed")
                    }
                    className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:ring-2 focus-visible:ring-gold"
                  >
                    <option value="percentage">Porcentaje (%)</option>
                    <option value="fixed">Monto Fijo ($ ARS)</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="coupon-value"
                    className="text-xs font-bold uppercase tracking-wider text-muted-foreground"
                  >
                    Valor ({couponType === "percentage" ? "%" : "ARS"})
                  </label>
                  <input
                    id="coupon-value"
                    type="number"
                    min={1}
                    value={couponValue}
                    onChange={(e) =>
                      setCouponValue(
                        e.target.value ? Number(e.target.value) : "",
                      )
                    }
                    placeholder={couponType === "percentage" ? "15" : "10000"}
                    className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm tabular-nums focus-visible:ring-2 focus-visible:ring-gold"
                  />
                </div>

                <div>
                  <label
                    htmlFor="coupon-max"
                    className="text-xs font-bold uppercase tracking-wider text-muted-foreground"
                  >
                    Usos Máximos Globales
                  </label>
                  <input
                    id="coupon-max"
                    type="number"
                    min={1}
                    value={couponMaxUses}
                    onChange={(e) => setCouponMaxUses(Number(e.target.value))}
                    className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm tabular-nums focus-visible:ring-2 focus-visible:ring-gold"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 pt-2">
                <div>
                  <label
                    htmlFor="coupon-expires"
                    className="text-xs font-bold uppercase tracking-wider text-muted-foreground"
                  >
                    Fecha y Hora de Vencimiento (Opcional)
                  </label>
                  <input
                    id="coupon-expires"
                    type="datetime-local"
                    value={couponExpiresAt}
                    onChange={(e) => setCouponExpiresAt(e.target.value)}
                    className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:ring-2 focus-visible:ring-gold"
                  />
                </div>

                <div>
                  <label
                    htmlFor="coupon-scope"
                    className="text-xs font-bold uppercase tracking-wider text-muted-foreground"
                  >
                    Alcance
                  </label>
                  <select
                    id="coupon-scope"
                    value={couponScope}
                    onChange={(e) =>
                      setCouponScope(e.target.value as "global" | "individual")
                    }
                    className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:ring-2 focus-visible:ring-gold"
                  >
                    <option value="global">Global (Cualquier usuario)</option>
                    <option value="individual">
                      Individual (Usuario específico)
                    </option>
                  </select>
                </div>

                {couponScope === "individual" && (
                  <div>
                    <label
                      htmlFor="coupon-assigned"
                      className="text-xs font-bold uppercase tracking-wider text-muted-foreground"
                    >
                      ID del Usuario
                    </label>
                    <input
                      id="coupon-assigned"
                      type="number"
                      value={couponAssignedUser}
                      onChange={(e) => setCouponAssignedUser(e.target.value)}
                      placeholder="ID de usuario (Ej: 1)"
                      className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:ring-2 focus-visible:ring-gold"
                    />
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-white/10">
                <label className="flex items-center gap-2 text-xs font-medium text-muted-foreground cursor-pointer">
                  <input
                    type="checkbox"
                    checked={couponOncePerUser}
                    onChange={(e) => setCouponOncePerUser(e.target.checked)}
                    className="h-4 w-4 rounded border-input bg-background accent-gold"
                  />
                  <span>Limitar estrictamente a 1 uso por usuario</span>
                </label>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowCreateCoupon(false)}
                    className="h-9 px-4 rounded-md border border-white/10 text-xs font-semibold hover:bg-white/5 cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={pending}
                    className="h-9 px-5 rounded-md bg-gold text-gold-foreground text-xs font-bold hover:bg-gold/90 disabled:opacity-50 cursor-pointer"
                  >
                    Guardar Cupón
                  </button>
                </div>
              </div>
            </form>
          )}

          <div className="overflow-x-auto rounded-xl border border-white/10 bg-card">
            <table className="w-full min-w-175 text-sm">
              <thead>
                <tr className="border-b border-white/10 bg-muted/40 text-left">
                  <th
                    scope="col"
                    className="px-4 py-3 font-semibold text-xs uppercase tracking-wider"
                  >
                    Código
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 font-semibold text-xs uppercase tracking-wider"
                  >
                    Beneficio
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 font-semibold text-xs uppercase tracking-wider"
                  >
                    Usos y Restricción
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 font-semibold text-xs uppercase tracking-wider"
                  >
                    Vigencia
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 font-semibold text-xs uppercase tracking-wider"
                  >
                    Origen
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 font-semibold text-xs uppercase tracking-wider"
                  >
                    Estado
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 text-right font-semibold text-xs uppercase tracking-wider"
                  >
                    Acción
                  </th>
                </tr>
              </thead>
              <tbody>
                {discounts.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-4 py-10 text-center text-muted-foreground"
                    >
                      No hay cupones registrados en la plataforma.
                    </td>
                  </tr>
                ) : (
                  discounts.map((d) => {
                    const isFidelidad =
                      (d.rewardTrigger && d.rewardTrigger !== "manual") ||
                      d.code.startsWith("LOYALTY-");
                    return (
                      <tr
                        key={d.id}
                        className="border-b border-white/5 last:border-0 hover:bg-white/2"
                      >
                        <td className="px-4 py-3 font-mono font-bold uppercase text-foreground">
                          {d.code}
                          {d.scope === "individual" && (
                            <span className="ml-2 rounded px-1.5 py-0.5 text-[9px] font-bold uppercase bg-blue-500/10 text-blue-400">
                              Usuario #{d.assignedUserId}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 font-bold text-gold">
                          {discountLabel(d)}
                        </td>
                        <td className="px-4 py-3 tabular-nums text-muted-foreground">
                          <span className="font-semibold text-foreground">
                            {d.currentUses}
                          </span>
                          /{d.maxUses}
                          {d.oncePerUser && (
                            <span className="block text-[10px] text-muted-foreground">
                              (1 por cliente)
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 tabular-nums text-xs text-muted-foreground">
                          {d.expiresAt ? (
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3 text-muted-foreground" />
                              {formatDate(d.expiresAt)}
                            </span>
                          ) : (
                            <span className="text-muted-foreground">
                              Sin vencimiento
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={cn(
                              "rounded-md px-2 py-0.5 text-[10px] font-bold uppercase inline-flex items-center gap-1",
                              isFidelidad
                                ? "bg-amber-500/10 text-amber-400"
                                : "bg-white/5 text-muted-foreground",
                            )}
                          >
                            {isFidelidad ? (
                              <>
                                <Sparkles className="h-3 w-3" />
                                Fidelidad
                              </>
                            ) : (
                              "Manual"
                            )}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={cn(
                              "rounded-md px-2 py-0.5 text-[10px] font-bold uppercase",
                              d.isActive
                                ? "bg-emerald/10 text-emerald"
                                : "bg-white/5 text-muted-foreground",
                            )}
                          >
                            {d.isActive ? "Activo" : "Inactivo"}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              handleToggleCoupon(d.id, !d.isActive)
                            }
                            className="inline-flex h-8 items-center rounded-md border border-white/10 bg-background px-2.5 text-xs font-semibold hover:bg-white/5 cursor-pointer"
                          >
                            {d.isActive ? "Desactivar" : "Activar"}
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "loyalty" && (
        <div className="space-y-6">
          <div className="rounded-xl border border-gold/20 bg-gold/5 p-5 flex items-start gap-4">
            <Award className="h-6 w-6 text-gold shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h2 className="text-sm font-bold text-foreground">
                Motor de Recompra y Fidelidad Numismática
              </h2>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Los cupones se autogeneran de forma invisible al cliente una vez
                que el pedido alcanza el estado de entrega final (delivered).
                Cada usuario recibe un código único intransferible de un solo
                uso por correo y notificación en su panel. Los umbrales
                permanecen confidenciales para salvaguardar la integridad contra
                cuentas falsas.
              </p>
            </div>
          </div>

          {showCreateRule && (
            <form
              onSubmit={handleCreateRule}
              className="rounded-xl border border-white/10 bg-card p-6 shadow-xl space-y-4"
            >
              <h3 className="text-base font-bold text-foreground flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-gold" />
                Nueva Regla de Recompensa de Fidelidad
              </h3>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div className="lg:col-span-1">
                  <label
                    htmlFor="rule-name"
                    className="text-xs font-bold uppercase tracking-wider text-muted-foreground"
                  >
                    Nombre de la Regla
                  </label>
                  <input
                    id="rule-name"
                    value={ruleName}
                    onChange={(e) => setRuleName(e.target.value)}
                    placeholder="Ej: Hito 5 Pedidos Entregados"
                    className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:ring-2 focus-visible:ring-gold"
                  />
                </div>

                <div>
                  <label
                    htmlFor="rule-trigger"
                    className="text-xs font-bold uppercase tracking-wider text-muted-foreground"
                  >
                    Condición Disparadora
                  </label>
                  <select
                    id="rule-trigger"
                    value={ruleTrigger}
                    onChange={(e) =>
                      setRuleTrigger(e.target.value as LoyaltyTriggerType)
                    }
                    className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:ring-2 focus-visible:ring-gold"
                  >
                    <option value="orders_count">
                      Cantidad de órdenes entregadas
                    </option>
                    <option value="total_spent">
                      Volumen total gastado ($ ARS)
                    </option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="rule-threshold"
                    className="text-xs font-bold uppercase tracking-wider text-muted-foreground"
                  >
                    Umbral Requerido (
                    {ruleTrigger === "orders_count" ? "Órdenes" : "$ ARS"})
                  </label>
                  <input
                    id="rule-threshold"
                    type="number"
                    min={1}
                    value={ruleThreshold}
                    onChange={(e) =>
                      setRuleThreshold(
                        e.target.value ? Number(e.target.value) : "",
                      )
                    }
                    placeholder={
                      ruleTrigger === "orders_count" ? "5" : "250000"
                    }
                    className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm tabular-nums focus-visible:ring-2 focus-visible:ring-gold"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3 pt-2">
                <div>
                  <label
                    htmlFor="rule-discount-type"
                    className="text-xs font-bold uppercase tracking-wider text-muted-foreground"
                  >
                    Tipo de Premio
                  </label>
                  <select
                    id="rule-discount-type"
                    value={ruleDiscountType}
                    onChange={(e) =>
                      setRuleDiscountType(
                        e.target.value as "percentage" | "fixed",
                      )
                    }
                    className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:ring-2 focus-visible:ring-gold"
                  >
                    <option value="percentage">Porcentaje (%)</option>
                    <option value="fixed">Monto Fijo ($ ARS)</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="rule-discount-value"
                    className="text-xs font-bold uppercase tracking-wider text-muted-foreground"
                  >
                    Valor del Premio (
                    {ruleDiscountType === "percentage" ? "%" : "ARS"})
                  </label>
                  <input
                    id="rule-discount-value"
                    type="number"
                    min={1}
                    value={ruleDiscountValue}
                    onChange={(e) =>
                      setRuleDiscountValue(
                        e.target.value ? Number(e.target.value) : "",
                      )
                    }
                    placeholder={
                      ruleDiscountType === "percentage" ? "15" : "15000"
                    }
                    className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm tabular-nums focus-visible:ring-2 focus-visible:ring-gold"
                  />
                </div>

                <div>
                  <label
                    htmlFor="rule-validity"
                    className="text-xs font-bold uppercase tracking-wider text-muted-foreground"
                  >
                    Vigencia del Cupón Emitido (Días)
                  </label>
                  <input
                    id="rule-validity"
                    type="number"
                    min={1}
                    value={ruleValidityDays}
                    onChange={(e) =>
                      setRuleValidityDays(Number(e.target.value))
                    }
                    className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm tabular-nums focus-visible:ring-2 focus-visible:ring-gold"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setShowCreateRule(false)}
                  className="h-9 px-4 rounded-md border border-white/10 text-xs font-semibold hover:bg-white/5 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={pending}
                  className="h-9 px-5 rounded-md bg-gold text-gold-foreground text-xs font-bold hover:bg-gold/90 disabled:opacity-50 cursor-pointer"
                >
                  Guardar Regla de Fidelidad
                </button>
              </div>
            </form>
          )}

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {loyaltyRules.map((rule) => {
              const conditionText =
                rule.triggerType === "orders_count"
                  ? `${rule.threshold} pedidos entregados`
                  : `Gasto acumulado de ${formatARS(rule.threshold)}`;
              const rewardText =
                rule.discountType === "percentage"
                  ? `${rule.discountValue}% OFF`
                  : `-${formatARS(rule.discountValue)}`;

              return (
                <div
                  key={rule.id}
                  className={cn(
                    "rounded-xl border p-5 flex flex-col justify-between space-y-4 transition-all",
                    rule.isActive
                      ? "border-white/10 bg-card"
                      : "border-white/5 bg-card/50 opacity-60",
                  )}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-foreground text-sm">
                        {rule.name}
                      </span>
                      <span
                        className={cn(
                          "rounded-md px-2 py-0.5 text-[10px] font-bold uppercase",
                          rule.isActive
                            ? "bg-emerald/10 text-emerald"
                            : "bg-white/5 text-muted-foreground",
                        )}
                      >
                        {rule.isActive ? "Activa" : "En Pausa"}
                      </span>
                    </div>

                    <div className="mt-3 space-y-1.5 text-xs text-muted-foreground">
                      <div className="flex items-center gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5 text-gold" />
                        <span>
                          Condición:{" "}
                          <strong className="text-foreground">
                            {conditionText}
                          </strong>
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Award className="h-3.5 w-3.5 text-gold" />
                        <span>
                          Premio:{" "}
                          <strong className="text-gold">{rewardText}</strong>
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                        <span>
                          Vigencia del cupón: {rule.validityDays} días
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-white/5">
                    <button
                      type="button"
                      onClick={() => handleToggleRule(rule)}
                      className="inline-flex h-8 items-center rounded-md border border-white/10 bg-background px-2.5 text-xs font-semibold hover:bg-white/5 cursor-pointer"
                    >
                      {rule.isActive ? "Pausar Regla" : "Activar"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteRule(rule.id)}
                      title="Eliminar regla"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/10 text-muted-foreground hover:text-destructive hover:bg-destructive/10 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
