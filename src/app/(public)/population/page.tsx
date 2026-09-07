import { ProvincePopulationExplorer } from "@/components/grading/province-population-explorer";

export const metadata = {
  title: "Reporte de Población y Densidad",
  description:
    "Distribución geográfica y estadística oficial por grado de los certificados emitidos en Argentina.",
};

export default function PopulationPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-4">
      <div className="space-y-2">
        <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
          Reporte Oficial de Población
        </h1>
        <p className="text-sm text-muted-foreground max-w-2xl">
          Explorador interactivo de distribución geográfica, densidad por
          provincia y certificados numismáticos emitidos por Royal Mint
          Certification.
        </p>
      </div>

      <div className="pt-6">
        <ProvincePopulationExplorer />
      </div>
    </div>
  );
}
