import { NextResponse } from "next/server";
import { loginSchema } from "@/lib/auth/schemas";
import {
  checkAndProcessAccountDeletion,
  getUserByEmail,
} from "@/lib/data/store";
import { signSession, cookieOptions } from "@/lib/auth/session";
import { cookies } from "next/headers";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Datos de acceso inválidos" },
      { status: 400 },
    );
  }
  const user = await getUserByEmail(parsed.data.email);
  if (!user || user.passwordHash !== parsed.data.password) {
    return NextResponse.json(
      { error: "Credenciales incorrectas" },
      { status: 401 },
    );
  }

  if (user.deletionRequestedAt) {
    const deletionCheck = await checkAndProcessAccountDeletion(user);
    if (deletionCheck.deleted) {
      return NextResponse.json(
        { error: "Esta cuenta ha sido eliminada definitivamente" },
        { status: 401 },
      );
    }
  }

  if (user.isActive === false) {
    return NextResponse.json(
      { error: "Tu cuenta ha sido desactivada por un administrador" },
      { status: 401 },
    );
  }
  const token = await signSession(user);
  const store = await cookies();
  store.set({ ...cookieOptions, value: token });
  return NextResponse.json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      lastName: user.lastName,
      role: user.role,
    },
    restored: Boolean(user.deletionRequestedAt),
  });
}
