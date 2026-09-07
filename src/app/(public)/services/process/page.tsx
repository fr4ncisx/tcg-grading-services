import type { Metadata } from "next";
import {
  ClipboardList,
  PackageCheck,
  ShieldCheck,
  Microscope,
  Sparkles,
} from "lucide-react";
import Link from "next/link";

export const metadata: Metadata = {
  title: "El Proceso de Certificación Paso a Paso",
  description:
    "Las cuatro etapas técnicas desde la recepción física en laboratorio, análisis microscópico, emisión de R-Score y sellado.",
};

const stages = [
  {
    icon: PackageCheck,
    title: "1. Recepción, Desempaque y Registro",
    body: "Al ingresar a nuestro laboratorio, cada paquete es desempaquetado bajo cámara de seguridad. Cada espécimen es catalogado con su número de orden único y el estado pasa a 'Recibida' en tiempo real.",
  },
  {
    icon: Microscope,
    title: "2. Análisis Óptico de los 5 Subgrados y Errores de Fábrica",
    body: "Bajo microscopía 10x–100x y luz rasante examinamos Centrado, Esquinas, Bordes, Superficie y Tinta. Se identifican y documentan micro-imperfecciones en alta resolución y se analizan posibles anomalías de manufactura.",
  },
  {
    icon: ShieldCheck,
    title: "3. Grado Numérico, R-Score y Score Sellado",
    body: "Los 5 subgrados se ponderan mediante nuestro algoritmo cuantitativo sobre 1000 puntos (R-Score). La calificación final permanece sellada (??) en el portal hasta que la empresa postal confirma la entrega.",
  },
  {
    icon: Sparkles,
    title: "4. Encapsulado y Despacho",
    body: "La pieza se sella molecularmente por ultrasonido en su cápsula acrílica con protección UV 99%, Crown Label y código QR de verificación inmutable. Se despacha con número de seguimiento postal.",
  },
];

export default function ServicesProcessPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8 space-y-10">
      <div className="border-b border-border/80 pb-6 space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-3 py-1 text-xs font-semibold text-gold">
          <ClipboardList className="h-3.5 w-3.5" />
          <span>Cadena de Custodia Oficial</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold font-heading tracking-tight text-foreground">
          El Proceso de Certificación Paso a Paso
        </h1>
        <p className="max-w-3xl text-sm text-muted-foreground leading-relaxed">
          Cuatro etapas rigurosas y transparentes desde que tu lote ingresa a
          las instalaciones de Royal Mint Certification hasta su retorno
          asegurado.
        </p>
      </div>

      <ol className="grid gap-5 sm:grid-cols-2">
        {stages.map((stage) => (
          <li
            key={stage.title}
            className="group rounded-3xl border border-white/8 bg-white/2 backdrop-blur-sm p-6 sm:p-8 space-y-4 shadow-elevated transition-all duration-200 hover:-translate-y-1 hover:border-gold/30 hover:shadow-2xl hover:shadow-gold/5"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-gold/30 bg-gold/10 text-gold transition-colors group-hover:bg-gold/20">
              <stage.icon className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="font-heading text-base font-bold text-foreground">
              {stage.title}
            </h2>
            <p className="text-xs sm:text-sm leading-relaxed text-muted-foreground">
              {stage.body}
            </p>
          </li>
        ))}
      </ol>

      <div className="rounded-3xl border border-white/8 bg-white/2 backdrop-blur-sm p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-elevated">
        <div>
          <h3 className="font-heading text-sm font-bold text-foreground">
            ¿Listo para enviar tus cartas?
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Consulta nuestra guía paso a paso de embalaje seguro para proteger
            tus piezas en el correo.
          </p>
        </div>
        <Link
          href="/services/packaging"
          className="inline-flex h-10 items-center rounded-xl bg-gold px-5 text-xs font-bold text-gold-foreground shadow-md shadow-gold/20 hover:bg-gold/90 transition-all duration-200 hover:scale-[1.02] shrink-0"
        >
          Ver Guía de Embalaje
        </Link>
      </div>
    </div>
  );
}
