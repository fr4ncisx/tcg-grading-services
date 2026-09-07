import { Check, XCircle } from "lucide-react";
import type { RequestStatus } from "@/lib/data/types";
import { formatDate } from "@/lib/data/format";
import { cn } from "@/lib/utils";

const FLOW: Array<{ id: RequestStatus; label: string }> = [
  { id: "paid", label: "Pagada" },
  { id: "received", label: "Recibida" },
  { id: "in_progress", label: "En proceso" },
  { id: "completed", label: "Completada" },
  { id: "shipped", label: "Despachada" },
  { id: "delivered", label: "Entregada" },
];

const TERMINAL_LABELS: Partial<Record<RequestStatus, string>> = {
  returned: "Devuelta",
  cancelled: "Cancelada",
  refunded: "Reembolsada",
  authentication_failed: "No Auténtica",
};

interface StatusTimelineProps {
  status: RequestStatus;
  estimatedDate?: string;
}

export function StatusTimeline({ status, estimatedDate }: StatusTimelineProps) {
  const terminal = TERMINAL_LABELS[status];

  if (terminal) {
    return (
      <div>
        <div
          className={cn(
            "flex items-center gap-3 rounded-lg border p-4",
            status === "authentication_failed"
              ? "border-destructive/40 bg-destructive/10"
              : "border-border bg-muted/50",
          )}
        >
          <XCircle
            className={cn(
              "h-5 w-5 shrink-0",
              status === "authentication_failed"
                ? "text-destructive"
                : "text-muted-foreground",
            )}
            aria-hidden
          />
          <div>
            <p className="text-sm font-bold">{terminal}</p>
            <p className="text-xs text-muted-foreground">
              Estado final del ciclo de vida de esta solicitud.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const currentIndex = FLOW.findIndex((s) => s.id === status);

  return (
    <ol className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
      {FLOW.map((step, idx) => {
        const done = idx <= currentIndex;
        const isCurrent = idx === currentIndex;
        const isLast = idx === FLOW.length - 1;
        return (
          <li
            key={step.id}
            className="relative"
            aria-current={isCurrent ? "step" : undefined}
          >
            <div
              className={cn(
                "flex h-full flex-col gap-2 rounded-lg border p-3 transition-colors",
                done
                  ? "border-primary/30 bg-primary/5"
                  : "border-border bg-muted/20 opacity-70",
              )}
            >
              <span
                aria-hidden
                className={cn(
                  "inline-flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold",
                  done
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground",
                )}
              >
                {done ? <Check className="h-3.5 w-3.5" /> : idx + 1}
              </span>
              <p
                className={cn(
                  "text-xs font-semibold leading-tight",
                  isCurrent && "text-primary",
                )}
              >
                {step.label}
              </p>
              {isCurrent && !isLast && estimatedDate && (
                <p className="mt-auto text-[10px] leading-snug text-muted-foreground">
                  Fecha estimada de entrega:{" "}
                  <strong className="font-semibold text-foreground">
                    {formatDate(estimatedDate)}
                  </strong>
                </p>
              )}
              {isLast && done && (
                <p className="mt-auto text-[10px] text-emerald">
                  Pieza en tu poder
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
