import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/dal";
import {
  getUser,
  isProfileComplete,
  primaryAddressFor,
} from "@/lib/data/store";
import { OnboardingForm } from "@/components/auth/onboarding-form";
import { Logo } from "@/components/layout/logo";

export const metadata: Metadata = { title: "Completar Perfil" };

export default async function OnboardingPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const user = await getUser(session.uid);
  if (user) {
    const address = await primaryAddressFor(session.uid);
    if (isProfileComplete(user, address)) redirect("/dashboard");
  }

  return (
    <div className="w-full max-w-xl mx-auto px-4 py-8 sm:py-12">
      <div className="rounded-3xl border border-white/12 bg-card/80 p-6 sm:p-8 shadow-2xl backdrop-blur-xl">
        <Logo size="lg" className="mb-5 justify-center" />
        <h1 className="font-heading text-2xl font-extrabold tracking-tight text-foreground text-center">
          Completa tu perfil
        </h1>
        <p className="mt-1 text-xs text-muted-foreground text-center max-w-md mx-auto">
          Ingresa tus datos de identidad y domicilio postal para poder
          despacharte las piezas encapsuladas.
        </p>
        <div className="mt-6">
          <OnboardingForm
            user={{
              name: user?.name ?? session.name,
              lastName: user?.lastName ?? session.lastName,
              email: session.email,
            }}
          />
        </div>
      </div>
    </div>
  );
}
