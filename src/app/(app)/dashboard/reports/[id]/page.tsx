import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, BadgeCheck, Layers, Microscope } from "lucide-react";
import { requireSession } from "@/lib/auth/dal";
import { requestsFor, reportVisibleSync } from "@/lib/data/store";
import { certificates, gradingReports, requests } from "@/lib/data/mocks";
import { cards, sets } from "@/lib/data/catalog";
import { levelForGrade, getCrownLabelDetails } from "@/lib/data/scale";
import { isScoreRevealed } from "@/lib/data/status";
import {
  formatDate,
  formatDateEnterprise,
  formatGrade,
} from "@/lib/data/format";
import { RScoreMeter } from "@/components/grading/r-score-meter";
import { SecurityBarcode } from "@/components/grading/security-barcode";
import { PrintCertificateButton } from "@/components/grading/print-button";
import { ImperfectionsViewer } from "@/components/grading/imperfections-viewer";
import { SlabLabelSheet } from "@/components/grading/slab-label-sheet";
import { CertificatePrintDossier } from "@/components/grading/certificate-print-dossier";
import { EvaluatorBadge } from "@/components/grading/evaluator-badge";

async function findOwnedReport(uid: number, id: string) {
  const myRequests = [
    ...requests.filter((r) => r.userId === uid),
    ...(await requestsFor(uid)),
  ];
  const requestIds = new Set(myRequests.map((s) => s.id));
  const report = gradingReports.find(
    (r) =>
      (r.id === id || r.id === `rep-${id}` || r.id.replace(/\D/g, "") === id) &&
      requestIds.has(r.requestId),
  );
  return { report: report ?? null, myRequests };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return {
    title: `Ficha Técnica #${id}`,
  };
}

export default async function ReportDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireSession();
  const { id } = await params;
  if (!reportVisibleSync(session.uid, id)) notFound();
  const { report, myRequests } = await findOwnedReport(session.uid, id);
  if (!report) notFound();

  const request = myRequests.find((s) => s.id === report.requestId);
  const revealed = request ? isScoreRevealed(request) : false;
  const card = cards.find((t) => t.id === report.cardId);
  const set = card ? sets.find((s) => s.id === card.setId) : undefined;
  const certificate = certificates.find((c) => c.reportId === report.id);
  const level = levelForGrade(report.grade);

  const crownDetails = getCrownLabelDetails(report.grade, {
    isElite: report.grade === 10,
    anomalyCode: report.anomalyCode,
    isAuthenticOnly: report.isAuthenticOnly,
    isAltered: report.isAltered,
  });

  return (
    <>
      <div className="print:hidden space-y-8 pb-12">
        <div className="flex flex-col gap-4 border-b border-border/80 pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <Link
              href="/dashboard/reports"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Volver a Mis reportes</span>
            </Link>
            <div className="flex items-center gap-3 pt-1">
              <h1 className="font-heading text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                {card?.name}
              </h1>
              {revealed && (
                <BadgeCheck
                  className="h-5 w-5 text-amber-400"
                  aria-label="Autenticidad Verificada Royal Mint Certification"
                />
              )}
            </div>
          </div>
          {certificate && (
            <PrintCertificateButton certificateNumber={certificate.number} />
          )}
        </div>

        <div className="grid gap-8 lg:grid-cols-[1fr_1.35fr]">
          <div className="space-y-6">
            <div
              className={`rounded-3xl border p-6 space-y-4 shadow-xl ${crownDetails.badgeBg} ${crownDetails.badgeBorder}`}
            >
              <div className="flex items-center justify-between border-b border-current/20 pb-3">
                <div className="flex items-center gap-2">
                  <span className="font-heading text-xs font-black uppercase tracking-widest text-amber-400">
                    {crownDetails.title}
                  </span>
                  {report.anomalyCode && (
                    <span className="rounded-md border border-orange-500/40 bg-orange-500/20 px-2 py-0.5 text-[10px] font-bold text-orange-400">
                      {report.anomalyCode}
                    </span>
                  )}
                </div>
                <span className="text-xs font-bold tabular-nums">
                  {revealed ? formatDateEnterprise(report.gradedAt) : "SELLADO"}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="font-heading text-base font-bold text-foreground">
                    {card?.name} #{card?.number}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {set?.name} · {card?.rarity}
                  </p>
                </div>

                <div className="flex items-center gap-2 rounded-2xl bg-background/80 border border-current/30 px-3.5 py-1.5">
                  <div className="text-right leading-tight">
                    <span className="block text-xs font-black text-gold">
                      {revealed ? level.letter : "??"}
                    </span>
                    <span className="block text-[8px] font-bold uppercase text-muted-foreground">
                      {revealed ? level.name : "SELLADO"}
                    </span>
                  </div>
                  <span className="font-heading text-2xl font-black tabular-nums text-foreground">
                    {revealed ? report.grade : "??"}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-5 gap-1.5 pt-1">
                {[
                  ["CEN", "Centrado", report.subgrades.centering],
                  ["ESQ", "Esquinas", report.subgrades.corners],
                  ["BOR", "Bordes", report.subgrades.edges],
                  ["SUP", "Superficie", report.subgrades.surface],
                  ["TIN", "Tinta", report.subgrades.ink],
                ].map(([shortLabel, , value]) => (
                  <div
                    key={shortLabel as string}
                    className="rounded-xl border border-white/8 bg-background/80 p-1.5 text-center"
                  >
                    <span className="block text-[8px] font-bold text-muted-foreground">
                      {shortLabel as string}
                    </span>
                    <span className="block text-xs font-black text-foreground tabular-nums">
                      {revealed ? formatGrade(value as number) : "??"}
                    </span>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl border border-white/8 bg-background/80 p-3.5 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold uppercase text-muted-foreground">
                    Índice R-Score
                  </span>
                  <span className="font-bold tabular-nums text-gold">
                    {revealed ? `${report.zScore} / 1000 pts` : "?? / 1000 pts"}
                  </span>
                </div>
                <RScoreMeter score={revealed ? report.zScore : 0} />
              </div>

              {certificate && (
                <div className="flex items-center justify-between border-t border-border/40 pt-3 text-xs text-muted-foreground">
                  <SecurityBarcode
                    serial={certificate.number}
                    showSerial={false}
                  />
                  <span className="font-bold text-foreground">
                    #{certificate.number}
                  </span>
                </div>
              )}
            </div>

            <div className="rounded-3xl border border-white/8 bg-white/2 backdrop-blur-sm p-6 space-y-4 shadow-card">
              <div className="flex items-center justify-between border-b border-border/60 pb-3">
                <div className="flex items-center gap-2">
                  <Microscope className="h-4 w-4 text-gold" />
                  <h2 className="font-heading text-sm font-bold uppercase tracking-wider text-foreground">
                    Inspección Microscópica de Defectos
                  </h2>
                </div>
              </div>
              <ImperfectionsViewer report={report} />
            </div>
          </div>

          <div className="space-y-6">
            <section className="rounded-3xl border border-white/8 bg-white/2 backdrop-blur-sm p-6 space-y-4 shadow-card">
              <div className="flex items-center gap-2 border-b border-border/60 pb-3">
                <Layers className="h-4 w-4 text-gold" />
                <h2 className="font-heading text-sm font-bold uppercase tracking-wider text-foreground">
                  Ficha Técnica Oficial
                </h2>
              </div>
              <dl className="grid gap-4 text-xs sm:grid-cols-2">
                <div className="rounded-xl border border-white/8 bg-background/80 p-3 space-y-0.5">
                  <dt className="text-[10px] text-muted-foreground uppercase">
                    Nombre de la Pieza
                  </dt>
                  <dd className="font-bold text-foreground text-sm">
                    {card?.name}
                  </dd>
                </div>
                <div className="rounded-xl border border-white/8 bg-background/80 p-3 space-y-0.5">
                  <dt className="text-[10px] text-muted-foreground uppercase">
                    Colección / Set
                  </dt>
                  <dd className="font-bold text-foreground text-sm">
                    {set?.name} ({set?.year})
                  </dd>
                </div>
                <div className="rounded-xl border border-white/8 bg-background/80 p-3 space-y-0.5">
                  <dt className="text-[10px] text-muted-foreground uppercase">
                    Grado Oficial
                  </dt>
                  <dd className="font-bold text-foreground text-sm">
                    {revealed
                      ? `${report.grade} ${level.letter} · ${level.name}`
                      : "Resultado Sellado"}
                  </dd>
                </div>
                <div className="rounded-xl border border-white/8 bg-background/80 p-3 space-y-0.5">
                  <dt className="text-[10px] text-muted-foreground uppercase">
                    Índice R-Score
                  </dt>
                  <dd className="font-bold text-gold text-sm">
                    {revealed ? `${report.zScore} / 1000 pts` : "Sellado"}
                  </dd>
                </div>
              </dl>
            </section>

            <section className="rounded-3xl border border-white/8 bg-white/2 backdrop-blur-sm p-6 space-y-4 shadow-card">
              <h2 className="font-heading text-sm font-bold uppercase tracking-wider text-foreground">
                Reporte Técnico de Graduación y Observaciones
              </h2>
              <p className="text-xs sm:text-sm leading-relaxed text-muted-foreground">
                {report.graderNotes}
              </p>
              <div className="flex items-start justify-between border-t border-border/40 pt-3 text-xs text-muted-foreground">
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-bold text-muted-foreground/70 tracking-wider block">
                    Evaluador Asignado
                  </span>
                  <EvaluatorBadge
                    rawName={report.graderName}
                    seedModifier={report.id}
                    size="sm"
                  />
                </div>
                <span className="text-[11px] tabular-nums mt-0.5">
                  Fecha: {formatDate(report.gradedAt)}
                </span>
              </div>
            </section>

            <section className="rounded-3xl border border-white/8 bg-white/2 backdrop-blur-sm p-6 space-y-4 shadow-card">
              <h2 className="font-heading text-sm font-bold uppercase tracking-wider text-foreground">
                Evaluación Detallada de Subgrados
              </h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  {
                    label: "Centrado Óptico",
                    value: report.subgrades.centering,
                    desc: "Proporciones de márgenes",
                  },
                  {
                    label: "Esquinas Perimetrales",
                    value: report.subgrades.corners,
                    desc: "Ausencia de dobleces",
                  },
                  {
                    label: "Bordes de Corte",
                    value: report.subgrades.edges,
                    desc: "Integridad de corte",
                  },
                  {
                    label: "Superficie de Acrílico",
                    value: report.subgrades.surface,
                    desc: "Pureza de barniz",
                  },
                  {
                    label: "Saturación de Tinta",
                    value: report.subgrades.ink,
                    desc: "Registro cromático",
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-2xl border border-white/8 bg-background/80 p-3.5 space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-foreground text-xs">
                        {item.label}
                      </span>
                      <span className="font-bold text-gold text-xs">
                        {revealed ? `${item.value} / 10` : "??"}
                      </span>
                    </div>
                    <p className="text-[10px] text-muted-foreground">
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>

        {certificate && revealed && card && (
          <section className="pt-6">
            <SlabLabelSheet
              card={card}
              report={report}
              certificate={certificate}
              setName={set?.name}
            />
          </section>
        )}
      </div>

      {certificate && revealed && (
        <CertificatePrintDossier
          certificate={certificate}
          report={report}
          cardName={card?.name ?? "Carta Coleccionable"}
          cardNumber={String(card?.number ?? "0")}
          cardRarity={card?.rarity ?? "Rare"}
          gameLabel="Coleccionables"
          setName={set?.name ?? "Edición Oficial"}
          frontImage={
            report.frontImage || card?.image || "/cards/fallback.webp"
          }
          backImage={report.backImage || "/cards/pokemon-card-back.webp"}
          crownLabelTitle={crownDetails.title}
          crownBadgeBg={crownDetails.badgeBg}
          crownBadgeBorder={crownDetails.badgeBorder}
          crownBadgeText={crownDetails.badgeText}
          isElite={report.grade === 10}
        />
      )}
    </>
  );
}
