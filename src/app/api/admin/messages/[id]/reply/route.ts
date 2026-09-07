import * as React from "react";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/dal";
import {
  replyToContactThread,
  getContactThreadById,
  updateContactThreadStatus,
} from "@/lib/data/store";
import { sendEmail } from "@/lib/emails/mailer";
import SupportReplyEmail from "@/lib/emails/templates/support-reply-email";

const replyAdminSchema = z.object({
  content: z
    .string()
    .trim()
    .min(2, "La respuesta debe tener al menos 2 caracteres"),
  status: z.enum(["in_progress", "resolved", "closed"]).optional(),
  adminNotes: z.string().optional(),
});

export async function POST(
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
    const parsed = replyAdminSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Datos de respuesta inválidos",
          details: parsed.error.flatten(),
        },
        { status: 400 },
      );
    }

    const updated = await replyToContactThread(
      id,
      {
        role: "admin",
        name: "Soporte Oficial",
      },
      parsed.data.content,
    );

    if (!updated) {
      return NextResponse.json(
        { error: "No se pudo agregar la respuesta al hilo" },
        { status: 500 },
      );
    }

    if (parsed.data.status || parsed.data.adminNotes !== undefined) {
      await updateContactThreadStatus(
        id,
        parsed.data.status ?? updated.status,
        parsed.data.adminNotes,
      );
    }

    try {
      await sendEmail({
        to: updated.email,
        subject: `Respuesta a tu consulta: ${updated.subject}`,
        react: React.createElement(SupportReplyEmail, {
          recipientName: updated.name,
          subject: updated.subject,
          threadId: updated.id,
          replyContent: parsed.data.content,
          isRegisteredUser: Boolean(updated.userId),
        }),
      });
    } catch {}

    const freshThread = await getContactThreadById(id);
    return NextResponse.json({ success: true, thread: freshThread });
  } catch {
    return NextResponse.json(
      { error: "Acceso no autorizado o fallo interno" },
      { status: 403 },
    );
  }
}
