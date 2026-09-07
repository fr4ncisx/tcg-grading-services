import Link from "next/link";
import { requireSession } from "@/lib/auth/dal";
import {
  evaluateAndTriggerLoyaltyRewards,
  getDiscountCodes,
} from "@/lib/data/store";
import { discountLabel } from "@/lib/data/discounts";
import { formatDate } from "@/lib/data/format";
import { cn } from "@/lib/utils";
import { CopyCouponButton } from "@/components/app/copy-coupon-button";
import { Calendar, Sparkles, Tag } from "lucide-react";

export const metadata = { title: "Mis Cupones de Descuento" };

interface Props {
  searchParams: Promise<{ tab?: string }>;
}

export default async function CollectorDiscountsPage({ searchParams }: Props) {
  const session = await requireSession();
  const { tab } = await searchParams;

  await evaluateAndTriggerLoyaltyRewards(session.uid);
  const allDiscounts = await getDiscountCodes();

  const all = allDiscounts.filter(
    (d) => d.scope === "global" || d.assignedUserId === session.uid,
  );

  const now = new Date();
  const isUsedByMe = (d: (typeof all)[number]) =>
    d.currentUses >= d.maxUses ||
    Boolean(d.oncePerUser && d.usedByUserIds?.includes(session.uid));

  const isExpired = (d: (typeof all)[number]) =>
    Boolean(d.expiresAt) && new Date(d.expiresAt as string) < now;

  const isActiveNow = (d: (typeof all)[number]) =>
    d.isActive && !isExpired(d) && !isUsedByMe(d);

  const filtered = all.filter((d) => {
    if (tab === "activos") return isActiveNow(d);
    if (tab === "used") return isUsedByMe(d);
    if (tab === "expired") return isExpired(d) || !d.isActive;
    return true;
  });

  const tabs = [
    { id: "todas", label: "Todas", count: all.length },
    {
      id: "activos",
      label: "Disponibles",
      count: all.filter(isActiveNow).length,
    },
    { id: "used", label: "Usados", count: all.filter(isUsedByMe).length },
    {
      id: "expired",
      label: "Vencidos",
      count: all.filter((d) => isExpired(d) || (!d.isActive && !isUsedByMe(d)))
        .length,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-h1 font-semibold tracking-tight text-foreground">
          <Tag className="h-6 w-6 text-gold" aria-hidden />
          Mis Cupones y Beneficios
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Aplica tus códigos promocionales en el paso de cotización durante la
          solicitud de graduación.
        </p>
      </div>

      <nav
        aria-label="Filtrar cupones"
        className="flex gap-1 overflow-x-auto border-b border-white/10"
      >
        {tabs.map((t) => (
          <Link
            key={t.id}
            href={`/dashboard/discounts?tab=${t.id}`}
            aria-current={(tab ?? "todas") === t.id ? "page" : undefined}
            className={cn(
              "whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-medium outline-none transition-colors",
              (tab ?? "todas") === t.id
                ? "border-gold font-semibold text-gold"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {t.label} ({t.count})
          </Link>
        ))}
      </nav>

      {filtered.length === 0 ? (
        <p className="mt-8 rounded-xl border border-white/10 bg-card p-8 text-center text-sm text-muted-foreground">
          No tienes cupones en esta categoría.
        </p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((d) => {
            const active = isActiveNow(d);
            const isFidelidad =
              (d.rewardTrigger && d.rewardTrigger !== "manual") ||
              d.code.startsWith("LOYALTY-");

            let statusColor = "bg-destructive/10 text-destructive";
            let statusText = "Vencido";
            if (active) {
              statusColor = "bg-emerald/10 text-emerald";
              statusText = "Disponible";
            } else if (isUsedByMe(d)) {
              statusColor = "bg-muted text-muted-foreground";
              statusText = "Canjeado";
            }

            return (
              <li
                key={d.id}
                className={cn(
                  "rounded-xl border p-5 flex flex-col justify-between space-y-4 transition-all",
                  active
                    ? "border-gold/30 bg-card shadow-lg shadow-gold/5"
                    : "border-white/5 bg-card/60 opacity-70",
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-base font-bold uppercase tracking-wider text-foreground">
                        {d.code}
                      </span>
                      {active && <CopyCouponButton code={d.code} />}
                    </div>

                    <span
                      className={cn(
                        "rounded-md px-2 py-0.5 text-[10px] font-bold uppercase",
                        statusColor,
                      )}
                    >
                      {statusText}
                    </span>
                  </div>

                  <p className="mt-3 font-heading text-2xl font-bold tabular-nums text-gold">
                    {discountLabel(d)}
                  </p>

                  <div className="mt-2 space-y-1 text-xs text-muted-foreground">
                    {isFidelidad && (
                      <div className="flex items-center gap-1.5 text-amber-400 font-medium">
                        <Sparkles className="h-3 w-3" />
                        <span>Beneficio Exclusivo por Lealtad</span>
                      </div>
                    )}
                    {d.expiresAt && (
                      <div className="flex items-center gap-1.5">
                        <Calendar className="h-3 w-3" />
                        <span>Vence: {formatDate(d.expiresAt)}</span>
                      </div>
                    )}
                    {d.oncePerUser && (
                      <span className="block text-[11px] text-muted-foreground">
                        Válido para un único uso por usuario
                      </span>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
