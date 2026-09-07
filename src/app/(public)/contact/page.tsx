import { ContactForm } from "@/components/layout/contact-form";
import { getSession } from "@/lib/auth/dal";
import { getUser } from "@/lib/data/store";

export const metadata = { title: "Contacto y Mesa de Entrada" };

export default async function ContactPage() {
  const session = await getSession();
  const user = session ? await getUser(session.uid) : null;
  const initialUser = user
    ? { name: `${user.name} ${user.lastName ?? ""}`.trim(), email: user.email }
    : undefined;

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <h1 className="text-display font-bold tracking-tight">Contacto</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Canal oficial de atención técnica y consultas generales. Respuesta
        estimada en 24 a 48 horas hábiles.
      </p>
      <div className="mt-8">
        <ContactForm initialUser={initialUser} />
      </div>
    </div>
  );
}
