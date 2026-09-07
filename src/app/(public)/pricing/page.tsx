import {
  Check,
  Minus,
  ShieldCheck,
  Zap,
  Sparkles,
  Award,
  Layers,
  Clock,
} from "lucide-react";
import {
  getDynamicServices,
  getAvailableGradedCaseStock,
  readDb,
} from "@/lib/data/store";
import { formatARS } from "@/lib/data/format";
import { cn } from "@/lib/utils";
import { AddToCartButton } from "@/components/cart/add-to-cart-button";
import { WaitlistModalButton } from "@/components/app/waitlist-modal-button";
import { TierFeatureAccordion } from "@/components/grading/tier-feature-accordion";
import { services as seedServices } from "@/lib/data/mocks";

export const metadata = {
  title: "Tarifas Oficiales de Certificación",
  description:
    "Estructura transparente de tarifas por carta según tiempo de procesamiento oficial. Sin comisiones sobre el valor de mercado.",
};

interface FeatureRow {
  name: string;
  description?: string;
  bulk: boolean | string;
  standard: boolean | string;
  bulkExpress: boolean | string;
  express: boolean | string;
  expressPlus: boolean | string;
}

function FeatureCell({
  value,
  checkClass = "text-muted-foreground",
  textClass = "text-foreground font-medium",
}: {
  value: boolean | string;
  checkClass?: string;
  textClass?: string;
}) {
  if (typeof value === "boolean") {
    if (value) return <Check className={cn("h-4 w-4 mx-auto", checkClass)} />;
    return <Minus className="h-4 w-4 mx-auto text-muted-foreground/40" />;
  }
  return <span className={textClass}>{value}</span>;
}

interface FeatureCategory {
  category: string;
  features: FeatureRow[];
}

const comparisonCategories: FeatureCategory[] = [
  {
    category: "Diferencias Operativas",
    features: [
      {
        name: "Tiempo de Procesamiento",
        bulk: "25-35 días hábiles",
        standard: "12-18 días hábiles",
        bulkExpress: "12-18 días hábiles",
        express: "4-7 días hábiles",
        expressPlus: "2-3 días hábiles",
      },
      {
        name: "Prioridad en Mesa de Graduación",
        bulk: false,
        standard: false,
        bulkExpress: "Alta (Lotes)",
        express: true,
        expressPlus: "Inmediata",
      },
      {
        name: "Soporte Técnico Especializado",
        bulk: "Vía Ticket",
        standard: "Vía Ticket",
        bulkExpress: "Vía Ticket",
        express: "Preferencial",
        expressPlus: "Dedicado Inmediato",
      },
      {
        name: "Auditoría por Evaluador Senior",
        bulk: false,
        standard: false,
        bulkExpress: false,
        express: false,
        expressPlus: true,
      },
    ],
  },
  {
    category: "Estándar de Certificación (Incluido en todas las tarifas)",
    features: [
      {
        name: "Evaluación Técnica Completa",
        description:
          "Grado numismático 1-10, 5 subgrados y catalogación de errores de imprenta.",
        bulk: true,
        standard: true,
        bulkExpress: true,
        express: true,
        expressPlus: true,
      },
      {
        name: "Protección y Encapsulado",
        description:
          "Graded case de acrílico óptico, sellado ultrasónico y filtro UV 99%.",
        bulk: true,
        standard: true,
        bulkExpress: true,
        express: true,
        expressPlus: true,
      },
      {
        name: "Trazabilidad Digital Inmutable",
        description:
          "Certificado público QR, galería macro HD y mapeo interactivo de micro-defectos.",
        bulk: true,
        standard: true,
        bulkExpress: true,
        express: true,
        expressPlus: true,
      },
    ],
  },
];

export default async function PricingPage() {
  const [allServices, availableStock, db] = await Promise.all([
    getDynamicServices(),
    getAvailableGradedCaseStock(),
    readDb(),
  ]);
  const isOutOfStock = availableStock === 0;

  const getService = (id: number) =>
    allServices.find((s) => s.id === id) ??
    seedServices.find((s) => s.id === id);

  const bulkService = getService(5);
  const standardService = getService(3);
  const bulkExpressService = getService(4);
  const expressService = getService(2);
  const expressPlusService = getService(1);

  // Algoritmo para determinar la tarifa más popular según el volumen histórico
  const serviceCounts: Record<number, number> = {};
  db.requests.forEach((req) => {
    serviceCounts[req.serviceId] = (serviceCounts[req.serviceId] || 0) + 1;
  });

  let mostPopularServiceId = 2; // Default (Express)
  let maxCount = 0;
  for (const [sId, count] of Object.entries(serviceCounts)) {
    if (count > maxCount) {
      maxCount = count;
      mostPopularServiceId = Number(sId);
    }
  }

  const baseFeatures = [
    "5 Subgrados y notas 1–10",
    "Graded Case Filtro UV 99%",
    "Serial de 8 dígitos y QR",
    "Certificado Digital Oficial",
  ];

  const baseTiers = [
    {
      service: standardService,
      tag: "Servicio Estándar",
      icon: Zap,
      description:
        "Certificación individual de cartas coleccionables con rigurosidad técnica de laboratorio, 5 subgrados y encapsulado definitivo.",
      features: [
        "Turnaround estándar por orden de llegada",
        "Soporte técnico vía ticket",
        ...baseFeatures,
      ],
    },
    {
      service: expressService,
      tag: "Velocidad Prioritaria",
      icon: Sparkles,
      description:
        "Retorno preferencial para usuarios e inversores que precisan certificar piezas clave en plazos acotados.",
      features: [
        "Ingreso prioritario a mesa de graduación",
        "Soporte técnico preferencial",
      ],
      includesAccordionTitle: "Incluye Servicio Estándar",
      includedFeatures: baseFeatures,
    },
    {
      service: expressPlusService,
      tag: "Máxima Prioridad",
      icon: Award,
      description:
        "Atención técnica inmediata y auditoría por Evaluador Senior para piezas históricas y de alta gama.",
      features: [
        "Procesamiento VIP inmediato",
        "Auditoría exclusiva por Evaluador Senior",
        "Soporte técnico directo y prioritario",
      ],
      includesAccordionTitle: "Incluye Servicio Estándar",
      includedFeatures: baseFeatures,
    },
    {
      service: bulkService,
      tag: "Lotes por Volumen",
      icon: Layers,
      description:
        "Tarifa optimizada para usuarios y tiendas que certifican lotes con el mismo estándar de graduación.",
      features: [
        "Procesamiento ordenado de lotes masivos",
        "Tarifa bonificada por escala de volumen",
        "Soporte técnico vía ticket",
        ...baseFeatures,
      ],
    },
    {
      service: bulkExpressService,
      tag: "Volumen con Prioridad",
      icon: Clock,
      description:
        "Procesamiento acelerado para lotes de múltiples piezas con despacho preferencial asegurado.",
      features: [
        "Turnaround preferencial para lotes masivos",
        "Tarifa bonificada por escala de volumen",
        "Soporte técnico preferencial",
      ],
      includesAccordionTitle: "Incluye Bulk",
      includedFeatures: baseFeatures,
    },
  ];

  const popularIndex = baseTiers.findIndex(
    (t) => t.service?.id === mostPopularServiceId,
  );
  if (popularIndex !== -1) {
    const popularTier = baseTiers.splice(popularIndex, 1)[0];
    baseTiers.splice(1, 0, popularTier); // Fuerza el servicio más popular al centro de la fila superior
  }

  const displayTiers = baseTiers.map((tier) => {
    const isPopular = tier.service?.id === mostPopularServiceId;
    return {
      ...tier,
      badge: isPopular ? "Más Popular" : null,
      highlight: isPopular,
    };
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 space-y-16">
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gold">
          <Award className="h-3.5 w-3.5" />
          <span>Tarifas Planas Transparentes · Sin Comisiones Ocultas</span>
        </div>
        <h1 className="font-heading text-4xl sm:text-5xl font-extrabold tracking-tight text-foreground">
          Tarifas Oficiales de Certificación
        </h1>
        <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
          Precios fijos por carta según la velocidad de procesamiento requerida.
          Mismo estándar de evaluación exhaustivo en todas las modalidades.
        </p>
      </div>

      {isOutOfStock && (
        <div className="rounded-2xl border border-red-500/30 bg-red-950/20 p-6 text-center space-y-2.5 max-w-3xl mx-auto shadow-xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-red-500/15 px-3 py-0.5 text-xs font-bold text-red-300 border border-red-500/30">
            Recepción Temporalmente Pausada
          </span>
          <h2 className="font-heading text-xl font-bold text-foreground">
            Capacidad Máxima de Graded Cases Alcanzada
          </h2>
          <p className="text-xs text-muted-foreground max-w-xl mx-auto leading-relaxed">
            Para garantizar el cumplimiento riguroso de nuestros plazos de
            entrega, la contratación de nuevos servicios se encuentra pausada.
            Podés activar un aviso por correo para ser notificado de inmediato
            en la próxima reposición.
          </p>
        </div>
      )}

      <div className="flex flex-wrap justify-center gap-x-6 gap-y-12 lg:gap-y-16 pt-10 pb-6">
        {displayTiers.map(
          ({
            service,
            tag,
            badge,
            highlight,
            icon: Icon,
            description,
            features,
            includesAccordionTitle,
            includedFeatures,
          }) => {
            if (!service) return null;
            return (
              <div
                key={service.id}
                className={cn(
                  "group relative flex flex-col rounded-3xl p-6 sm:p-8 transition-all duration-300 w-full sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)] max-w-95",
                  isOutOfStock && "grayscale opacity-75",
                  highlight
                    ? "border-2 border-gold bg-card/95 shadow-2xl shadow-gold/30 ring-1 ring-gold/50 z-20 scale-[1.02] md:scale-105"
                    : "border border-border/80 bg-card/60 hover:border-white/20 hover:shadow-xl hover:bg-card/80 z-0",
                )}
              >
                {isOutOfStock && (
                  <div className="absolute -top-1 -right-1 overflow-hidden rounded-tr-3xl w-40 h-40 z-30 pointer-events-none">
                    <div className="absolute top-8 -right-10 w-52 transform rotate-45 bg-red-600/90 text-white py-1.5 text-center font-bold text-[10px] tracking-widest uppercase shadow-xl border-y border-red-300/40">
                      Agotado temporalmente
                    </div>
                  </div>
                )}

                {badge && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-gold px-4 py-1 text-[11px] font-black text-gold-foreground uppercase tracking-widest shadow-lg z-30 whitespace-nowrap">
                    {badge}
                  </div>
                )}

                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span
                      className={cn(
                        "text-xs font-bold uppercase tracking-wider",
                        highlight ? "text-gold" : "text-muted-foreground",
                      )}
                    >
                      {tag}
                    </span>
                    <h2 className="font-heading text-2xl font-bold text-foreground mt-1">
                      {service.name}
                    </h2>
                  </div>
                  <div
                    className={cn(
                      "flex h-12 w-12 items-center justify-center rounded-2xl shrink-0 transition-colors duration-300",
                      highlight
                        ? "bg-gold/15 text-gold border border-gold/30"
                        : "bg-white/5 text-muted-foreground border border-white/5 group-hover:border-white/10 group-hover:text-foreground",
                    )}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                </div>

                <p className="mt-4 text-sm text-muted-foreground leading-relaxed min-h-15">
                  {description}
                </p>

                <div className="mt-6 border-y border-border/60 py-5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    Tarifa plana
                  </span>
                  <div className="flex items-baseline gap-1.5 mt-1.5">
                    <span className="font-heading text-4xl font-extrabold tabular-nums text-foreground tracking-tight">
                      {formatARS(service.pricePerCard)}
                    </span>
                    <span className="text-xs font-bold text-muted-foreground uppercase">
                      / carta
                    </span>
                  </div>
                  <div className="mt-3">
                    <span
                      className={cn(
                        "inline-flex items-center rounded-lg px-2.5 py-1 text-[11px] font-bold tracking-wide uppercase",
                        highlight
                          ? "text-gold bg-gold/10"
                          : "text-foreground/70 bg-white/5 border border-white/5",
                      )}
                    >
                      ⏱ Plazo: {service.minDays} a {service.maxDays} días
                      hábiles
                    </span>
                  </div>
                </div>

                <ul className="mt-6 space-y-3.5 text-sm text-muted-foreground flex-1">
                  {features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <div className="rounded-full bg-emerald/15 p-1 mt-0.5 shrink-0">
                        <Check className="h-3 w-3 text-emerald" />
                      </div>
                      <span
                        className={cn(
                          "leading-snug",
                          highlight ? "text-foreground font-medium" : "",
                        )}
                      >
                        {feature}
                      </span>
                    </li>
                  ))}

                  {includesAccordionTitle && includedFeatures && (
                    <li>
                      <TierFeatureAccordion
                        title={includesAccordionTitle}
                        features={includedFeatures}
                        highlight={highlight}
                      />
                    </li>
                  )}
                </ul>

                <div className="mt-8 pt-2">
                  {isOutOfStock ? (
                    <WaitlistModalButton serviceName={service.name} />
                  ) : (
                    <AddToCartButton
                      serviceId={service.id}
                      label={`Contratar ${service.name}`}
                      className={cn(
                        "w-full h-11 rounded-xl text-sm font-bold transition-all shadow-md cursor-pointer",
                        highlight
                          ? "bg-gold text-gold-foreground hover:bg-gold/90 hover:scale-[1.02] shadow-gold/20"
                          : "bg-primary text-primary-foreground hover:bg-primary/90 hover:scale-[1.02]",
                      )}
                    />
                  )}
                </div>
              </div>
            );
          },
        )}
      </div>

      <section className="mt-20 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest text-gold">
            Desglose Comparativo
          </span>
          <h2 className="font-heading text-3xl font-bold tracking-tight text-foreground">
            Comparativa de Modalidades de Graduación
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Evalúa en detalle qué incluye cada modalidad de certificación en
            nuestro laboratorio.
          </p>
        </div>

        <div className="mt-8 overflow-x-auto rounded-3xl border border-border/80 bg-card/40 shadow-xl backdrop-blur-sm">
          <table className="w-full text-left text-xs border-collapse min-w-180">
            <thead>
              <tr className="border-b border-border/80 bg-muted/40">
                <th className="p-4 font-bold text-foreground">
                  Especificación Técnica
                </th>
                <th className="p-4 text-center font-bold text-muted-foreground">
                  Bulk
                </th>
                <th className="p-4 text-center font-bold text-foreground">
                  Estándar
                </th>
                <th className="p-4 text-center font-bold text-muted-foreground">
                  Bulk Express
                </th>
                <th className="p-4 text-center font-bold text-gold">Express</th>
                <th className="p-4 text-center font-bold text-amber-300">
                  Express Plus
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {comparisonCategories.flatMap((cat) => [
                <tr key={cat.category} className="bg-muted/20">
                  <td
                    colSpan={6}
                    className="p-3 font-bold uppercase tracking-wider text-[11px] text-gold"
                  >
                    {cat.category}
                  </td>
                </tr>,
                ...cat.features.map((f) => (
                  <tr
                    key={f.name}
                    className="hover:bg-muted/10 transition-colors"
                  >
                    <td className="p-4">
                      <p className="font-semibold text-foreground">{f.name}</p>
                      {f.description && (
                        <p className="text-[11px] text-muted-foreground mt-0.5">
                          {f.description}
                        </p>
                      )}
                    </td>
                    <td className="p-4 text-center">
                      <FeatureCell value={f.bulk} />
                    </td>
                    <td className="p-4 text-center">
                      <FeatureCell
                        value={f.standard}
                        checkClass="text-emerald"
                      />
                    </td>
                    <td className="p-4 text-center">
                      <FeatureCell value={f.bulkExpress} />
                    </td>
                    <td className="p-4 text-center">
                      <FeatureCell
                        value={f.express}
                        checkClass="text-gold"
                        textClass="font-bold text-gold"
                      />
                    </td>
                    <td className="p-4 text-center">
                      <FeatureCell
                        value={f.expressPlus}
                        checkClass="text-amber-300"
                        textClass="font-bold text-amber-300"
                      />
                    </td>
                  </tr>
                )),
              ])}
            </tbody>
          </table>
        </div>
      </section>

      <div className="grid gap-5 md:grid-cols-2 pt-6">
        <section className="rounded-3xl border border-white/8 bg-white/2 backdrop-blur-sm p-6 sm:p-8 space-y-3 shadow-elevated transition-all duration-200 hover:border-emerald/20">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-emerald" />
            <h3 className="font-heading text-base font-bold text-foreground">
              Plazos de Laboratorio Garantizados
            </h3>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
            Los tiempos de procesamiento se computan en días hábiles desde el
            ingreso físico de la pieza y su registro óptico en la mesa técnica
            hasta el sellado final.
          </p>
        </section>

        <section className="rounded-3xl border border-white/8 bg-white/2 backdrop-blur-sm p-6 sm:p-8 space-y-3 shadow-elevated transition-all duration-200 hover:border-gold/20">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-gold" />
            <h3 className="font-heading text-base font-bold text-foreground">
              Política de Cero Comisión
            </h3>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
            Nuestra tarifa es fija e independiente del valor de mercado de la
            carta. Una carta valuada en USD 10 paga exactamente la misma tarifa
            que una pieza valuada en USD 10.000.
          </p>
        </section>
      </div>
    </div>
  );
}
