import { NextResponse } from "next/server";
import { signupSchema } from "@/lib/auth/schemas";
import { registerUser } from "@/lib/data/store";
import { signSession, cookieOptions } from "@/lib/auth/session";
import { cookies } from "next/headers";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = signupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Datos inválidos" },
      { status: 400 },
    );
  }
  if (body && typeof body === "object" && "role" in body) {
    delete (body as Record<string, unknown>).role;
  }
  try {
    const user = await registerUser(parsed.data as never);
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
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "No se pudo crear la cuenta";
    const status = msg.includes("Ya existe") ? 409 : 400;
    return NextResponse.json({ error: msg }, { status });
  }
}
