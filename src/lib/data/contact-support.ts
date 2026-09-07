import type { ContactThread, ContactThreadStatus, ErrorReport } from "./types";

export function validateContactInput(data: {
  name: string;
  email: string;
  topic: string;
  subject: string;
  message: string;
}): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (!data.name || data.name.trim().length < 2) {
    errors.push("El nombre debe tener al menos 2 caracteres");
  }
  if (!data.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
    errors.push("El correo electrónico no es válido");
  }
  if (!["consulta", "envio", "certificado", "otro"].includes(data.topic)) {
    errors.push("El motivo seleccionado no es válido");
  }
  if (!data.subject || data.subject.trim().length < 3) {
    errors.push("El asunto debe tener al menos 3 caracteres");
  }
  if (!data.message || data.message.trim().length < 10) {
    errors.push("El mensaje debe tener al menos 10 caracteres");
  }
  return { valid: errors.length === 0, errors };
}

export function canUserAccessThread(
  thread: Pick<ContactThread, "userId">,
  requestingUserId?: number,
): boolean {
  if (requestingUserId === undefined) return false;
  return thread.userId === requestingUserId;
}

export function canUserReplyToThread(
  thread: Pick<ContactThread, "userId" | "status">,
  requestingUserId?: number,
): boolean {
  if (!canUserAccessThread(thread, requestingUserId)) return false;
  return thread.status !== "closed";
}

export function getNextThreadStatus(
  senderRole: "client" | "admin",
): ContactThreadStatus {
  return senderRole === "admin" ? "resolved" : "in_progress";
}

export function formatEngineeringTicket(report: ErrorReport): string {
  return [
    `### Reporte de Incidente #${report.traceId}`,
    `- ID Interno: ${report.id}`,
    `- Fecha UTC: ${report.createdAt}`,
    `- Usuario: ${report.email}${report.userId ? ` (UID: ${report.userId})` : " (Visitante)"}`,
    `- Origen: ${report.originUrl ?? "No especificado"}`,
    `- User-Agent: ${report.userAgent ?? "No especificado"}`,
    `- Estado Actual: ${report.status}`,
    "",
    "#### Descripción del Fallo:",
    report.description,
    "",
    report.adminNotes ? `#### Notas Internas:\n${report.adminNotes}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}
