"use client";

import { useState } from "react";
import Link from "next/link";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Drawer, DrawerContent, DrawerTitle } from "@/components/ui/drawer";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Award,
  ExternalLink,
  Microscope,
  ShieldCheck,
  Info,
  Sparkles,
} from "lucide-react";
import type { Card } from "@/lib/data/catalog";
import type { Certificate, GradingReport } from "@/lib/data/types";
import { getCrownLabelDetails, levelForGrade } from "@/lib/data/scale";
import { formatDate } from "@/lib/data/format";
import { RScoreMeter } from "@/components/grading/r-score-meter";
import { EvaluatorBadge } from "@/components/grading/evaluator-badge";
import { ImperfectionsViewer } from "@/components/grading/imperfections-viewer";
import { PrintCertificateButton } from "@/components/grading/print-button";
import { SlabCard } from "@/components/grading/slab-card";
import {
  AcrylicShowcase,
  AcrylicTheme,
} from "@/components/grading/acrylic-showcase";
import { useMediaQuery } from "@/hooks/use-media-query";

export interface VaultPieceItem {
  report: GradingReport;
  card: Card;
  setName?: string;
  certificate?: Certificate;
  revealed: boolean;
}

interface VaultInspectionGalleryProps {
  items: VaultPieceItem[];
}

export function VaultInspectionGallery({ items }: VaultInspectionGalleryProps) {
  const [selectedPiece, setSelectedPiece] = useState<VaultPieceItem | null>(
    null,
  );
  const [leftTab, setLeftTab] = useState<"dings" | "3d">("dings");
  const isDesktop = useMediaQuery("(min-width: 768px)");

  if (items.length === 0) return null;

  const content = selectedPiece
    ? (() => {
        const { report, card, setName, certificate, revealed } = selectedPiece;
        const level = levelForGrade(report.grade);
        const crownDetails = getCrownLabelDetails(report.grade, {
          isElite: report.grade === 10,
          anomalyCode: report.anomalyCode,
          isAuthenticOnly: report.isAuthenticOnly,
          isAltered: report.isAltered,
        });

        return (
          <div className="space-y-6">
            <div className="border-b border-border/60 pb-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/30 bg-gold/10 px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-gold">
                  <Award className="h-3.5 w-3.5" />
                  <span>Inspección Técnica Oficial</span>
                </span>
                {certificate && (
                  <span className="text-xs font-bold text-muted-foreground">
                    Certificado #{certificate.number}
                  </span>
                )}
              </div>
              <h2 className="font-heading text-2xl font-bold tracking-tight text-foreground pt-3">
                {card.name} #{card.number}
              </h2>
              <p className="text-xs text-muted-foreground">
                {setName} · {card.rarity}
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-3 rounded-2xl border border-border/60 bg-muted/40 p-4">
                <div className="flex items-center justify-between border-b border-border/40 pb-2">
                  <div className="flex items-center gap-2">
                    {leftTab === "dings" ? (
                      <Microscope className="h-4 w-4 text-gold" />
                    ) : (
                      <Sparkles className="h-4 w-4 text-gold" />
                    )}
                    <h3 className="font-heading text-xs font-bold uppercase tracking-wider text-foreground">
                      {leftTab === "dings"
                        ? "Inspección Óptica Macro"
                        : "Visor 3D Fotorrealista PBR"}
                    </h3>
                  </div>

                  <div className="flex items-center gap-1 rounded-xl bg-card/60 p-0.5 border border-border/40">
                    <button
                      type="button"
                      onClick={() => setLeftTab("dings")}
                      className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition-all cursor-pointer ${
                        leftTab === "dings"
                          ? "bg-gold text-gold-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <Microscope className="h-3 w-3" />
                      <span>Defectos</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setLeftTab("3d")}
                      className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition-all cursor-pointer ${
                        leftTab === "3d"
                          ? "bg-gold text-gold-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <Sparkles className="h-3 w-3" />
                      <span>3D 360°</span>
                    </button>
                  </div>
                </div>

                {leftTab === "dings" ? (
                  <ImperfectionsViewer report={report} />
                ) : (
                  <div className="flex justify-center p-4 py-8 relative">
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-75 h-75 rounded-full bg-gold/10 blur-3xl opacity-50" />
                    </div>
                    <AcrylicShowcase
                      theme={crownDetails.labelType as AcrylicTheme}
                      cardName={card.name}
                      cardDetails={setName ?? "Edición Oficial"}
                      gradeValue={
                        revealed
                          ? report.isAuthenticOnly
                            ? "AUTH"
                            : report.isAltered
                              ? "ALT"
                              : report.grade
                          : "??"
                      }
                      gradeLetter={revealed ? level.letter : "??"}
                      gradeName={revealed ? level.name : "Score Sellado"}
                      serialNumber={certificate?.number ?? "84910001"}
                      imageSrc={
                        report.frontImage ||
                        card.image ||
                        "/images/card_back_generic.png"
                      }
                      subgrades={
                        revealed
                          ? {
                              centering: report.subgrades.centering,
                              corners: report.subgrades.corners,
                              edges: report.subgrades.edges,
                              surface: report.subgrades.surface,
                              ink: report.subgrades.ink,
                            }
                          : undefined
                      }
                    />
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <div
                  className={`rounded-2xl border p-5 space-y-3 shadow-lg ${crownDetails.badgeBg} ${crownDetails.badgeBorder}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-gold">
                      {crownDetails.title}
                    </span>
                    {report.anomalyCode && (
                      <span className="rounded-md border border-orange-500/40 bg-orange-500/20 px-2 py-0.5 text-xs font-bold text-orange-400">
                        {report.anomalyCode}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="font-heading text-5xl font-black tabular-nums text-foreground">
                      {revealed
                        ? report.isAuthenticOnly
                          ? "AUTH"
                          : report.isAltered
                            ? "ALT"
                            : report.grade
                        : "??"}
                    </span>
                    <div className="space-y-0.5">
                      <span className="block font-heading text-lg font-bold text-gold">
                        {revealed ? level.letter : "??"}
                      </span>
                      <span className="block text-[11px] uppercase text-muted-foreground">
                        {revealed ? level.name : "Score Sellado"}
                      </span>
                    </div>
                  </div>

                  {revealed && (
                    <div className="pt-1">
                      <RScoreMeter score={report.zScore} />
                      <div className="mt-1 flex justify-end items-center gap-1.5 text-xs font-bold text-gold">
                        <span>R-Score {report.zScore} / 1000 pts</span>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Info className="h-3.5 w-3.5 cursor-help text-muted-foreground hover:text-gold transition-colors" />
                          </TooltipTrigger>
                          <TooltipContent className="max-w-70 bg-card border-border text-foreground shadow-2xl">
                            <p>
                              El <strong>R-Score</strong> es el puntaje
                              matemático puro (hasta 1000 pts) que el
                              laboratorio asigna basado en el estado
                              cuantitativo de la pieza. Define la escala
                              centesimal.
                            </p>
                          </TooltipContent>
                        </Tooltip>
                      </div>
                    </div>
                  )}
                </div>

                <div className="rounded-2xl border border-border/60 bg-muted/60 p-4 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-muted-foreground flex items-center gap-1.5">
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald" />
                      <span>5 Subgrados Analíticos</span>
                    </span>
                    <span className="font-bold text-foreground">Escala 10</span>
                  </div>

                  {revealed ? (
                    <div className="grid grid-cols-5 gap-1 text-center text-xs pt-1">
                      {[
                        ["CEN", report.subgrades.centering],
                        ["COR", report.subgrades.corners],
                        ["EDG", report.subgrades.edges],
                        ["SUR", report.subgrades.surface],
                        ["INK", report.subgrades.ink],
                      ].map(([k, val]) => (
                        <div
                          key={k}
                          className="rounded-lg bg-background p-2 border border-border/40"
                        >
                          <span className="block text-[9px] text-muted-foreground">
                            {k}
                          </span>
                          <span className="font-bold text-foreground text-xs">
                            {val}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-center text-xs text-muted-foreground py-2">
                      Confidencial hasta entrega postal.
                    </p>
                  )}
                </div>

                <div className="rounded-2xl border border-border/60 bg-muted/40 p-4 space-y-1.5 text-xs">
                  <h4 className="font-bold uppercase text-muted-foreground">
                    Observaciones del Evaluador
                  </h4>
                  <p className="text-muted-foreground leading-relaxed">
                    {report.graderNotes}
                  </p>
                  <div className="pt-2 border-t border-border/40 flex items-center justify-between">
                    <EvaluatorBadge
                      rawName={report.graderName}
                      seedModifier={report.id}
                      size="sm"
                    />
                    <span className="text-[10px] text-muted-foreground tabular-nums">
                      {formatDate(report.gradedAt)}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-4">
                  <Link
                    href={`/dashboard/reports/${report.id}`}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border bg-card px-4 text-xs font-bold text-foreground hover:bg-muted transition-colors"
                  >
                    <span>Ficha Técnica Completa</span>
                    <ExternalLink className="h-3 w-3" />
                  </Link>

                  {certificate && (
                    <PrintCertificateButton
                      certificateNumber={certificate.number}
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })()
    : null;

  return (
    <>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <div
            key={item.report.id}
            onClick={() => setSelectedPiece(item)}
            className="cursor-pointer transition-transform hover:scale-[1.01]"
          >
            <SlabCard
              card={item.card}
              report={item.report}
              certificateNumber={item.certificate?.number}
              revealed={item.revealed}
            />
          </div>
        ))}
      </div>

      {isDesktop ? (
        <Dialog
          open={Boolean(selectedPiece)}
          onOpenChange={(open) => !open && setSelectedPiece(null)}
        >
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl border-border bg-card p-6 sm:p-8 text-foreground shadow-2xl backdrop-blur-xl">
            <DialogTitle className="sr-only">Inspección Técnica</DialogTitle>
            {content}
          </DialogContent>
        </Dialog>
      ) : (
        <Drawer
          open={Boolean(selectedPiece)}
          onOpenChange={(open) => !open && setSelectedPiece(null)}
        >
          <DrawerContent className="bg-card border-border text-foreground px-4 pb-8 max-h-[90vh] overflow-y-auto rounded-t-[2rem]">
            <DrawerTitle className="sr-only">Inspección Técnica</DrawerTitle>
            {content}
          </DrawerContent>
        </Drawer>
      )}
    </>
  );
}
