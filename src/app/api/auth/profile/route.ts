import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth/dal";
import {
  getUser,
  primaryAddressFor,
  updatePrimaryAddress,
  updateUser,
} from "@/lib/data/store";
import { cookies } from "next/headers";
import { cookieOptions, signSession } from "@/lib/auth/session";

const profileSchema = z
  .object({
    name: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
    lastName: z.string().min(2, "El apellido debe tener al menos 2 caracteres"),
    phone: z.string().min(6, "El teléfono de contacto es obligatorio"),
    dni: z.string().optional().nullable(),
    birthDate: z.string().optional().nullable(),
    country: z
      .string()
      .min(1, "El país es obligatorio")
      .optional()
      .default("Argentina"),
    region: z.string().optional().nullable(),
    city: z.string().optional().nullable(),
    postalCode: z.string().optional().nullable(),
    street: z.string().optional().nullable(),
    emailNotifications: z.boolean().optional(),
  })
  .superRefine((data, ctx) => {
    const isArg = data.country === "Argentina" || data.country === "AR";
    if (isArg && data.dni) {
      const cleanDni = data.dni.replace(/\D/g, "");
      if (cleanDni.length > 0 && cleanDni.length < 7) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "El DNI debe tener al menos 7 dígitos",
          path: ["dni"],
        });
      }
    }
    if (data.birthDate) {
      const birth = new Date(data.birthDate);
      if (!isNaN(birth.getTime())) {
        const today = new Date();
        let age = today.getFullYear() - birth.getFullYear();
        const m = today.getMonth() - birth.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
        if (age < 18)
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Debes ser mayor de 18 años para operar en el sistema",
            path: ["birthDate"],
          });
      }
    }
  });

export async function GET() {
  const session = await getSession();
  if (!session)
    return NextResponse.json({ error: "No authorized" }, { status: 401 });
  const user = await getUser(session.uid);
  if (!user)
    return NextResponse.json(
      { error: "Usuario no encontrado" },
      { status: 404 },
    );
  const address = await primaryAddressFor(session.uid);
  return NextResponse.json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      lastName: user.lastName,
      phone: user.phone ?? "",
      dni: user.dni ?? "",
      birthDate: user.birthDate ?? "",
      country: user.country ?? "Argentina",
      role: user.role,
      registeredAt: user.registeredAt,
      emailNotifications: user.emailNotifications ?? true,
    },
    address: address ?? null,
  });
}

export async function PATCH(request: Request) {
  const session = await getSession();
  if (!session) {
    const redirectRes = NextResponse.json(
      { error: "No authorized" },
      { status: 401 },
    );
    redirectRes.headers.set("Location", "/login");
    return NextResponse.json({ error: "No authorized" }, { status: 401 });
  }
  const body = await request.json().catch(() => null);
  if (!body)
    return NextResponse.json(
      { error: "Cuerpo de petición inválido" },
      { status: 400 },
    );
  const result = profileSchema.safeParse(body);
  if (!result.success) {
    const firstError =
      result.error.issues[0]?.message ?? "Datos de perfil inválidos";
    return NextResponse.json({ error: firstError }, { status: 400 });
  }
  const {
    name,
    lastName,
    phone,
    dni,
    birthDate,
    country,
    region,
    city,
    postalCode,
    street,
    emailNotifications,
  } = result.data;
  try {
    const cleanPhone = phone.replace(/\D/g, "");
    const updatedUser = await updateUser(session.uid, {
      name,
      lastName,
      phone: cleanPhone || undefined,
      dni: dni ? dni.replace(/\D/g, "") : undefined,
      birthDate: birthDate || undefined,
      country: country || "Argentina",
      emailNotifications,
    });
    let updatedAddress = await primaryAddressFor(session.uid);
    if (street || city || region || postalCode) {
      updatedAddress = await updatePrimaryAddress(session.uid, {
        country: country || "Argentina",
        region: region || updatedAddress?.region || "",
        city: city || updatedAddress?.city || "",
        postalCode: postalCode || updatedAddress?.postalCode || "",
        street: street || updatedAddress?.street || "",
      });
    }
    if (name !== session.name || lastName !== session.lastName) {
      const store = await cookies();
      store.set(
        cookieOptions.name,
        await signSession(updatedUser),
        cookieOptions,
      );
    }
    return NextResponse.json({
      message: "Perfil y dirección actualizados correctamente",
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        name: updatedUser.name,
        lastName: updatedUser.lastName,
        phone: updatedUser.phone ?? "",
        dni: updatedUser.dni ?? "",
        birthDate: updatedUser.birthDate ?? "",
        country: updatedUser.country ?? "Argentina",
        role: updatedUser.role,
        registeredAt: updatedUser.registeredAt,
        emailNotifications: updatedUser.emailNotifications ?? true,
      },
      address: updatedAddress,
    });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Error al actualizar el perfil";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
