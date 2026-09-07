import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth/dal";
import { getContactThreads, getErrorReports } from "@/lib/data/store";
import { AdminMessagesTabs } from "@/components/app/admin/admin-messages-tabs";

export const metadata: Metadata = {
  title: "Bandeja de Mensajes y Errores",
};

export default async function AdminMessagesPage() {
  await requireAdmin();
  const threads = await getContactThreads();
  const reports = await getErrorReports();

  return (
    <div className="py-2">
      <AdminMessagesTabs initialThreads={threads} initialReports={reports} />
    </div>
  );
}
