import type { Metadata } from "next";
import { ScaleTable } from "@/components/grading/scale-table";
import { Award } from "lucide-react";
import { SITE_URL } from "@/lib/data/site-config";

export const metadata: Metadata = {
  title: "Escala Oficial de Grados y Errores de Manufactura",
  description:
    "Escala continua 1–10 Royal Pristine (R★), índice cuantitativo R-Score de 1000 puntos y catalogación de errores de manufactura.",
  alternates: {
    canonical: "/services/scale",
  },
  openGraph: {
    title: "Escala Oficial de Grados y Errores de Manufactura",
    description:
      "Escala continua 1–10 Royal Pristine (R★), índice cuantitativo R-Score de 1000 puntos y catalogación de errores de manufactura.",
    url: `${SITE_URL}/services/scale`,
    siteName: "Royal Mint Certification",
    locale: "es_AR",
    type: "website",
  },
};

export default function ServicesScalePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 space-y-8">
      <div className="border-b border-border/80 pb-6 space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-3 py-1 text-xs font-semibold text-gold">
          <Award className="h-3.5 w-3.5" />
          <span>Norma Técnica Oficial</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold font-heading tracking-tight text-foreground">
          Escala Oficial de Grados y Errores de Manufactura
        </h1>
        <p className="max-w-3xl text-sm text-muted-foreground leading-relaxed">
          En Royal Mint Certification combinamos el rigor técnico internacional
          de 10 puntos con la precisión algorítmica del{" "}
          <strong>R-Score (1–1000 puntos)</strong> y la catalogación de errores
          de manufactura e imprenta.
        </p>
      </div>

      <ScaleTable />
    </div>
  );
}
