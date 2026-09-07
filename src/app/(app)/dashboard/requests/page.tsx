import Link from "next/link";
import { requireSession } from "@/lib/auth/dal";
import { requestsFor } from "@/lib/data/store";
import { effectiveStatus } from "@/lib/data/status";
import { StatusBadge } from "@/components/ui/status-badge";
import { RequestsFilterToolbar } from "@/components/app/requests-filter-toolbar";

export const metadata = {
  title: "Mis Solicitudes",
};

interface Props {
  searchParams: Promise<{ tab?: string }>;
}

export default async function RequestsPage({ searchParams }: Props) {
  const session = await requireSession();
  const { tab } = await searchParams;
  const myRequests = (await requestsFor(session.uid)).sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  );

  const activeStatuses = ["paid", "received", "in_progress"];
  const counts = {
    todas: myRequests.length,
    pendientes: myRequests.filter((r) =>
      activeStatuses.includes(effectiveStatus(r)),
    ).length,
    entregadas: myRequests.filter((r) => effectiveStatus(r) === "delivered")
      .length,
  };

  const filtered =
    tab === "pendientes"
      ? myRequests.filter((r) => activeStatuses.includes(effectiveStatus(r)))
      : tab === "entregadas"
        ? myRequests.filter((r) => effectiveStatus(r) === "delivered")
        : myRequests;

  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-h1 font-semibold tracking-tight">
          Mis solicitudes
        </h1>
        <Link
          href="/dashboard/new"
          className="inline-flex h-9 items-center rounded-md bg-primary px-4 text-xs font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90"
        >
          Nueva solicitud
        </Link>
      </div>

      <div className="mt-4">
        <RequestsFilterToolbar counts={counts} />
      </div>

      {filtered.length === 0 ? (
        <p className="mt-8 rounded-xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
          No hay solicitudes en esta vista. Iniciá una nueva solicitud para
          enviar tus piezas al laboratorio.
        </p>
      ) : (
        <ul className="mt-5 space-y-3">
          {filtered.map((r) => {
            const gameNames = [
              ...new Set(r.cardEntries.map((c) => c.game.split(" ")[0])),
            ];
            const totalCards = r.items.reduce((acc, i) => acc + i.quantity, 0);
            return (
              <li
                key={r.id}
                className="rounded-xl border border-border bg-card p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <Link
                    href={`/dashboard/requests/${r.id}`}
                    className="font-heading font-bold tabular-nums hover:text-primary hover:underline"
                  >
                    {r.trackingNumber}
                  </Link>
                  <div className="flex flex-wrap items-center gap-2.5">
                    {gameNames.slice(0, 3).map((g) => (
                      <span
                        key={g}
                        className="rounded-md bg-muted px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground"
                      >
                        {g === "Fútbol" ? "Fútbol" : g}
                      </span>
                    ))}
                    <span className="text-xs text-muted-foreground tabular-nums">
                      Progreso: {totalCards} carta{totalCards !== 1 ? "s" : ""}
                    </span>
                    <StatusBadge status={effectiveStatus(r)} size="sm" />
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
