import { requireSession } from "@/lib/auth/dal";
import { NotificationsCenter } from "@/components/notifications/notifications-center";
export const metadata = { title: "Centro de Notificaciones" };
export default async function NotificationsPage() {
  const session = await requireSession();
  return (
    <div className="py-2">
      <NotificationsCenter session={session} />
    </div>
  );
}
