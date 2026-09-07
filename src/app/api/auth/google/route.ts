import { NextResponse } from "next/server";
import { z } from "zod";
import {
  createOrFindGoogleUser,
  isProfileComplete,
  primaryAddressFor,
} from "@/lib/data/store";
import { cookieOptions, signSession } from "@/lib/auth/session";
import { cookies } from "next/headers";
const schema = z.object({
  email: z.string().email("Correo de Google inválido"),
  name: z.string().min(1, "El nombre es obligatorio"),
  lastName: z.string().optional().default(""),
});
export async function POST(request: Request) {
  const data = await request.json().catch(() => null);
  const result = schema.safeParse(data);
  if (!result.success)
    return NextResponse.json(
      { error: result.error.issues[0]?.message ?? "Datos de Google inválidos" },
      { status: 400 },
    );
  const { email, name, lastName } = result.data;
  const { user } = await createOrFindGoogleUser({ email, name, lastName });
  const address = await primaryAddressFor(user.id);
  const complete = isProfileComplete(user, address);
  const store = await cookies();
  store.set({ ...cookieOptions, value: await signSession(user) });
  return NextResponse.json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      lastName: user.lastName,
      role: user.role,
    },
    requiresOnboarding: !complete,
  });
}
