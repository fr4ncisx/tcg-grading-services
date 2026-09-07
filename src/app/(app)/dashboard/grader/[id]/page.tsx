import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";
import { requireGrader } from "@/lib/auth/dal";
import { requestFor } from "@/lib/data/store";
import { requests, services } from "@/lib/data/mocks";
import { cards } from "@/lib/data/catalog";
import { GraderForm } from "@/components/app/grader-form";

export const metadata = { title: "Mesa de Graduación" };
export default async function GraderRequestPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireGrader();
  const { id } = await params;
  let request = await requestFor(1, id);
  if (!request) request = await requestFor(2, id);
  if (!request) request = requests.find((r) => r.id === id);
  if (!request) notFound();
  const service = services.find((s) => s.id === request.serviceId);
  if (!service) notFound();
  const enrichedItems = request.items.map((i) => {
    const card = cards.find((c) => c.id === i.cardId);
    return { ...i, card };
  });
  return (
    <div>
      <Link
        href="/dashboard/grader"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
        Volver a la bandeja
      </Link>
      <div className="mb-6 mt-4">
        <span className="font-heading text-xs font-bold uppercase tracking-widest text-primary">
          EVALUACIÓN INDIVIDUAL
        </span>
        <h1 className="text-h1 font-heading font-bold tracking-tight mt-1 tabular-nums">
          {request.trackingNumber}
        </h1>
        <p className="mt-1 text-muted-foreground">Servicio: {service.name}</p>
      </div>
      <GraderForm request={request} items={enrichedItems} />
    </div>
  );
}
