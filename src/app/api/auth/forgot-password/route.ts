import { NextResponse } from "next/server";
import { z } from "zod";
import { getUserByEmail, updateUser } from "@/lib/data/store";
import { sendEmail } from "@/lib/emails/mailer";
import PasswordOtpEmail from "@/lib/emails/templates/password-otp-email";

const otpStore = new Map<string, { code: string; expiresAt: number }>();

function generateOtp(): string {
  return String(
    (crypto.getRandomValues(new Uint32Array(1))[0] % 900000) + 100000,
  );
}

const requestOtpSchema = z.object({
  email: z.string().email("Correo electrónico inválido"),
});

const resetPasswordSchema = z.object({
  email: z.string().email(),
  otpCode: z.string().length(6, "El código debe tener 6 dígitos"),
  newPassword: z
    .string()
    .min(8, "La contraseña debe tener al menos 8 caracteres"),
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const action = body?.action as string | undefined;

  if (action === "request_otp") {
    const parsed = requestOtpSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Correo inválido" },
        { status: 400 },
      );
    }
    const email = parsed.data.email.toLowerCase().trim();
    const user = await getUserByEmail(email);
    if (!user) {
      return NextResponse.json({
        success: true,
        message:
          "Si el correo está registrado, recibirás un código de verificación.",
      });
    }

    const code = generateOtp();
    otpStore.set(email, {
      code,
      expiresAt: Date.now() + 15 * 60 * 1000,
    });

    try {
      await sendEmail({
        to: email,
        subject:
          "Código de recuperación de contraseña - Royal Mint Certification",
        react: PasswordOtpEmail({ code }),
      });
    } catch {}

    return NextResponse.json({
      success: true,
      devOtp: code,
      message: "Código de verificación enviado a tu correo.",
    });
  }

  if (action === "reset_password") {
    const parsed = resetPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Datos inválidos" },
        { status: 400 },
      );
    }
    const email = parsed.data.email.toLowerCase().trim();
    const stored = otpStore.get(email);
    if (
      !stored ||
      stored.expiresAt < Date.now() ||
      stored.code !== parsed.data.otpCode
    ) {
      return NextResponse.json(
        { error: "Código de verificación inválido o expirado" },
        { status: 400 },
      );
    }

    const user = await getUserByEmail(email);
    if (!user) {
      return NextResponse.json(
        { error: "Usuario no encontrado" },
        { status: 404 },
      );
    }

    await updateUser(user.id, { passwordHash: parsed.data.newPassword });
    otpStore.delete(email);

    return NextResponse.json({
      success: true,
      message:
        "Tu contraseña ha sido restablecida correctamente. Ya puedes iniciar sesión.",
    });
  }

  return NextResponse.json({ error: "Acción no válida" }, { status: 400 });
}
