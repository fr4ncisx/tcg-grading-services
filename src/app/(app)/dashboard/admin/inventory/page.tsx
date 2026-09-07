import { requireAdmin } from "@/lib/auth/dal";
import { getSystemSettings } from "@/lib/data/store";
import { InventoryForm } from "@/components/app/inventory-form";

export const metadata = {
  title: "Inventario de Graded Cases",
};

export default async function InventoryPage() {
  await requireAdmin();
  const settings = await getSystemSettings();
  return <InventoryForm initialSettings={settings} />;
}
