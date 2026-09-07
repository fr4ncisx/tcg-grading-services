import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth/dal";
import { getDynamicServices, updateService } from "@/lib/data/store";
export const dynamic = "force-dynamic";
const updateServiceSchema = z.object({
  id: z.number().int().positive("El ID del servicio es requerido"),
  name: z.string().min(2).optional(),
  pricePerCard: z
    .number()
    .int()
    .min(1000, "El precio mínimo por carta es $1.000")
    .optional(),
  minDays: z.number().int().min(1, "Mínimo 1 día").optional(),
  maxDays: z.number().int().min(1, "Mínimo 1 día").optional(),
  estimatedDays: z.number().int().min(1).optional(),
  maxInsuredValue: z.number().int().min(10000).optional(),
  isActive: z.boolean().optional(),
  minCards: z.number().int().min(1).optional(),
  maxCards: z.number().int().min(1).optional(),
});
const RESTRICTED = { error: "Acceso restringido" };
export async function GET() {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json(RESTRICTED, { status: 403 });
  try {
    const services = await getDynamicServices();
    return NextResponse.json({ services });
  } catch (error) {
    const msg =
      error instanceof Error ? error.message : "Error al obtener servicios";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
export async function POST(req: Request) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json(RESTRICTED, { status: 403 });
  try {
    const body = await req.json().catch(() => null);
    if (!body)
      return NextResponse.json(
        { error: "Payload JSON inválido" },
        { status: 400 },
      );
    const parsed = updateServiceSchema.safeParse(body);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      const message =
        issue?.path[0] === "pricePerCard" && issue.code === "too_small"
          ? "El precio mínimo por carta es $1.000"
          : (issue?.message ?? "Datos inválidos");
      return NextResponse.json({ error: message }, { status: 400 });
    }
    const { id, ...updates } = parsed.data;
    if (
      typeof updates.minDays === "number" &&
      typeof updates.maxDays === "number" &&
      updates.minDays > updates.maxDays
    ) {
      return NextResponse.json(
        { error: "El plazo mínimo no puede superar al plazo máximo" },
        { status: 400 },
      );
    }
    if (updates.maxDays && !updates.estimatedDays)
      updates.estimatedDays = updates.maxDays;
    const updated = await updateService(id, updates);
    return NextResponse.json({ success: true, service: updated });
  } catch (error) {
    const msg =
      error instanceof Error ? error.message : "Error al actualizar servicio";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
