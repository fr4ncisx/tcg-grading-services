import type { Metadata } from "next";
import { PackagingGuide } from "@/components/grading/packaging-guide";
import { Package } from "lucide-react";

export const metadata: Metadata = {
  title: "Guía Oficial de Embalaje Seguro",
  description:
    "Protocolo de protección física para enviar cartas coleccionables al laboratorio de Royal Mint Certification sin riesgos mecánicos.",
};

export default function ServicesPackagingPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8 space-y-8">
      <div className="border-b border-border/80 pb-6 space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-3 py-1 text-xs font-semibold text-gold">
          <Package className="h-3.5 w-3.5" />
          <span>Protocolo de Protección en Tránsito</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold font-heading tracking-tight text-foreground">
          Guía Oficial de Embalaje Seguro
        </h1>
        <p className="max-w-3xl text-sm text-muted-foreground leading-relaxed">
          Sigue estas recomendaciones profesionales para asegurar que tus cartas
          lleguen a nuestro laboratorio exactamente en el mismo estado en que
          salieron de tus manos.
        </p>
      </div>

      <PackagingGuide />
    </div>
  );
}
