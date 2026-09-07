import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/dal";

const otpStore = new Map<number, string>();

function generateOtp(): string {
  return String(
    (crypto.getRandomValues(new Uint32Array(1))[0] % 900000) + 100000,
  );
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session)
    return NextResponse.json({ error: "No authorized" }, { status: 401 });
  const body = await request.json().catch(() => null);
  const action = body?.action as string | undefined;

  if (action === "request_password_otp" || action === "request_grader_otp") {
    const code = generateOtp();
    otpStore.set(session.uid, code);
    return NextResponse.json({ success: true, devOtp: code });
  }

  if (action === "verify_password_otp" || action === "verify_grader_otp") {
    const code = String(body?.otpCode ?? "");
    const stored = otpStore.get(session.uid);
    if (!stored || stored !== code) {
      return NextResponse.json(
        { error: "Código inválido o expirado" },
        { status: 400 },
      );
    }
    otpStore.delete(session.uid);
    return NextResponse.json({ success: true });
  }

  if (action === "toggle_2fa") {
    const enabled = crypto.getRandomValues(new Uint8Array(1))[0] % 2 === 1;
    return NextResponse.json({
      twoFactorEnabled: enabled,
      twoFactorSecret: "ROYAL-7K9X-2026",
      message: enabled ? "2FA activado" : "2FA desactivado",
    });
  }

  return NextResponse.json({ error: "Acción no válida" }, { status: 400 });
}
