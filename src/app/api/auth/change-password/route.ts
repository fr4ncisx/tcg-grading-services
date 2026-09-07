import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth/dal";
import { changePassword, getUser } from "@/lib/data/store";
const schema = z.object({
  currentPassword: z.string().optional(),
  newPassword: z
    .string()
    .min(8, "La nueva contraseña debe tener al menos 8 caracteres"),
  confirmPassword: z.string().min(1),
});
export async function POST(request: Request) {
  const session = await getSession();
  if (!session)
    return NextResponse.json({ error: "No authorized" }, { status: 401 });
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success)
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Datos inválidos" },
      { status: 400 },
    );
  if (parsed.data.newPassword !== parsed.data.confirmPassword)
    return NextResponse.json(
      { error: "Las contraseñas no coinciden" },
      { status: 400 },
    );
  const user = await getUser(session.uid);
  const hasExisting = Boolean(user?.passwordHash);
  if (hasExisting && parsed.data.currentPassword !== user?.passwordHash) {
    return NextResponse.json(
      { error: "Contraseña actual incorrecta" },
      { status: 400 },
    );
  }
  await changePassword(session.uid, parsed.data.newPassword);
  return NextResponse.json({ success: true });
}
