export type TransferUrgencyLevel =
  "critical" | "high" | "medium" | "low" | "safe";

export interface TransferUrgencyInfo {
  level: TransferUrgencyLevel;
  hoursRemaining: number;
  minutesRemaining: number;
  isExpired: boolean;
  formattedTime: string;
  badgeClass: string;
  rowClass: string;
  label: string;
}

export function calculateBusinessHoursExpiration(
  startDate: Date = new Date(),
  businessHours = 48,
): Date {
  const current = new Date(startDate);
  let remaining = businessHours;
  while (remaining > 0) {
    current.setHours(current.getHours() + 1);
    const day = current.getDay();
    if (day !== 0 && day !== 6) {
      remaining -= 1;
    }
  }
  return current;
}

export function getTransferUrgency(
  expiresAtInput: string | Date,
  now: Date = new Date(),
): TransferUrgencyInfo {
  const target = new Date(expiresAtInput);
  const diffMs = target.getTime() - now.getTime();
  const isExpired = diffMs <= 0;
  const absDiff = Math.abs(diffMs);

  const totalMinutes = Math.floor(absDiff / (1000 * 60));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const hoursRemaining = diffMs / (1000 * 60 * 60);

  let level: TransferUrgencyLevel = "safe";
  let label = "Normal";

  if (isExpired || hoursRemaining <= 8) {
    level = "critical";
    label = isExpired ? "Vencido" : "Crítico";
  } else if (hoursRemaining <= 16) {
    level = "high";
    label = "Urgente";
  } else if (hoursRemaining <= 28) {
    level = "medium";
    label = "Atención";
  } else if (hoursRemaining <= 38) {
    level = "low";
    label = "Moderado";
  } else {
    level = "safe";
    label = "Holgado";
  }

  const formattedTime = isExpired
    ? `Vencido hace ${hours}h ${minutes}m`
    : `Quedan ${hours}h ${minutes}m`;

  const styling: Record<
    TransferUrgencyLevel,
    { badgeClass: string; rowClass: string }
  > = {
    critical: {
      badgeClass: "bg-red-500/15 text-red-300 border border-red-500/30",
      rowClass: "border-red-500/30 bg-red-950/20 hover:bg-red-950/30",
    },
    high: {
      badgeClass:
        "bg-orange-500/15 text-orange-300 border border-orange-500/30",
      rowClass: "border-orange-500/30 bg-orange-950/20 hover:bg-orange-950/30",
    },
    medium: {
      badgeClass:
        "bg-yellow-500/15 text-yellow-300 border border-yellow-500/30",
      rowClass: "border-yellow-500/30 bg-yellow-950/20 hover:bg-yellow-950/30",
    },
    low: {
      badgeClass: "bg-lime-500/15 text-lime-300 border border-lime-500/30",
      rowClass: "border-lime-500/30 bg-lime-950/20 hover:bg-lime-950/30",
    },
    safe: {
      badgeClass:
        "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30",
      rowClass:
        "border-emerald-500/30 bg-emerald-950/20 hover:bg-emerald-950/30",
    },
  };

  return {
    level,
    hoursRemaining,
    minutesRemaining: totalMinutes,
    isExpired,
    formattedTime,
    badgeClass: styling[level].badgeClass,
    rowClass: styling[level].rowClass,
    label,
  };
}
