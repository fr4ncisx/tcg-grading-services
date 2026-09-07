"use client";

import { Printer } from "lucide-react";

export function PrintCertificateButton({
  certificateNumber,
}: {
  certificateNumber: string;
}) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      title={`Certificado ${certificateNumber}`}
      className="no-print inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-md border border-border bg-card px-4 text-sm font-semibold shadow-xs outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
      aria-label="Imprimir / Guardar Dossier PDF"
    >
      <Printer className="h-4 w-4" aria-hidden />
      Imprimir / Guardar Dossier PDF
    </button>
  );
}
