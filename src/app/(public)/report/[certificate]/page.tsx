import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  Award,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  certificates,
  gradingReports,
  population,
  requests,
} from "@/lib/data/mocks";
import { cards, games, sets } from "@/lib/data/catalog";
import { isScoreRevealed } from "@/lib/data/status";
import { getCrownLabelDetails } from "@/lib/data/scale";
import { formatDate } from "@/lib/data/format";
import { SITE_URL } from "@/lib/data/site-config";
import { RScoreMeter } from "@/components/grading/r-score-meter";
import { SecurityQr } from "@/components/grading/security-qr";
import { PrintCertificateButton } from "@/components/grading/print-button";
import { ImperfectionsViewer } from "@/components/grading/imperfections-viewer";
import { ChainOfCustody } from "@/components/grading/chain-of-custody";
import { CertificateSlabSection } from "@/components/grading/certificate-slab-section";
import { CertificatePrintDossier } from "@/components/grading/certificate-print-dossier";
import { EvaluatorBadge } from "@/components/grading/evaluator-badge";

interface Props {
  params: Promise<{ certificate: string }>;
}

function normalizeCertificate(value: string): string {
  return value
    .toUpperCase()
    .trim()
    .replace(/[^A-Z0-9-]/g, "");
}

function CertificateNotFound({ number }: { number: string }) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-24 text-center sm:px-6">
      <p className="text-sm font-bold text-gold">
        Royal Mint Certification / Verificación
      </p>
      <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground">
        Certificado no encontrado o inactivo
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
        El número{" "}
        <span className="font-mono font-bold text-foreground">{number}</span> no
        corresponde a ningún certificado activo de Royal Mint Certification.
        Verifica que esté completo y sin errores.
      </p>
      <Link
        href="/verify"
        className="mt-8 inline-flex h-11 items-center justify-center rounded-xl bg-gold px-6 text-sm font-bold text-gold-foreground shadow-sm hover:bg-gold/90 transition-colors"
      >
        Volver al verificador
      </Link>
    </div>
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { certificate: rawCertificate } = await params;
  const number = normalizeCertificate(rawCertificate);
  const certificate = certificates.find((c) => c.number === number);
  const report = certificate
    ? gradingReports.find((r) => r.id === certificate.reportId)
    : undefined;
  const card = report ? cards.find((c) => c.id === report.cardId) : undefined;
  const cardName = card ? `${card.name} #${card.number}` : "Espécimen";
  const gradeLabel = report
    ? report.isAuthenticOnly
      ? "Authentic"
      : report.isAltered
        ? "Altered"
        : `${report.gradeName} (${report.grade})`
    : "Certificado Oficial";

  const title = `Certificado #${number} — ${cardName} (${gradeLabel})`;
  const description = `Certificado Oficial e Inmutable de Graduación #${number} para ${cardName}. Evaluación técnica de 5 subgrados oficiales y Graded Case oficial con filtro UV 99.8%.`;

  return {
    title,
    description,
    alternates: {
      canonical: `/report/${number}`,
    },
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/report/${number}`,
      siteName: "Royal Mint Certification",
      locale: "es_AR",
      type: "article",
    },
  };
}

export default async function PublicReportPage({ params }: Props) {
  const { certificate: rawCertificate } = await params;
  const number = normalizeCertificate(rawCertificate);

  const certificate = certificates.find((c) => c.number === number);
  if (!certificate || !certificate.isActive) {
    return <CertificateNotFound number={number} />;
  }

  const report = gradingReports.find((r) => r.id === certificate.reportId);
  if (!report) {
    return <CertificateNotFound number={number} />;
  }

  const card = cards.find((c) => c.id === report.cardId);
  const set = card ? sets.find((s) => s.id === card.setId) : undefined;
  const game = set ? games.find((g) => g.id === set.gameId) : undefined;
  const request = requests.find((s) => s.id === report.requestId) ?? undefined;
  const revealed = request ? isScoreRevealed(request) : true;

  const crownDetails = getCrownLabelDetails(report.grade, {
    isElite: report.grade === 10,
    anomalyCode: report.anomalyCode,
    isAuthenticOnly: report.isAuthenticOnly,
    isAltered: report.isAltered,
  });

  const cardPopulation = population
    .filter((p) => p.cardId === report.cardId)
    .sort((a, b) => b.grade - a.grade);
  const totalPopulation = cardPopulation.reduce(
    (acc, p) => acc + p.quantity,
    0,
  );

  const gameLabel = game?.name.replace("Fútbol - Panini", "Fútbol — Panini");
  const fallbackImage = card?.image || "/cards/fallback.webp";

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Inicio",
            item: SITE_URL,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Verificador",
            item: `${SITE_URL}/verify`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: `Certificado #${number}`,
            item: `${SITE_URL}/report/${number}`,
          },
        ],
      },
      {
        "@type": "Product",
        name: card ? `${card.name} #${card.number}` : `Certificado #${number}`,
        description: `Carta coleccionable certificada con grado ${report.gradeName} (${report.grade}) por Royal Mint Certification.`,
        sku: `ROYAL-${number}`,
        category: gameLabel ?? "Coleccionables",
        offers: {
          "@type": "Offer",
          priceCurrency: "ARS",
          availability: "https://schema.org/InStock",
          url: `${SITE_URL}/report/${number}`,
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="print:hidden mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 space-y-10 overflow-x-hidden">
        <div className="flex items-center justify-between">
          <Link
            href="/verify"
            className="inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground hover:text-gold transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Volver a Verificación</span>
          </Link>
          <div className="flex items-center gap-2">
            <PrintCertificateButton certificateNumber={certificate.number} />
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-10 lg:gap-16 items-start">
          <CertificateSlabSection
            card={card}
            set={set}
            report={report}
            certificate={certificate}
            crownDetails={crownDetails}
            revealed={revealed}
            fallbackImage={fallbackImage}
          />

          <div className="flex-1 w-full space-y-6">
            <header className="space-y-2">
              <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground flex items-center gap-3">
                {card?.name}
                <BadgeCheck className="h-7 w-7 text-blue-500 shrink-0" />
              </h1>
              <ul className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                <li className="font-semibold text-foreground">{gameLabel}</li>
                <li aria-hidden="true">·</li>
                <li>{set?.name}</li>
                <li aria-hidden="true">·</li>
                <li>
                  #{card?.number} / {card?.rarity}
                </li>
              </ul>
            </header>

            <div className="grid sm:grid-cols-2 gap-4">
              <div
                className={`rounded-3xl border p-6 space-y-5 shadow-md print:bg-transparent print:border-black/20 print:shadow-none ${crownDetails.badgeBg} ${crownDetails.badgeBorder}`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-gold">
                    {crownDetails.title}
                  </span>
                  {report.anomalyCode && (
                    <span className="rounded-md border border-orange-500/40 bg-orange-500/20 px-2 py-0.5 text-[10px] font-bold text-orange-400">
                      {report.anomalyCode}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-5">
                  <span className="font-heading text-5xl sm:text-6xl font-black leading-none tabular-nums text-foreground">
                    {revealed
                      ? report.isAuthenticOnly
                        ? "AUTH"
                        : report.isAltered
                          ? "ALT"
                          : report.grade
                      : "??"}
                  </span>
                  <div className="space-y-1">
                    <span className="block font-heading text-xl font-black text-gold">
                      {revealed ? report.letter : "??"}
                    </span>
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      {revealed ? report.gradeName : "Oculto"}
                    </span>
                  </div>
                </div>

                {revealed && (
                  <div className="pt-2">
                    <RScoreMeter score={report.zScore} />
                    <p className="mt-2 text-right text-[10px] font-bold text-gold">
                      R-Score: {report.zScore} / 1000 pts
                    </p>
                  </div>
                )}
              </div>

              <div className="rounded-3xl border border-border/80 bg-card/60 p-6 shadow-md flex flex-col justify-between print:bg-transparent print:border-black/20 print:shadow-none">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 font-heading text-xs font-bold text-foreground">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald" />
                    <span>5 Subgrados</span>
                  </span>
                  <span className="text-[10px] font-semibold text-muted-foreground">
                    Microscopía 10x
                  </span>
                </div>

                {revealed ? (
                  <div className="grid grid-cols-5 gap-1.5 text-center text-xs mt-4">
                    <div className="rounded-xl bg-background/80 border border-border/60 p-2 space-y-1">
                      <span className="block text-[9px] text-muted-foreground font-semibold">
                        Centrado
                      </span>
                      <span className="font-heading font-black text-foreground text-sm">
                        {report.subgrades.centering}
                      </span>
                    </div>
                    <div className="rounded-xl bg-background/80 border border-border/60 p-2 space-y-1">
                      <span className="block text-[9px] text-muted-foreground font-semibold">
                        Esquinas
                      </span>
                      <span className="font-heading font-black text-foreground text-sm">
                        {report.subgrades.corners}
                      </span>
                    </div>
                    <div className="rounded-xl bg-background/80 border border-border/60 p-2 space-y-1">
                      <span className="block text-[9px] text-muted-foreground font-semibold">
                        Bordes
                      </span>
                      <span className="font-heading font-black text-foreground text-sm">
                        {report.subgrades.edges}
                      </span>
                    </div>
                    <div className="rounded-xl bg-background/80 border border-border/60 p-2 space-y-1">
                      <span className="block text-[9px] text-muted-foreground font-semibold">
                        Superficie
                      </span>
                      <span className="font-heading font-black text-foreground text-sm">
                        {report.subgrades.surface}
                      </span>
                    </div>
                    <div className="rounded-xl bg-background/80 border border-border/60 p-2 space-y-1">
                      <span className="block text-[9px] text-muted-foreground font-semibold">
                        Tinta
                      </span>
                      <span className="font-heading font-black text-foreground text-sm">
                        {report.subgrades.ink}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl bg-muted/40 p-3 text-center text-[10px] text-muted-foreground mt-4">
                    Confidenciales hasta la entrega.
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-3xl border border-border/80 bg-card/60 p-6 space-y-3 shadow-md print:bg-transparent print:border-black/20 print:shadow-none">
              <h3 className="font-heading text-sm font-bold text-foreground">
                Reporte Técnico de Graduación
              </h3>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {report.graderNotes}
              </p>
              <div className="flex items-start justify-between border-t border-border/40 pt-3 text-xs text-muted-foreground">
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-bold text-muted-foreground/70 tracking-wider block">
                    Evaluador Acreditado
                  </span>
                  <EvaluatorBadge
                    rawName={report.graderName}
                    seedModifier={certificate.number}
                    size="sm"
                  />
                </div>
                <span className="text-[11px] tabular-nums mt-0.5">
                  Emitido: {formatDate(report.gradedAt)}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 rounded-3xl border border-border/80 bg-card/60 p-6 shadow-md print:bg-transparent print:border-black/20 print:shadow-none">
              <div className="flex items-center gap-4">
                <SecurityQr value={certificate.number} size={48} />
                <div>
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    Verificación QR
                  </span>
                  <span className="font-mono text-xs font-bold text-foreground">
                    #{certificate.number}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-[1fr_340px] gap-8 border-t border-border/60 pt-10">
          <section className="space-y-6">
            <div className="overflow-hidden rounded-3xl border border-border/80 bg-card/60 p-6 shadow-md space-y-4 print:bg-transparent print:border-black/20 print:shadow-none">
              <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-foreground flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-gold" />
                <span>Inspección Óptica Macro</span>
              </h3>
              <ImperfectionsViewer report={report} />
            </div>
          </section>

          <section className="space-y-6">
            <div className="rounded-3xl border border-border/80 bg-card/60 p-6 space-y-3 shadow-md print:bg-transparent print:border-black/20 print:shadow-none print-avoid-break">
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-2 font-heading text-base font-bold text-foreground">
                  <Award className="h-4 w-4 text-gold" aria-hidden="true" />
                  <span>Censo de Población</span>
                </h3>
              </div>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                Distribución de grados certificada para este ejemplar en la base
                de datos nacional.
              </p>
              <table className="w-full text-xs pt-2">
                <thead>
                  <tr className="border-b border-border/60 text-left text-[10px] text-muted-foreground">
                    <th scope="col" className="py-2 font-semibold">
                      Grado
                    </th>
                    <th scope="col" className="py-2 text-right font-semibold">
                      Ejemplares
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40">
                  {cardPopulation.map((row) => (
                    <tr key={row.grade}>
                      <td className="py-2.5 font-bold tabular-nums text-foreground">
                        {row.grade === 10
                          ? "10 R★ Pristine"
                          : `Grado ${row.grade}`}
                      </td>
                      <td className="py-2.5 text-right tabular-nums text-muted-foreground">
                        {row.quantity}
                      </td>
                    </tr>
                  ))}
                  <tr>
                    <td className="pt-3 font-bold text-foreground">
                      Total Registrados
                    </td>
                    <td className="pt-3 text-right font-heading font-black tabular-nums text-gold">
                      {totalPopulation}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <div className="border-t border-border/60 pt-10">
          <ChainOfCustody
            certificateNumber={certificate.number}
            issuedAt={certificate.issuedAt}
            graderName={report.graderName}
            grade={report.grade}
            isElite={report.grade === 10}
          />
        </div>
      </div>

      <CertificatePrintDossier
        certificate={certificate}
        report={report}
        cardName={card?.name ?? "Carta Coleccionable"}
        cardNumber={String(card?.number ?? "0")}
        cardRarity={card?.rarity ?? "Rare"}
        gameLabel={gameLabel ?? "Coleccionables"}
        setName={set?.name ?? "Edición Oficial"}
        frontImage={report.frontImage || card?.image || "/cards/fallback.webp"}
        backImage={report.backImage || "/cards/pokemon-card-back.webp"}
        crownLabelTitle={crownDetails.title}
        crownBadgeBg={crownDetails.badgeBg}
        crownBadgeBorder={crownDetails.badgeBorder}
        crownBadgeText={crownDetails.badgeText}
        isElite={report.grade === 10}
      />
    </>
  );
}
