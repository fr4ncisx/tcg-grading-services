import type { ReactNode } from "react";
import { LinearSidebar } from "@/components/layout/linear-sidebar";
import { LinearTopbar } from "@/components/layout/linear-topbar";
import { requireCompleteProfile } from "@/lib/auth/dal";
import { requestsFor } from "@/lib/data/store";
import { gradingReports } from "@/lib/data/mocks";
import { effectiveStatus } from "@/lib/data/status";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const session = await requireCompleteProfile();

  const myRequests = await requestsFor(session.uid);
  const myRequestIds = new Set(myRequests.map((r) => r.id));
  const stats = {
    enProceso: myRequests.filter((r) =>
      ["paid", "received", "in_progress"].includes(effectiveStatus(r)),
    ).length,
    auditadas: gradingReports.filter((rep) => myRequestIds.has(rep.requestId))
      .length,
  };

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-background text-foreground">
      <div className="hidden md:flex h-full">
        <LinearSidebar session={session} stats={stats} />
      </div>

      <div className="flex flex-1 flex-col min-w-0 h-full overflow-hidden">
        <LinearTopbar session={session} />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 scrollbar-thin">
          <div className="mx-auto max-w-6xl w-full">{children}</div>
        </main>
      </div>
    </div>
  );
}
