import { cn } from "@/lib/utils";
import { requestStatusLabels } from "@/lib/data/status";
import { RequestStatus } from "@/lib/data/types";

interface StatusBadgeProps {
  status: RequestStatus | "authentication_failed";
  className?: string;
  size?: "sm" | "md" | "lg";
  variant?: "solid" | "minimal";
}

interface StatusConfig {
  label: string;
  solidClasses: string;
  minimalClasses: string;
}

const statusStyleMap: Record<
  RequestStatus | "authentication_failed",
  StatusConfig
> = {
  draft: {
    label: "Borrador",
    solidClasses:
      "bg-white/2 text-muted-foreground border-white/12 font-semibold",
    minimalClasses: "text-muted-foreground font-semibold",
  },
  paid: {
    label: "Pagada",
    solidClasses:
      "bg-blue-500/10 text-blue-400 border-blue-500/30 font-semibold",
    minimalClasses: "text-blue-400 font-semibold",
  },
  received: {
    label: "Recibida",
    solidClasses: "bg-sky-500/10 text-sky-400 border-sky-500/30 font-semibold",
    minimalClasses: "text-sky-400 font-semibold",
  },
  in_progress: {
    label: "En Proceso",
    solidClasses:
      "bg-amber-500/10 text-amber-300 border-amber-500/30 font-semibold",
    minimalClasses: "text-amber-300 font-semibold",
  },
  completed: {
    label: "Completada",
    solidClasses:
      "bg-teal-500/10 text-teal-300 border-teal-500/30 font-semibold",
    minimalClasses: "text-teal-300 font-semibold",
  },
  shipped: {
    label: "Despachada",
    solidClasses:
      "bg-indigo-500/10 text-indigo-300 border-indigo-500/30 font-semibold",
    minimalClasses: "text-indigo-300 font-semibold",
  },
  delivered: {
    label: "Entregada",
    solidClasses:
      "bg-emerald-500/10 text-emerald-300 border-emerald-500/30 font-semibold",
    minimalClasses: "text-emerald-300 font-semibold",
  },
  returned: {
    label: "Devuelta",
    solidClasses:
      "bg-zinc-500/10 text-zinc-400 border-zinc-500/30 font-semibold",
    minimalClasses: "text-zinc-400 font-semibold",
  },
  cancelled: {
    label: "Cancelada",
    solidClasses:
      "bg-rose-500/10 text-rose-400 border-rose-500/30 font-semibold",
    minimalClasses: "text-rose-400 font-semibold",
  },
  refunded: {
    label: "Reembolsada",
    solidClasses:
      "bg-purple-500/10 text-purple-300 border-purple-500/30 font-semibold",
    minimalClasses: "text-purple-300 font-semibold",
  },
  authentication_failed: {
    label: "No Auténtica",
    solidClasses: "bg-rose-950/60 text-rose-300 border-rose-500/50 font-bold",
    minimalClasses: "text-rose-300 font-bold",
  },
};

const sizeClasses = {
  sm: "text-[10px] px-2 py-0.5 rounded-md",
  md: "text-xs px-2.5 py-0.5 rounded-lg",
  lg: "text-xs px-3 py-1 rounded-lg",
};

export function StatusBadge({
  status,
  className,
  size = "md",
  variant = "solid",
}: StatusBadgeProps) {
  const config: StatusConfig | undefined = statusStyleMap[status];
  const fallbackLabel = requestStatusLabels[status as RequestStatus] ?? status;
  const label = config?.label ?? fallbackLabel;

  if (variant === "minimal") {
    return (
      <span
        className={cn(
          "inline-flex items-center tracking-tight shrink-0",
          sizeClasses[size],
          config?.minimalClasses ?? "text-muted-foreground",
          className,
        )}
      >
        {label}
      </span>
    );
  }

  return (
    <span
      className={cn(
        "inline-flex items-center justify-center border tracking-tight transition-colors shrink-0 shadow-2xs",
        sizeClasses[size],
        config?.solidClasses ??
          "bg-white/2 text-muted-foreground border-white/10",
        className,
      )}
    >
      {label}
    </span>
  );
}
