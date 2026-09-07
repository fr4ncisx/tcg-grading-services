"use client";

import { Printer, Sparkles } from "lucide-react";
import type { Card } from "@/lib/data/catalog";
import type { Certificate, GradingReport } from "@/lib/data/types";
import { getCrownLabelDetails, levelForGrade } from "@/lib/data/scale";
import { SecurityQr } from "@/components/grading/security-qr";

interface SlabLabelSheetProps {
  card: Card;
  report: GradingReport;
  certificate: Certificate;
  setName?: string;
}

export function SlabLabelSheet({
  card,
  report,
  certificate,
  setName,
}: SlabLabelSheetProps) {
  const level = levelForGrade(report.grade);
  const crownDetails = getCrownLabelDetails(report.grade, {
    isElite: report.grade === 10,
    anomalyCode: report.anomalyCode,
    isAuthenticOnly: report.isAuthenticOnly,
    isAltered: report.isAltered,
  });

  return (
    <div className="rounded-3xl border border-border/80 bg-background/80 p-6 space-y-6 shadow-xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/60 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-gold" />
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-foreground">
              Plantilla de Impresión de Etiqueta de Graded Case (Slab Insert 300
              DPI)
            </h3>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Formato físico estandarizado para Graded Case oficial.
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="no-print inline-flex h-9 items-center gap-2 rounded-xl bg-gold px-4 text-xs font-bold text-gold-foreground hover:scale-[1.02] transition-all cursor-pointer hover:bg-gold/90 shadow-sm"
        >
          <Printer className="h-4 w-4" />
          <span>Imprimir Etiqueta Oficial</span>
        </button>
      </div>

      <div className="space-y-3">
        <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
          Vista Previa de Corte de Inserto
        </span>

        <div className="mx-auto max-w-lg rounded-xl border-2 border-dashed border-gold/40 p-4 bg-card/50">
          <div
            className={`overflow-hidden rounded-lg border p-3 flex items-center justify-between shadow-md ${crownDetails.badgeBg} ${crownDetails.badgeBorder}`}
          >
            <div className="space-y-1 min-w-0 flex-1 pr-3">
              <div className="flex items-center gap-1.5 text-[9px] font-bold text-gold">
                <span>ROYAL MINT CERTIFICATION</span>
                <span>·</span>
                <span>#{certificate.number}</span>
              </div>
              <p className="font-heading text-xs font-black text-foreground uppercase truncate">
                {card.name}
              </p>
              <p className="text-[9px] text-muted-foreground truncate">
                {setName} · #{card.number} · {card.rarity}
              </p>

              <div className="flex items-center gap-2 text-[8px] text-muted-foreground pt-0.5">
                <span>C:{report.subgrades.centering}</span>
                <span>E:{report.subgrades.corners}</span>
                <span>B:{report.subgrades.edges}</span>
                <span>S:{report.subgrades.surface}</span>
                <span>T:{report.subgrades.ink}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 border-l border-current/20 pl-3">
              <div className="text-right leading-tight">
                <span className="block font-heading text-2xl font-black text-foreground tabular-nums">
                  {report.isAuthenticOnly
                    ? "AUTH"
                    : report.isAltered
                      ? "ALT"
                      : report.grade}
                </span>
                <span className="block text-[8px] font-bold uppercase text-gold">
                  {level.letter}
                </span>
              </div>
              <SecurityQr value={certificate.number} size={32} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
