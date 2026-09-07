"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ShieldCheck, Award } from "lucide-react";
import { motion } from "framer-motion";
import type { Card } from "@/lib/data/catalog";
import type { GradingReport } from "@/lib/data/types";
import { SecurityBarcode } from "@/components/grading/security-barcode";
import { getCrownLabelDetails } from "@/lib/data/scale";

interface SlabCardProps {
  card: Card;
  report: Pick<
    GradingReport,
    "grade" | "letter" | "gradeName" | "zScore" | "subgrades" | "frontImage"
  > & {
    anomalyCode?: string;
    isAuthenticOnly?: boolean;
    isAltered?: boolean;
  };
  certificateNumber?: string;
  revealed: boolean;
  href?: string;
}

export function SlabCard({
  card,
  report,
  certificateNumber,
  revealed,
  href,
}: SlabCardProps) {
  const crownDetails = getCrownLabelDetails(report.grade, {
    isElite: report.grade === 10,
    anomalyCode: report.anomalyCode,
    isAuthenticOnly: report.isAuthenticOnly,
    isAltered: report.isAltered,
  });

  const content = (
    <motion.article
      whileHover={{ y: -4, scale: 1.01 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      className="group overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm hover:border-gold/40 hover:shadow-xl hover:shadow-gold/10"
    >
      <div className="flex min-h-44 gap-4 border-b border-border/60 bg-muted/20 p-4">
        <div className="relative w-24 shrink-0 overflow-hidden rounded-xl border border-border/80 bg-background shadow-inner">
          {report.frontImage ? (
            <Image
              src={report.frontImage}
              alt={card.name}
              fill
              sizes="96px"
              className="object-cover"
            />
          ) : null}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-gold">
              <Award className="h-3 w-3" />
              <span>Certificado</span>
            </span>
            {href ? (
              <ArrowUpRight
                className="h-4 w-4 shrink-0 text-muted-foreground transition-colors group-hover:text-gold"
                aria-hidden
              />
            ) : null}
          </div>
          <h3 className="mt-1 line-clamp-2 font-heading text-sm sm:text-base font-bold text-foreground">
            {card.name}
          </h3>
          <p className="text-xs text-muted-foreground ">
            #{card.number} · {card.rarity}
          </p>

          <div
            className={`mt-3 inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 shadow-sm ${
              revealed
                ? `${crownDetails.badgeBg} ${crownDetails.badgeBorder} ${crownDetails.badgeText}`
                : "border-border bg-background text-muted-foreground"
            }`}
          >
            <span className="font-heading text-xl font-black leading-none tabular-nums">
              {revealed
                ? report.isAuthenticOnly
                  ? "AUTH"
                  : report.isAltered
                    ? "ALT"
                    : report.grade
                : "??"}
            </span>
            <span className="border-l border-current/30 pl-2 leading-tight">
              <span className="block font-heading text-xs font-bold">
                {revealed ? report.letter : "??"}
              </span>
              <span className="block max-w-28 truncate text-[9px] font-semibold uppercase ">
                {revealed ? report.gradeName : "Score Sellado"}
              </span>
            </span>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald" aria-hidden /> 5
            Subgrados
          </span>
          <span className="text-xs font-bold text-foreground">
            {revealed ? `R-Score ${report.zScore}` : "R-Score: ??"}
          </span>
        </div>

        {revealed ? (
          <div className="grid grid-cols-5 gap-1 text-center text-[10px]">
            <div className="rounded-lg bg-background py-1 border border-border/40">
              <span className="block text-[9px] text-muted-foreground">
                CEN
              </span>
              <span className="font-bold text-foreground">
                {report.subgrades.centering}
              </span>
            </div>
            <div className="rounded-lg bg-background py-1 border border-border/40">
              <span className="block text-[9px] text-muted-foreground">
                COR
              </span>
              <span className="font-bold text-foreground">
                {report.subgrades.corners}
              </span>
            </div>
            <div className="rounded-lg bg-background py-1 border border-border/40">
              <span className="block text-[9px] text-muted-foreground">
                EDG
              </span>
              <span className="font-bold text-foreground">
                {report.subgrades.edges}
              </span>
            </div>
            <div className="rounded-lg bg-background py-1 border border-border/40">
              <span className="block text-[9px] text-muted-foreground">
                SUR
              </span>
              <span className="font-bold text-foreground">
                {report.subgrades.surface}
              </span>
            </div>
            <div className="rounded-lg bg-background py-1 border border-border/40">
              <span className="block text-[9px] text-muted-foreground">
                INK
              </span>
              <span className="font-bold text-foreground">
                {report.subgrades.ink}
              </span>
            </div>
          </div>
        ) : (
          <div className="rounded-lg bg-background border border-border/40 py-1 text-center text-xs text-muted-foreground">
            Resultados técnicos protegidos
          </div>
        )}

        {certificateNumber ? (
          <div className="pt-1 flex items-center justify-between border-t border-border/40 text-[10px] text-muted-foreground ">
            <span>#{certificateNumber}</span>
            <SecurityBarcode serial={certificateNumber} className="h-3" />
          </div>
        ) : null}
      </div>
    </motion.article>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="block outline-hidden focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-2xl"
      >
        {content}
      </Link>
    );
  }

  return content;
}
