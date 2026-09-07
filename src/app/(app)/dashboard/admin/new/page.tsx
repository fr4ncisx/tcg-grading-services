import { requireAdmin } from "@/lib/auth/dal";
import { getDynamicServices, getSystemSettings } from "@/lib/data/store";
import { AssistedRequestWizard } from "@/components/app/assisted-request-wizard";
import { games, sets, cards } from "@/lib/data/catalog";

export const metadata = {
  title: "Cargar Pedido de Cliente",
  description:
    "Carga asistida de solicitudes de graduación para clientes de WhatsApp, Instagram y mostrador.",
};

export default async function AdminNewRequestPage() {
  await requireAdmin();

  const [services, settings] = await Promise.all([
    getDynamicServices(),
    getSystemSettings(),
  ]);

  return (
    <div className="py-2">
      <AssistedRequestWizard
        games={games}
        sets={sets}
        cards={cards}
        services={services}
        settings={settings}
      />
    </div>
  );
}
