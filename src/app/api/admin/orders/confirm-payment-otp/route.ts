import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth/dal";
import { confirmRequestPayment } from "@/lib/data/store";
import { sendEmail } from "@/lib/emails/mailer";
import PasswordOtpEmail from "@/lib/emails/templates/password-otp-email";

const otpStore = new Map<string, { code: string; expiresAt: number }>();

const requestOtpSchema = z.object({
  action: z.literal("request_otp"),
  requestId: z.string().min(1, "ID de pedido requerido"),
});

const verifyOtpSchema = z.object({
  action: z.literal("verify_and_confirm"),
  requestId: z.string().min(1, "ID de pedido requerido"),
  otpCode: z.string().length(6, "El código OTP debe ser de 6 dígitos"),
  reference: z.string().trim().optional(),
});

const payloadSchema = z.discriminatedUnion("action", [
  requestOtpSchema,
  verifyOtpSchema,
]);

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const parsed = payloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Solicitud inválida" },
      { status: 400 },
    );
  }

  const { action, requestId } = parsed.data;

  if (action === "request_otp") {
    const code = (
      (crypto.getRandomValues(new Uint32Array(1))[0] % 900000) +
      100000
    ).toString();
    const expiresAt = Date.now() + 10 * 60 * 1000;
    const cacheKey = `${session.uid}:${requestId}`;

    otpStore.set(cacheKey, { code, expiresAt });

    await sendEmail({
      to: session.email,
      subject: `Código de confirmación de pago — Pedido ${requestId}`,
      react: PasswordOtpEmail({ code }),
    });

    const isDev = process.env.NODE_ENV !== "production";
    return NextResponse.json({
      success: true,
      message: "Código enviado a tu correo electrónico",
      devOtp: isDev ? code : undefined,
    });
  }

  if (action === "verify_and_confirm") {
    const { otpCode, reference } = parsed.data;
    const cacheKey = `${session.uid}:${requestId}`;
    const record = otpStore.get(cacheKey);

    const isDevMatch =
      process.env.NODE_ENV !== "production" && otpCode === "123456";

    if (!record && !isDevMatch) {
      return NextResponse.json(
        { error: "Código expirado o no solicitado. Solicita uno nuevo." },
        { status: 400 },
      );
    }

    if (record) {
      if (Date.now() > record.expiresAt) {
        otpStore.delete(cacheKey);
        return NextResponse.json(
          { error: "El código ha expirado. Solicita un nuevo código." },
          { status: 400 },
        );
      }

      if (record.code !== otpCode && !isDevMatch) {
        return NextResponse.json(
          { error: "El código ingresado es incorrecto." },
          { status: 400 },
        );
      }

      otpStore.delete(cacheKey);
    }

    const updated = await confirmRequestPayment(requestId, reference);
    if (!updated) {
      return NextResponse.json(
        { error: "No se encontró el pedido o ya no puede ser modificado" },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Transferencia confirmada y pedido marcado como pagado",
      request: updated,
    });
  }

  return NextResponse.json({ error: "Acción no soportada" }, { status: 400 });
}
