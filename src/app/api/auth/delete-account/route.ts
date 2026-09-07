import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSession } from "@/lib/auth/dal";
import { getUser, requestAccountDeletion } from "@/lib/data/store";
import { cookieOptions } from "@/lib/auth/session";
import { sendEmail } from "@/lib/emails/mailer";
import AccountDeletionEmail from "@/lib/emails/templates/account-deletion-email";

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const password = body?.password;
  if (!password || typeof password !== "string") {
    return NextResponse.json(
      { error: "Debes ingresar tu contraseña actual para confirmar la baja" },
      { status: 400 },
    );
  }

  const user = await getUser(session.uid);
  if (!user) {
    return NextResponse.json(
      { error: "Usuario no encontrado" },
      { status: 404 },
    );
  }

  if (user.passwordHash && user.passwordHash !== password) {
    return NextResponse.json(
      { error: "Contraseña incorrecta" },
      { status: 401 },
    );
  }

  const requestedAtIso = await requestAccountDeletion(user.id);
  const deadline = new Date(
    new Date(requestedAtIso).getTime() + 30 * 24 * 60 * 60 * 1000,
  );
  const formattedDeadline = deadline.toLocaleDateString("es-AR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  await sendEmail({
    to: user.email,
    subject: "Solicitud de eliminación de cuenta — Royal Mint Certification",
    react: AccountDeletionEmail({
      recipientName: user.name,
      deadlineDate: formattedDeadline,
    }),
  });

  const store = await cookies();
  store.delete(cookieOptions.name);

  return NextResponse.json({
    success: true,
    deadline: deadline.toISOString(),
    formattedDeadline,
    message: `Solicitud de eliminación registrada. Disponés de 30 días corridos hasta el ${formattedDeadline} para reactivar tu cuenta iniciando sesión.`,
  });
}
