import { requireAdmin } from "@/lib/auth/dal";
import {
  cleanupExpiredReservations,
  getPendingTransferOrders,
} from "@/lib/data/store";
import { TransfersView } from "@/components/app/admin/transfers-view";

export const metadata = {
  title: "Transferencias Bancarias",
};

export default async function AdminTransfersPage() {
  await requireAdmin();
  await cleanupExpiredReservations();
  const pendingOrders = await getPendingTransferOrders();

  return <TransfersView initialOrders={pendingOrders} />;
}
