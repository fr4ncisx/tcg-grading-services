import { redirect } from "next/navigation";
import { requireCompleteProfile } from "@/lib/auth/dal";
import {
  getDynamicServices,
  getSystemSettings,
  getDiscountCodes,
  getAvailableGradedCaseStock,
  evaluateAndTriggerLoyaltyRewards,
} from "@/lib/data/store";
import { addressesFor } from "@/lib/data/store";

import { RequestWizard } from "@/components/app/request-wizard";
import { games, sets, cards } from "@/lib/data/catalog";

export const metadata = {
  title: "Nueva Solicitud de Certificación",
};

export default async function NewRequestPage() {
  const session = await requireCompleteProfile();
  if (session.role === "grader") {
    redirect("/dashboard/grader");
  }
  await evaluateAndTriggerLoyaltyRewards(session.uid);
  const [services, settings, discountCodes, addresses, availableStock] =
    await Promise.all([
      getDynamicServices(),
      getSystemSettings(),
      getDiscountCodes(),
      addressesFor(session.uid),
      getAvailableGradedCaseStock(),
    ]);
  return (
    <div>
      <h1 className="text-h1 font-semibold tracking-tight">Nueva solicitud</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Cuatro pasos: elige tus cartas, selecciona el servicio, confirma envío y
        pago, y revisa el total antes de confirmar.
      </p>
      <div className="mt-6">
        <RequestWizard
          games={games}
          sets={sets}
          cards={cards}
          services={services}
          settings={settings}
          discountCodes={discountCodes}
          addresses={addresses}
          userId={session.uid}
          role={session.role}
          availableStock={availableStock}
        />
      </div>
    </div>
  );
}
