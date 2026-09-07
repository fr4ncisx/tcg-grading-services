import { Info } from "lucide-react";
import type { GradingRequest, RequestStatus } from "@/lib/data/types";
import { effectiveStatus } from "@/lib/data/status";

const PER_CARD_STATES: Record<string, string[]> = {
  paid: ["En espera", "En espera"],
  received: ["Recibido", "En evaluación"],
  in_progress: ["Graduada", "En evaluación"],
  completed: ["Graduada", "Graduada"],
};

function cardState(
  status: RequestStatus,
  index: number,
  total: number,
): string {
  if (status === "delivered") return "Graduada";
  if (status === "shipped")
    return index < Math.ceil(total / 2) ? "Graduada" : "En evaluación";
  const states = PER_CARD_STATES[status];
  if (!states) return "En espera";
  return states[index % states.length];
}

const STATE_STYLES: Record<string, string> = {
  "En espera": "bg-muted text-muted-foreground",
  Recibido: "bg-primary/10 text-primary",
  "En evaluación": "bg-gold/15 text-gold-foreground border border-gold/40",
  Graduada: "bg-emerald/10 text-emerald",
};

export function BatchGradingProgress({ request }: { request: GradingRequest }) {
  const status = effectiveStatus(request);
  const totalCards = request.items.reduce((acc, i) => acc + i.quantity, 0);
  const gradedWeight =
    status === "delivered"
      ? totalCards
      : status === "completed"
        ? Math.ceil(totalCards / 2)
        : status === "in_progress"
          ? Math.max(1, Math.floor(totalCards / 3))
          : 0;
  const percent =
    totalCards > 0 ? Math.round((gradedWeight / totalCards) * 100) : 0;

  const rows = request.items.flatMap((item) =>
    Array.from({ length: item.quantity }, (_, k) => ({
      key: `${item.id}-${k}`,
      quantity: item.quantity,
    })),
  );

  return (
    <section
      aria-labelledby="batch-title"
      className="rounded-xl border border-border bg-card p-6 shadow-sm"
    >
      <h2 id="batch-title" className="font-heading font-semibold">
        Progreso del Lote en Tiempo Real
      </h2>

      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-label={`Progreso del lote: ${percent}%`}
        className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-muted"
      >
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-500"
          style={{ width: `${percent}%` }}
        />
      </div>
      <p className="mt-2 text-right text-xs font-heading font-bold tabular-nums text-primary">
        {gradedWeight}/{totalCards} piezas graduadas ({percent}%)
      </p>

      <h3 className="mt-5 text-sm font-bold">Estado Individual por Carta</h3>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {rows.map((row, idx) => {
          const state = cardState(status, idx, rows.length);
          return (
            <li
              key={row.key}
              className="flex items-center justify-between rounded-lg border border-border bg-background px-3 py-2 text-sm"
            >
              <span className="font-medium">Pieza #{idx + 1}</span>
              <span
                className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${STATE_STYLES[state]}`}
              >
                {state}
              </span>
            </li>
          );
        })}
      </ul>

      <p className="mt-4 flex items-start gap-2 rounded-lg bg-muted/40 px-3 py-2 text-xs leading-relaxed text-muted-foreground">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
        Los tiempos de permanencia en laboratorio son puramente estimativos y se
        calculan en días hábiles. No constituyen una garantía de fecha cierta de
        despacho.
      </p>
    </section>
  );
}
