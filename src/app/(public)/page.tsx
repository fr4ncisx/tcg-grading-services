import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Award,
  Sparkles,
  Layers,
  X,
  Check,
} from "lucide-react";
import { HeroSlabShowcase } from "@/components/grading/hero-slab-showcase";
import { CrownLabelsComparator } from "@/components/grading/crown-labels-comparator";
import { getSession } from "@/lib/auth/dal";
import { SITE_NAME, SITE_URL, SUPPORT_EMAIL } from "@/lib/data/site-config";

export const dynamic = "force-dynamic";

export const metadata = {
  title: {
    absolute:
      "Royal Mint Certification | Servicio Oficial de Autenticación y Graduación de Cartas",
  },
  description:
    "Autenticación técnica oficial, 5 subgrados analíticos, certificación de errores de manufactura y encapsulado de grado numismático en Graded Cases de alta pureza.",
};

const metrics = [
  {
    value: "100%",
    label: "Control de Autenticidad",
    description: "Inspección microscópica 10x–100x y espectrometría UV",
  },
  {
    value: "5",
    label: "Subgrados Analíticos",
    description: "Centrado, esquinas, bordes, superficie y tinta",
  },
  {
    value: "ERR-01/99",
    label: "Errores de Fábrica",
    description: "Catalogación formal de anomalías de imprenta legítimas",
  },
  {
    value: "$0",
    label: "Sin Cobro por Valor",
    description: "Tarifa 100% plana sin cobros sobre valor de mercado",
  },
];

const faqs = [
  {
    question: "¿Qué cobertura postal tienen los envíos de cartas?",
    answer:
      "Royal Mint Certification despacha todas las órdenes mediante empresas oficiales de logística (Correo Argentino y mensajería certificada) con código de seguimiento en tiempo real.",
  },
  {
    question: "¿Cuáles son los plazos para abonar una orden solicitada?",
    answer:
      "Toda orden generada en estado pendiente debe abonarse dentro de las 48 a 72 horas hábiles posteriores. Vencido dicho plazo, la solicitud se cancela automáticamente.",
  },
  {
    question: "¿Cómo funciona la escala de 10 puntos y los subgrados?",
    answer:
      "Nuestra escala abarca desde 1.0 Poor hasta 10 Royal Pristine. El índice numismático unifica los 5 subgrados (Centrado, Esquinas, Bordes, Superficie y Tinta) evaluando con exactitud métrica las características de la pieza.",
  },
  {
    question: "¿Qué es el galardón Royal Pristine 10?",
    answer:
      "Es la distinción máxima otorgada exclusivamente a piezas grado 10 cuyos subgrados analíticos alcanzan la perfección, distinguiéndolas con la placa dorada oficial y el serial de alta acuñación.",
  },
  {
    question:
      "¿Cómo se certifican las cartas con errores de fábrica (Misprints)?",
    answer:
      "Mediante el protocolo de Errores de Manufactura e Imprenta (ERR). La carta conserva su nota de conservación acompañada del galardón Crown Amber y el código técnico del error.",
  },
];

export default async function LandingPage() {
  const session = await getSession();

  const landingJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: SITE_NAME,
        alternateName: "Royal Mint Certification",
        url: SITE_URL,
        logo: `${SITE_URL}/logo.png`,
        contactPoint: {
          "@type": "ContactPoint",
          email: SUPPORT_EMAIL,
          contactType: "Customer Support",
          areaServed: "AR",
          availableLanguage: ["Spanish"],
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer,
          },
        })),
      },
    ],
  };

  return (
    <div className="flex flex-col bg-background text-foreground selection:bg-gold/20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(landingJsonLd) }}
      />

      <section className="relative overflow-hidden border-b border-white/8 py-16 sm:py-24 bg-background">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div className="space-y-6">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gold">
                <Sparkles className="h-3.5 w-3.5" />
                <span>
                  Laboratorio Oficial de Certificación Numismática y TCG
                </span>
              </div>

              <h1 className="font-heading text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-6xl leading-[1.08]">
                Autenticación y graduación oficial para{" "}
                <span className="text-gold">cartas coleccionables</span>
              </h1>

              <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-xl">
                Elevamos la preservación numismática de piezas de colección: 5
                subgrados analíticos, protocolo de anomalías de fábrica ERR,
                serial inmutable de 8 dígitos y encapsulado.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  href={session ? "/dashboard/new" : "/signup"}
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-gold px-6 text-xs font-bold text-gold-foreground hover:bg-gold/90 hover:scale-[1.01] transition-all shadow-lg cursor-pointer"
                >
                  <span>Iniciar Certificación</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/pricing"
                  className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/12 bg-white/2 px-6 text-xs font-semibold text-foreground hover:bg-white/2 hover:border-white/20 transition-all cursor-pointer"
                >
                  <span>Ver Tarifas Oficiales</span>
                </Link>
              </div>

              <div className="flex items-center gap-6 pt-2 text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5 font-medium">
                  <CheckCircle2 className="h-4 w-4 text-emerald" />
                  Tarifa plana sin comisiones
                </span>
                <span className="flex items-center gap-1.5 font-medium">
                  <CheckCircle2 className="h-4 w-4 text-emerald" />
                  Acrílico UV-Block 99%
                </span>
                <span className="flex items-center gap-1.5 font-medium">
                  <CheckCircle2 className="h-4 w-4 text-emerald" />
                  Verificación QR pública
                </span>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-md lg:max-w-none">
              <HeroSlabShowcase />
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-white/8 bg-[#0d0e11] py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {metrics.map((m) => (
              <div
                key={m.label}
                className="rounded-2xl border border-white/8 bg-card/60 p-5 space-y-1.5 hover:border-white/8 transition-all shadow-xs"
              >
                <span className="font-heading text-2xl sm:text-3xl font-extrabold text-gold tabular-nums">
                  {m.value}
                </span>
                <h2 className="text-xs font-bold text-foreground">{m.label}</h2>
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  {m.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-white/8 py-20 bg-background">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto space-y-2 mb-12">
            <span className="text-[11px] font-bold uppercase tracking-widest text-gold">
              Pilares de Alta Acuñación
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
              Ingeniería Numismática de Precisión
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Cada ejemplar es examinado bajo microscopía óptica, espectrometría
              UV y evaluación cuantitativa.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-3">
            <div className="rounded-3xl border border-white/8 bg-card/60 p-6 sm:p-8 space-y-4 hover:border-white/8 transition-all flex flex-col justify-between shadow-xs">
              <div className="space-y-3">
                <div className="h-10 w-10 rounded-xl bg-gold/10 border border-gold/30 flex items-center justify-center text-gold">
                  <Award className="h-5 w-5" />
                </div>
                <h3 className="font-heading text-lg font-bold text-foreground">
                  5 Subgrados Analíticos
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Inspección milimétrica de Centrado, Esquinas, Bordes,
                  Superficie y Tinta en escala 10 sin ambigüedades.
                </p>
              </div>
              <div className="pt-4 border-t border-white/8 flex items-center gap-2 text-xs font-semibold text-gold">
                <ShieldCheck className="h-4 w-4" />
                <span>R-Score cuantitativo 1–1000 pts</span>
              </div>
            </div>

            <div className="rounded-3xl border border-white/8 bg-card/60 p-6 sm:p-8 space-y-4 hover:border-white/8 transition-all flex flex-col justify-between shadow-xs">
              <div className="space-y-3">
                <div className="h-10 w-10 rounded-xl bg-gold/10 border border-gold/30 flex items-center justify-center text-gold">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <h3 className="font-heading text-lg font-bold text-foreground">
                  Cápsula
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Acrílico óptico con filtro UV 99% sellado por ultrasonido a
                  nivel molecular. Inviolable, hermético y libre de ácido.
                </p>
              </div>
              <div className="pt-4 border-t border-white/8 flex items-center gap-2 text-xs font-semibold text-emerald">
                <CheckCircle2 className="h-4 w-4" />
                <span>Blindaje molecular permanente</span>
              </div>
            </div>

            <div className="rounded-3xl border border-white/8 bg-card/60 p-6 sm:p-8 space-y-4 hover:border-white/8 transition-all flex flex-col justify-between shadow-xs">
              <div className="space-y-3">
                <div className="h-10 w-10 rounded-xl bg-gold/10 border border-gold/30 flex items-center justify-center text-gold">
                  <Sparkles className="h-5 w-5" />
                </div>
                <h3 className="font-heading text-lg font-bold text-foreground">
                  Catálogo de Errores de Imprenta
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Catalogación técnica de anomalías legítimas de fábrica
                  (Perimetral Shift, Mechanical Crimp, Foil Dislocation).
                </p>
              </div>
              <div className="pt-4 border-t border-white/8 flex items-center gap-2 text-xs font-semibold text-gold">
                <Layers className="h-4 w-4" />
                <span>Crown Amber ERR oficial</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-white/8 py-20 bg-[#0d0e11]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto space-y-2 mb-12">
            <span className="text-[11px] font-bold uppercase tracking-widest text-gold">
              Jerarquía Cromática
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
              Sistema Oficial de Crown Labels
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Placas numismáticas grabadas con tecnología láser para identificar
              con precisión cada categoría de graduación.
            </p>
          </div>

          <div className="max-w-5xl mx-auto">
            <CrownLabelsComparator />
          </div>
        </div>
      </section>

      <section className="border-b border-white/8 py-20 bg-background">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto space-y-2 mb-12">
            <span className="text-[11px] font-bold uppercase tracking-widest text-gold">
              Preservación vs Riesgo
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
              Carta Suelta frente a Cápsula Royal Mint
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Compara el impacto de la degradación ambiental frente al
              encapsulado.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 max-w-4xl mx-auto">
            <div className="rounded-3xl border border-destructive/25 bg-destructive/10 p-6 sm:p-8 space-y-5">
              <div className="flex items-center justify-between border-b border-destructive/20 pb-3">
                <span className="font-heading text-base font-bold text-destructive">
                  Carta Sin Graduar (Raw)
                </span>
                <span className="text-[10px] font-bold text-destructive uppercase bg-destructive/10 px-2 py-0.5 rounded-full">
                  Vulnerable
                </span>
              </div>
              <ul className="space-y-3 text-xs text-muted-foreground">
                <li className="flex items-start gap-2.5">
                  <X className="h-4 w-4 shrink-0 text-destructive mt-0.5" />
                  <span>
                    <strong>Desgaste por fricción:</strong> El almacenamiento en
                    folios blandos degrada esquinas y bordes.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <X className="h-4 w-4 shrink-0 text-destructive mt-0.5" />
                  <span>
                    <strong>Decoloración UV:</strong> La exposición a la luz
                    solar desvanece los pigmentos originales.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <X className="h-4 w-4 shrink-0 text-destructive mt-0.5" />
                  <span>
                    <strong>Discusión de estado:</strong> Criterios subjetivos
                    sobre el valor y la condición real de la carta.
                  </span>
                </li>
              </ul>
            </div>

            <div className="rounded-3xl border border-gold/30 bg-card/70 p-6 sm:p-8 space-y-5 shadow-lg">
              <div className="flex items-center justify-between border-b border-gold/20 pb-3">
                <span className="font-heading text-base font-bold text-gold">
                  Cápsula Royal Mint
                </span>
                <span className="text-[10px] font-bold text-emerald uppercase bg-emerald/10 px-2 py-0.5 rounded-full border border-emerald/30">
                  Inviolable
                </span>
              </div>
              <ul className="space-y-3 text-xs text-muted-foreground">
                <li className="flex items-start gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-emerald mt-0.5" />
                  <span>
                    <strong>Encapsulado 100% hermético:</strong> Bloquea polvo,
                    humedad y contaminantes ambientales.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-emerald mt-0.5" />
                  <span>
                    <strong>Filtro UV-Block 99%:</strong> Acrílico virgen de
                    grado óptico que preserva la intensidad de la tinta.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-emerald mt-0.5" />
                  <span>
                    <strong>Certificado Inmutable:</strong> Registro público
                    oficial con código QR y visualización 3D.
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-[#0d0e11] border-b border-white/8 relative overflow-hidden">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center space-y-6 relative z-10">
          <h2 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
            Protege y certifica tus cartas coleccionables hoy
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-lg mx-auto">
            Envía tus piezas a evaluación numismática con el estándar oficial de
            Royal Mint Certification.
          </p>
          <div className="pt-2">
            <Link
              href={session ? "/dashboard/new" : "/signup"}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-gold px-7 text-xs font-bold text-gold-foreground hover:bg-gold/90 hover:scale-[1.01] transition-all shadow-xl cursor-pointer"
            >
              <span>Crear Solicitud de Certificación</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
