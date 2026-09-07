import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/dal";
import { updateErrorReportStatus } from "@/lib/data/store";

const updateReportSchema = z.object({
  status: z.enum(["open", "investigating", "resolved", "dismissed"]),
  adminNotes: z.string().optional(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireAdmin();
    const { id } = await params;

    const json = await request.json().catch(() => null);
    const parsed = updateReportSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Datos inválidos", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const updated = await updateErrorReportStatus(
      id,
      parsed.data.status,
      parsed.data.adminNotes,
    );

    if (!updated) {
      return NextResponse.json(
        { error: "Reporte de error no encontrado" },
        { status: 404 },
      );
    }

    return NextResponse.json({ success: true, report: updated });
  } catch {
    return NextResponse.json(
      { error: "Acceso no autorizado" },
      { status: 403 },
    );
  }
}
