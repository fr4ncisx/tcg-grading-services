import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/dal";
import { getUser, exportUserData } from "@/lib/data/store";
import { sendEmail } from "@/lib/emails/mailer";
import DataExportOtpEmail from "@/lib/emails/templates/data-export-otp-email";

const exportOtpStore = new Map<number, { code: string; expiresAt: number }>();

function generateOtp(): string {
  return String(
    (crypto.getRandomValues(new Uint32Array(1))[0] % 900000) + 100000,
  );
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const action = body?.action as string | undefined;

  if (action === "request_otp") {
    const user = await getUser(session.uid);
    if (!user) {
      return NextResponse.json(
        { error: "Usuario no encontrado" },
        { status: 404 },
      );
    }

    const code = generateOtp();
    const expiresAt = Date.now() + 15 * 60 * 1000;
    exportOtpStore.set(session.uid, { code, expiresAt });

    await sendEmail({
      to: user.email,
      subject:
        "Código de verificación para descarga de datos personales — Royal Mint Certification",
      react: DataExportOtpEmail({ code }),
    });

    return NextResponse.json({
      success: true,
      message: "Código de verificación enviado a tu correo electrónico",
      devOtp: process.env.NODE_ENV === "development" ? code : undefined,
    });
  }

  if (action === "verify_and_export") {
    const code = String(body?.otpCode ?? "").trim();
    if (!code) {
      return NextResponse.json(
        { error: "Debes ingresar el código de verificación" },
        { status: 400 },
      );
    }

    const entry = exportOtpStore.get(session.uid);
    if (!entry || entry.code !== code || Date.now() > entry.expiresAt) {
      return NextResponse.json(
        { error: "Código inválido o expirado" },
        { status: 400 },
      );
    }

    exportOtpStore.delete(session.uid);

    const exportData = await exportUserData(session.uid);
    if (!exportData) {
      return NextResponse.json(
        { error: "No se pudieron recopilar los datos del usuario" },
        { status: 404 },
      );
    }

    return new Response(JSON.stringify(exportData, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="royal-data-export-${session.uid}.json"`,
      },
    });
  }

  return NextResponse.json({ error: "Acción no válida" }, { status: 400 });
}
