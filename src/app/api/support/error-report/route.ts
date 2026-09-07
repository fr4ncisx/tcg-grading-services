import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth/dal";
import { createErrorReport, verifyIncidentTrace } from "@/lib/data/store";

const errorReportSchema = z.object({
  traceId: z.string().trim().min(3, "El Trace ID es requerido"),
  email: z.string().trim().email("El correo electrónico no es válido"),
  description: z
    .string()
    .trim()
    .min(10, "La descripción debe tener al menos 10 caracteres"),
  originUrl: z.string().optional(),
  userAgent: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const json = await request.json().catch(() => null);
    const parsed = errorReportSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Datos del reporte inválidos",
          details: parsed.error.flatten(),
        },
        { status: 400 },
      );
    }

    const isValidTrace = await verifyIncidentTrace(parsed.data.traceId);
    if (!isValidTrace) {
      return NextResponse.json(
        { error: "Identificador de incidente no reconocido o expirado" },
        { status: 400 },
      );
    }

    const session = await getSession();
    const userId = session?.uid;

    const report = await createErrorReport({
      traceId: parsed.data.traceId,
      email: parsed.data.email,
      description: parsed.data.description,
      userId,
      originUrl: parsed.data.originUrl,
      userAgent: parsed.data.userAgent,
    });

    return NextResponse.json({ success: true, report }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Error interno al registrar el fallo técnico" },
      { status: 500 },
    );
  }
}
