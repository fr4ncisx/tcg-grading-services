import { requireAdmin } from "@/lib/auth/dal";
import { getDiscountCodes, getLoyaltyRules } from "@/lib/data/store";
import { AdminDiscountsView } from "@/components/app/admin/discounts-view";

export const metadata = {
  title: "Gestión de Cupones y Fidelización",
};

export default async function AdminDiscountsPage() {
  await requireAdmin();
  const [discounts, loyaltyRules] = await Promise.all([
    getDiscountCodes(),
    getLoyaltyRules(),
  ]);
  return (
    <AdminDiscountsView
      initialDiscounts={discounts}
      initialLoyaltyRules={loyaltyRules}
    />
  );
}
