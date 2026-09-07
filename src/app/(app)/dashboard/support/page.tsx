import type { Metadata } from "next";
import { requireSession } from "@/lib/auth/dal";
import { getContactThreads } from "@/lib/data/store";
import { SupportThreadsView } from "@/components/app/support-threads-view";

export const metadata: Metadata = {
  title: "Soporte y Consultas",
};

interface Props {
  searchParams: Promise<{ threadId?: string }>;
}

export default async function CollectorSupportPage({ searchParams }: Props) {
  const session = await requireSession();
  const { threadId } = await searchParams;
  const threads = await getContactThreads(session.uid);

  return (
    <div className="py-2">
      <SupportThreadsView initialThreads={threads} activeThreadId={threadId} />
    </div>
  );
}
