import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/dal";
import {
  updateContactThreadStatus,
  getContactThreadById,
} from "@/lib/data/store";

const statusSchema = z.object({
  status: z.enum(["pending", "in_progress", "resolved", "closed"]),
  adminNotes: z.string().optional(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireAdmin();
    const { id } = await params;

    const existing = await getContactThreadById(id);
    if (!existing) {
      return NextResponse.json(
        { error: "Consulta no encontrada" },
        { status: 404 },
      );
    }

    const json = await request.json().catch(() => null);
    const parsed = statusSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Datos de estado inválidos", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const updated = await updateContactThreadStatus(
      id,
      parsed.data.status,
      parsed.data.adminNotes,
    );

    return NextResponse.json({ success: true, thread: updated });
  } catch {
    return NextResponse.json(
      { error: "Acceso no autorizado" },
      { status: 403 },
    );
  }
}
