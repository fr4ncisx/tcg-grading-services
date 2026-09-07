import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Bug } from "lucide-react";
import { ErrorReportForm } from "@/components/layout/error-report-form";
import { verifyIncidentTrace } from "@/lib/data/store";

export const metadata: Metadata = { title: "Reportar un Inconveniente" };

interface Props {
  searchParams: Promise<{ traceId?: string }>;
}

export default async function ErrorReportPage({ searchParams }: Props) {
  const { traceId } = await searchParams;

  if (!traceId || !(await verifyIncidentTrace(traceId))) {
    redirect("/contact");
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
        <Bug className="h-3.5 w-3.5 text-destructive" aria-hidden="true" />
        Soporte Técnico
      </span>
      <h1 className="mt-4 text-display font-bold tracking-tight">
        Reportar un Inconveniente
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Si experimentaste un problema en la plataforma, completá los datos a
        continuación para que nuestro equipo pueda solucionarlo.
      </p>
      <div className="mt-8">
        <ErrorReportForm traceId={traceId} />
      </div>
    </div>
  );
}
