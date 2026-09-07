import { NextResponse } from "next/server";
import { z } from "zod";
import { requireSession } from "@/lib/auth/dal";
import { replyToContactThread, getContactThreadById } from "@/lib/data/store";

const replySchema = z.object({
  content: z
    .string()
    .trim()
    .min(2, "El mensaje debe tener al menos 2 caracteres"),
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await requireSession();
    const { id } = await params;

    const existing = await getContactThreadById(id, session.uid);
    if (!existing) {
      return NextResponse.json(
        { error: "Hilo de consulta no encontrado" },
        { status: 404 },
      );
    }

    if (existing.status === "closed") {
      return NextResponse.json(
        {
          error:
            "Esta consulta se encuentra cerrada y no admite nuevas réplicas",
        },
        { status: 400 },
      );
    }

    const json = await request.json().catch(() => null);
    const parsed = replySchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Contenido de respuesta inválido" },
        { status: 400 },
      );
    }

    const updated = await replyToContactThread(
      id,
      {
        role: "client",
        name: session.email.split("@")[0],
        userId: session.uid,
      },
      parsed.data.content,
    );

    return NextResponse.json({ success: true, thread: updated });
  } catch {
    return NextResponse.json(
      { error: "Error interno al enviar la réplica" },
      { status: 500 },
    );
  }
}
