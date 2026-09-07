import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/dal";
import { requestsFor } from "@/lib/data/store";
import { cards } from "@/lib/data/catalog";
import { certificates, gradingReports } from "@/lib/data/mocks";

export async function GET(request: Request) {
  const session = await getSession();
  if (!session)
    return NextResponse.json({ error: "No authorized" }, { status: 401 });
  const q = (new URL(request.url).searchParams.get("q") ?? "")
    .trim()
    .toLowerCase();
  if (q.length < 2) return NextResponse.json({ groups: [] });
  const myRequests = await requestsFor(session.uid);
  const myRequestIds = new Set(myRequests.map((r) => r.id));
  const requests = myRequests
    .filter(
      (r) =>
        r.trackingNumber.toLowerCase().includes(q) ||
        String(r.id).toLowerCase().includes(q),
    )
    .slice(0, 5)
    .map((r) => ({
      label: `Orden ${r.trackingNumber}`,
      href: `/dashboard/requests/${r.id}`,
    }));
  const reportItems = gradingReports
    .filter((rep) => myRequestIds.has(rep.requestId))
    .map((rep) => ({ rep, card: cards.find((c) => c.id === rep.cardId) }))
    .filter(({ card }) => card && card.name.toLowerCase().includes(q))
    .slice(0, 5)
    .map(({ rep, card }) => ({
      label: card!.name,
      hint: `Grado ${rep.grade} · ${rep.gradeName}`,
      href: `/dashboard/reports/${rep.id}`,
    }));
  const certificateItems = certificates
    .filter((c) => c.isActive && c.number.toLowerCase().includes(q))
    .slice(0, 5)
    .map((c) => ({
      label: `Certificado ${c.number}`,
      href: `/report/${c.number}`,
    }));
  const groups = [
    { label: "Solicitudes", items: requests },
    { label: "Reportes", items: reportItems },
    { label: "Certificados", items: certificateItems },
  ].filter((g) => g.items.length > 0);
  return NextResponse.json({ groups });
}
