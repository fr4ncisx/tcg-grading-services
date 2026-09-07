import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth/dal";
import { addAddress } from "@/lib/data/store";

const schema = z.object({
  country: z.string().min(2),
  region: z.string().min(2),
  city: z.string().min(2),
  postalCode: z.string().min(3),
  street: z.string().min(5),
});

export async function POST(request: Request) {
  const session = await getSession();
  if (!session)
    return NextResponse.json({ error: "No authorized" }, { status: 401 });
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Datos inválidos" },
      { status: 400 },
    );
  }
  if (parsed.data.country !== "Argentina" && parsed.data.country !== "AR") {
    return NextResponse.json(
      {
        error:
          "El servicio de grading físico opera exclusivamente dentro de Argentina.",
      },
      { status: 400 },
    );
  }
  const address = await addAddress({
    id: 0,
    userId: session.uid,
    country: parsed.data.country,
    region: parsed.data.region,
    city: parsed.data.city,
    postalCode: parsed.data.postalCode,
    street: parsed.data.street,
    isPrimary: false,
  });
  return NextResponse.json({ address }, { status: 201 });
}
