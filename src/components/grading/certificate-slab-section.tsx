"use client";

import {
  AcrylicShowcase,
  AcrylicTheme,
} from "@/components/grading/acrylic-showcase";
import { levelForGrade, type CrownDetails } from "@/lib/data/scale";
import type { GradingReport, Certificate } from "@/lib/data/types";
import type { Card, CardSet } from "@/lib/data/catalog";

interface CertificateSlabSectionProps {
  card?: Card;
  set?: CardSet;
  report: GradingReport;
  certificate: Certificate;
  crownDetails: CrownDetails;
  revealed: boolean;
  fallbackImage: string;
}

export function CertificateSlabSection({
  card,
  set,
  report,
  certificate,
  crownDetails,
  revealed,
  fallbackImage,
}: CertificateSlabSectionProps) {
  const frontImageUrl = report.frontImage || card?.image || fallbackImage;
  const level = levelForGrade(report.grade);

  return (
    <div className="w-full lg:w-[380px] shrink-0 flex flex-col items-center justify-center p-4">
      <AcrylicShowcase
        theme={crownDetails.labelType as AcrylicTheme}
        cardName={card?.name ?? "Carta Coleccionable"}
        cardDetails={set?.name ?? "Edición Oficial"}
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
        serialNumber={certificate.number}
        imageSrc={frontImageUrl}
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
  );
}
