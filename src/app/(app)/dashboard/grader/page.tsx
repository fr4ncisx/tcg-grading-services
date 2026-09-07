import Link from "next/link";
import { requireGrader } from "@/lib/auth/dal";

import { requests } from "@/lib/data/mocks";
import { effectiveStatus } from "@/lib/data/status";
import { StatusBadge } from "@/components/ui/status-badge";

export const metadata = {
  title: "Mesa de Graduación",
};

export default async function GraderPage() {
  await requireGrader();
  const allPending = [
    ...requests.filter((r) =>
      ["paid", "received", "in_progress"].includes(r.status),
    ),
  ];
  const tabs = [
    {
      id: "all",
      label: "Todas",
      statuses: ["paid", "received", "in_progress", "completed", "shipped"],
    },
    {
      id: "pending",
      label: "Pendientes",
      statuses: ["paid", "received", "in_progress"],
    },
  ];
  return (
    <div>
      <h1 className="text-h1 font-semibold tracking-tight">
        Bandeja de Entrada
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Solicitudes pendientes de evaluación técnica.
      </p>
      <div className="mt-4 flex gap-2 border-b">
        {tabs.map((t) => (
          <span key={t.id} className="px-3 py-2 text-sm">
            {t.label}{" "}
            {
              allPending.filter((s) => t.statuses.includes(effectiveStatus(s)))
                .length
            }
          </span>
        ))}
      </div>
      <div className="mt-6">
        <h2 className="font-semibold">Requieren acción inmediata</h2>
        <ul className="mt-4 space-y-3">
          {allPending.map((s) => {
            const numericId =
              s.id.replace(/^req-/, "").replace(/\D/g, "") || s.id;
            return (
              <li
                key={s.id}
                className="rounded-xl border bg-card p-4 flex items-center justify-between gap-3"
              >
                <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
                  <Link
                    href={`/dashboard/grader/${numericId}`}
                    className="text-sm font-semibold text-primary hover:underline"
                  >
                    Evaluar
                  </Link>
                  <Link
                    href={`/dashboard/grader/req-${numericId}`}
                    className="font-heading font-bold tabular-nums hover:text-primary"
                  >
                    {s.trackingNumber}
                  </Link>
                  <StatusBadge status={effectiveStatus(s)} />
                </div>
                <span className="shrink-0 text-xs text-muted-foreground">
                  Ingreso a mesa técnica
                </span>
              </li>
            );
          })}
        </ul>
        <h2 className="mt-8 font-semibold">Últimas procesadas</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Historial reciente de evaluaciones completadas.
        </p>
      </div>
    </div>
  );
}
