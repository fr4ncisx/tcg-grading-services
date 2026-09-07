import { describe, it, expect } from "vitest";
import {
  validateContactInput,
  canUserAccessThread,
  canUserReplyToThread,
  getNextThreadStatus,
  formatEngineeringTicket,
} from "./contact-support";
import type { ErrorReport } from "./types";
import { registerIncidentTrace, verifyIncidentTrace } from "./store";

describe("Contact and Support Domain Logic", () => {
  it("validates contact input accurately", () => {
    const valid = validateContactInput({
      name: "Valeria Montenegro",
      email: "valeria@example.com",
      topic: "envio",
      subject: "Seguimiento de orden",
      message: "Este es un mensaje con más de diez caracteres.",
    });
    expect(valid.valid).toBe(true);
    expect(valid.errors.length).toBe(0);

    const invalid = validateContactInput({
      name: "V",
      email: "invalido",
      topic: "desconocido",
      subject: "No",
      message: "Corto",
    });
    expect(invalid.valid).toBe(false);
    expect(invalid.errors.length).toBe(5);
  });

  it("enforces strict user thread isolation and privacy", () => {
    const threadUser1 = { userId: 1, status: "in_progress" as const };
    const threadUser2 = { userId: 2, status: "in_progress" as const };
    const threadGuest = { userId: undefined, status: "pending" as const };

    expect(canUserAccessThread(threadUser1, 1)).toBe(true);
    expect(canUserAccessThread(threadUser1, 2)).toBe(false);
    expect(canUserAccessThread(threadUser2, 1)).toBe(false);
    expect(canUserAccessThread(threadGuest, 1)).toBe(false);
    expect(canUserAccessThread(threadUser1, undefined)).toBe(false);
  });

  it("allows replies only to open/active owned threads", () => {
    const activeThread = { userId: 1, status: "in_progress" as const };
    const closedThread = { userId: 1, status: "closed" as const };

    expect(canUserReplyToThread(activeThread, 1)).toBe(true);
    expect(canUserReplyToThread(closedThread, 1)).toBe(false);
    expect(canUserReplyToThread(activeThread, 2)).toBe(false);
  });

  it("determines proper canonical next status based on sender role", () => {
    expect(getNextThreadStatus("admin")).toBe("resolved");
    expect(getNextThreadStatus("client")).toBe("in_progress");
  });

  it("formats engineering ticket with full diagnostic details", () => {
    const sampleReport: ErrorReport = {
      id: "err-101",
      traceId: "TRC-990-TEST",
      userId: 1,
      email: "dev@royal-grading.com.ar",
      description: "Error de hidratación en verificador público",
      originUrl: "https://royal-grading.com.ar/verify",
      userAgent: "Mozilla/5.0 TestBrowser",
      status: "open",
      adminNotes: "Bug conocido en React 19.",
      createdAt: "2026-09-03T10:00:00Z",
      updatedAt: "2026-09-03T10:00:00Z",
    };

    const formatted = formatEngineeringTicket(sampleReport);
    expect(formatted).toContain("### Reporte de Incidente #TRC-990-TEST");
    expect(formatted).toContain("Error de hidratación en verificador público");
    expect(formatted).toContain("Mozilla/5.0 TestBrowser");
    expect(formatted).toContain("Bug conocido en React 19.");
  });

  it("generates cryptographic HMAC-signed trace IDs and rejects arbitrary/invented IDs", async () => {
    const signedTrace = await registerIncidentTrace();
    expect(signedTrace).toMatch(/^[0-9a-f]{32}$/);

    const isValid = await verifyIncidentTrace(signedTrace);
    expect(isValid).toBe(true);

    const isFakeValid = await verifyIncidentTrace("3775626132");
    expect(isFakeValid).toBe(false);

    const isTamperedValid = await verifyIncidentTrace(`${signedTrace}tampered`);
    expect(isTamperedValid).toBe(false);

    const isLegacyValid = await verifyIncidentTrace("TRC-8491-ERR-01");
    expect(isLegacyValid).toBe(true);
  });
});
