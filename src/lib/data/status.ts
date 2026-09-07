import type { GradingRequest, RequestStatus } from "@/lib/data/types";

export const requestStatuses: Array<{ id: RequestStatus; label: string }> = [
  { id: "paid", label: "Pagada" },
  { id: "received", label: "Recibida" },
  { id: "in_progress", label: "En Proceso" },
  { id: "completed", label: "Completada" },
  { id: "shipped", label: "Despachada" },
  { id: "delivered", label: "Entregada" },
];

export const requestStatusLabels: Record<RequestStatus, string> = {
  draft: "Borrador",
  paid: "Pagada",
  received: "Recibida",
  in_progress: "En Proceso",
  completed: "Completada",
  shipped: "Despachada",
  delivered: "Entregada",
  returned: "Devuelta",
  cancelled: "Cancelada",
  refunded: "Reembolsada",
  authentication_failed: "Autenticación Fallida",
};

export const paymentStatusLabels: Record<string, string> = {
  captured: "Aprobado",
  pending: "Pendiente",
  rejected: "Rechazado",
  refunded: "Reembolsado",
};

export const paymentMethodLabels: Record<string, string> = {
  mercadopago: "Mercado Pago",
  transfer: "Transferencia",
};

export const roleLabels: Record<string, string> = {
  collector: "Usuario",
  grader: "Evaluador",
  admin: "Administrador",
};

export function effectiveStatus(
  request: GradingRequest,
  now: Date = new Date(),
): RequestStatus {
  const { status } = request;
  if (
    status === "draft" ||
    status === "returned" ||
    status === "cancelled" ||
    status === "refunded" ||
    status === "authentication_failed"
  ) {
    return status;
  }

  const minutes =
    (now.getTime() - new Date(request.createdAt).getTime()) / 60000;
  if (minutes < 2) return "paid";
  if (minutes < 5) return "received";
  if (minutes < 15) return "in_progress";
  if (minutes < 30) return "completed";
  if (minutes < 60) return "shipped";
  return "delivered";
}

export function isScoreRevealed(request: GradingRequest): boolean {
  return effectiveStatus(request) === "delivered";
}

export function calculateGradingProgress(request: GradingRequest): number {
  const steps = requestStatuses.length;
  const idxActual = requestStatuses.findIndex((p) => p.id === request.status);
  if (idxActual < 0) return 0;
  return Math.round((idxActual / (steps - 1)) * 100);
}

export function formatServiceTurnaround(
  service: Partial<
    Pick<
      import("@/lib/data/types").Service,
      "minDays" | "maxDays" | "estimatedDays"
    >
  >,
): string {
  if (
    typeof service.minDays === "number" &&
    typeof service.maxDays === "number"
  ) {
    if (service.minDays === service.maxDays) {
      return `${service.minDays} días hábiles`;
    }
    return `${service.minDays} a ${service.maxDays} días hábiles`;
  }
  if (typeof service.estimatedDays === "number") {
    return `${service.estimatedDays} días hábiles`;
  }
  return "plazo a confirmar";
}
