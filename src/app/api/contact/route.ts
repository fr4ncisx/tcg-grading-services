import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth/dal";
import { createContactThread } from "@/lib/data/store";

const contactSchema = z.object({
  name: z.string().trim().min(2, "El nombre debe tener al menos 2 caracteres"),
  email: z.string().trim().email("El correo electrónico no es válido"),
  topic: z.enum(["consulta", "envio", "certificado", "otro"]),
  subject: z
    .string()
    .trim()
    .min(3, "El asunto debe tener al menos 3 caracteres"),
  message: z
    .string()
    .trim()
    .min(10, "El mensaje debe tener al menos 10 caracteres"),
});

export async function POST(request: Request) {
  try {
    const json = await request.json().catch(() => null);
    const parsed = contactSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Datos de formulario inválidos",
          details: parsed.error.flatten(),
        },
        { status: 400 },
      );
    }

    const session = await getSession();
    const userId = session?.uid;

    const thread = await createContactThread({
      userId,
      name: parsed.data.name,
      email: parsed.data.email,
      topic: parsed.data.topic,
      subject: parsed.data.subject,
      message: parsed.data.message,
    });

    return NextResponse.json({ success: true, thread }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Error interno al procesar el mensaje de contacto" },
      { status: 500 },
    );
  }
}
