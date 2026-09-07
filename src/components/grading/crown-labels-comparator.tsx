"use client";

import { useState } from "react";
import type { CrownSpec } from "./crown-spec-types";
import { CrownLabelTabs } from "./crown-label-tabs";
import {
  AcrylicShowcase,
  AcrylicTheme,
} from "@/components/grading/acrylic-showcase";
import { CrownSpecsDetail } from "./crown-specs-detail";
import { getDisabledSubgrades } from "@/lib/data/scale";

const crownSpecs: CrownSpec[] = [
  {
    id: "gold",
    name: "Crown Gold Elite",
    gradeBadge: "10 R★",
    gradeValue: "10 R★",
    subtitle: "Royal Pristine (Perfect 10)",
    serial: "84910291",
    sheenColor: "gold",
    borderColor: "border-gold/60",
    accentBg: "bg-gold/15 text-gold border-gold/40",
    headerBg:
      "bg-gradient-to-r from-amber-500/25 via-gold/35 to-amber-600/25 border-gold/50",
    headerTextColor: "text-gold",
    description:
      "La máxima distinción numismática. Reservada exclusivamente para ejemplares con perfección microscópica en los 5 subgrados.",
    features: [
      "Placa numismática con micro-grabado dorado láser",
      "R-Score matemático superior a 990 pts",
      "Sellado hermético con filtro UV 99%",
      "Inclusión automática en el Cuadro de Honor de Población",
    ],
    imageSrc: "/cards/charizard-ex-front.webp",
    cardName: "Charizard ex",
    yearSet: "2023 Pokémon 151 #199",
    rarityDetails: "Special Illustration Rare",
  },
  {
    id: "obsidian",
    name: "Crown Obsidian",
    gradeBadge: "9.5 GM",
    gradeValue: "9.5",
    subtitle: "Gem Mint",
    serial: "84910292",
    sheenColor: "obsidian",
    borderColor: "border-border",
    accentBg: "bg-muted text-foreground border-border",
    headerBg:
      "bg-gradient-to-r from-zinc-800 via-zinc-900 to-zinc-800 border-zinc-700",
    headerTextColor: "text-foreground",
    description:
      "Estándar de graduación universal con calificación numérica decimal de 1.0 a 9.5 y desglose analítico de los 5 subgrados.",
    features: [
      "Placa de alto contraste con tipografía sobria",
      "Desglose técnico de Centrado, Esquinas, Bordes, Superficie y Tinta",
      "Código QR criptográfico con acceso a fotografías macro",
      "Cápsula acrílica de grado óptico resistente a impactos",
    ],
    imageSrc: "/cards/umbreon-vmax-front.webp",
    cardName: "Umbreon VMAX",
    yearSet: "2021 Evolving Skies #215",
    rarityDetails: "Special Illustration Rare",
  },
  {
    id: "amethyst",
    name: "Crown Amethyst",
    gradeBadge: "9 M",
    gradeValue: "9",
    subtitle: "Mint",
    serial: "84910293",
    sheenColor: "obsidian",
    borderColor: "border-fuchsia-700/50",
    accentBg: "bg-fuchsia-950/40 text-fuchsia-400 border-fuchsia-800/40",
    headerBg:
      "bg-gradient-to-r from-fuchsia-950/80 via-fuchsia-900/60 to-fuchsia-950/80 border-fuchsia-700/40",
    headerTextColor: "text-fuchsia-300",
    description:
      "Otorgado a ejemplares Mint (9.0) con excepcional calidad de impresión y conservación que destacan sobre la media, marcando la frontera al estado Gem.",
    features: [
      "Placa violeta amatista con tipografía de alto contraste",
      "Validación de simetría estructural",
      "Inspección de integridad de tinta y barniz",
      "Ideal para cartas de alta gama de colección",
    ],
    imageSrc: "/cards/rayquaza-vmax-front.webp",
    cardName: "Rayquaza VMAX",
    yearSet: "2021 Evolving Skies #218",
    rarityDetails: "Special Illustration Rare",
  },
  {
    id: "silver",
    name: "Crown Silver",
    gradeBadge: "8.5 NM+",
    gradeValue: "8.5",
    subtitle: "Near Mint-Mint+",
    serial: "84910294",
    sheenColor: "obsidian",
    borderColor: "border-slate-400/50",
    accentBg: "bg-slate-900/40 text-slate-300 border-slate-700/40",
    headerBg:
      "bg-gradient-to-r from-slate-900/80 via-slate-800/60 to-slate-900/80 border-slate-500/40",
    headerTextColor: "text-slate-300",
    description:
      "Etiqueta plateada para ejemplares Near Mint-Mint (grados 8.0 y 8.5), que presentan ligerísimas imperfecciones visibles bajo magnificación pero mantienen gran appeal visual.",
    features: [
      "Placa plateada premium para notas competitivas",
      "Subgrados analizados sin impacto crítico en el atractivo visual",
      "Equilibrio perfecto entre valor y estado",
      "Validación de superficie exhaustiva",
    ],
    imageSrc: "/cards/mewtwo-ex-front.webp",
    cardName: "Mewtwo ex",
    yearSet: "2023 Pokémon 151 #150",
    rarityDetails: "Double Rare",
  },
  {
    id: "classic",
    name: "Crown Classic",
    gradeBadge: "7 NM",
    gradeValue: "7",
    subtitle: "Near Mint",
    serial: "84910295",
    sheenColor: "obsidian",
    borderColor: "border-border",
    accentBg: "bg-background text-foreground border-border",
    headerBg: "bg-card border-border",
    headerTextColor: "text-foreground",
    description:
      "El formato clásico y minimalista, White Label, aplicado a cartas con grado menor a 8.0. Conservación documentada con el mismo rigor numismático oficial.",
    features: [
      "Placa numismática blanca tradicional",
      "Documentación honesta del estado real de la pieza",
      "Lectura clara e inequívoca de subgrados",
      "Graded Case protector con filtro UV 99.8%",
    ],
    imageSrc: "/cards/pikachu-front.webp",
    cardName: "Pikachu",
    yearSet: "2023 Pokémon 151 #025",
    rarityDetails: "Common",
  },
  {
    id: "amber-ERR-01",
    name: "Crown Amber",
    gradeBadge: "ERR",
    gradeValue: "9 ERR",
    subtitle: "Perimetral Shift",
    serial: "84910296",
    sheenColor: "amber",
    borderColor: "border-orange-500/60",
    accentBg: "bg-orange-500/15 text-orange-400 border-orange-500/40",
    headerBg:
      "bg-gradient-to-r from-orange-950/80 via-orange-900/60 to-orange-950/80 border-orange-500/40",
    headerTextColor: "text-orange-300",
    description:
      "Desfase severo de corte perimetral con exhibición de borde o punto de registro en Graded Case Crown Amber.",
    features: [
      "Placa naranja ámbar con catalogación de anomalía de manufactura",
      "Nota numérica de conservación física independiente del error",
      "Validación de autenticidad de tinta y corte bajo espectrometría",
      "Registro único en el censo de anomalías de fábrica",
    ],
    imageSrc: "/cards/rayquaza-vmax-front.webp",
    cardName: "Rayquaza VMAX",
    yearSet: "2021 Evolving Skies #218",
    rarityDetails: "Special Illustration Rare",
  },
  {
    id: "sapphire",
    name: "Crown Sapphire Pure",
    gradeBadge: "AUTH",
    gradeValue: "AUTH",
    subtitle: "Authentic Verification Only",
    serial: "84910297",
    sheenColor: "sapphire",
    borderColor: "border-blue-500/60",
    accentBg: "bg-blue-500/15 text-blue-400 border-blue-500/40",
    headerBg:
      "bg-gradient-to-r from-blue-950/80 via-blue-900/60 to-blue-950/80 border-blue-500/40",
    headerTextColor: "text-blue-300",
    description:
      "Encapsulado y verificación de originalidad sin asignación de nota numérica. Ideal para piezas históricas o autógrafos.",
    features: [
      "Certificación categórica de autenticidad de la pieza",
      "Protección física de la pieza sin calificación de estado",
      "Etiqueta azul zafiro numismática oficial",
      "Certificado inmutable en base pública",
    ],
    imageSrc: "/images/pikachu-van-gogh-official.webp",
    cardName: "Pikachu with Grey Felt Hat",
    yearSet: "2023 Promo #085",
    rarityDetails: "Special Promo",
  },
  {
    id: "crimson",
    name: "Crown Crimson Altered",
    gradeBadge: "ALT",
    gradeValue: "ALT",
    subtitle: "Authentic Altered",
    serial: "84910298",
    sheenColor: "crimson",
    borderColor: "border-destructive/60",
    accentBg: "bg-destructive/15 text-destructive border-destructive/40",
    headerBg:
      "bg-gradient-to-r from-red-950/80 via-red-900/60 to-red-950/80 border-red-500/40",
    headerTextColor: "text-red-300",
    description:
      "Identificación de piezas genuinas que sufrieron modificaciones no autorizadas posteriores (re-tintado, recortes, prensado térmico).",
    features: [
      "Documentación técnica de la alteración detectada",
      "Protección contra fraude en el mercado secundario",
      "Mapeo de zonas intervenidas artificialmente",
      "Cápsula de advertencia técnica",
    ],
    imageSrc: "/cards/mewtwo-ex-front.webp",
    cardName: "Mewtwo ex",
    yearSet: "2023 Pokémon 151 #150",
    rarityDetails: "Double Rare",
  },
];

export function CrownLabelsComparator() {
  const [selectedCrown, setSelectedCrown] = useState<CrownSpec>(crownSpecs[0]);

  const getGradeLetter = (badge: string) => {
    if (badge.includes("R★")) return "R★";
    if (badge.includes("GM")) return "GM";
    if (badge.includes("M")) return "M";
    if (badge.includes("NM+")) return "NM+";
    if (badge.includes("NM")) return "NM";
    if (badge.includes("ERR")) return "ERR";
    return badge.replace(/[\[\]]/g, "");
  };

  let parsedGradeValue = selectedCrown.gradeValue.replace(/[^0-9.]/g, "");
  if (parsedGradeValue && Number(parsedGradeValue) % 1 === 0) {
    parsedGradeValue = String(Number(parsedGradeValue));
  } else if (!parsedGradeValue) {
    parsedGradeValue = selectedCrown.gradeValue;
  }

  return (
    <div className="space-y-10">
      <CrownLabelTabs
        specs={crownSpecs}
        selectedId={selectedCrown.id}
        onSelect={setSelectedCrown}
      />
      <div className="grid gap-10 lg:grid-cols-[1.05fr_1.15fr] items-center">
        <AcrylicShowcase
          theme={
            selectedCrown.id.startsWith("amber") ||
            selectedCrown.id.startsWith("emerald")
              ? "amber"
              : (selectedCrown.id as AcrylicTheme)
          }
          cardName={selectedCrown.cardName}
          cardDetails={selectedCrown.yearSet}
          rarityDetails={selectedCrown.rarityDetails}
          gradeValue={parsedGradeValue}
          gradeLetter={getGradeLetter(selectedCrown.gradeBadge)}
          gradeName={selectedCrown.subtitle.split(" (")[0]}
          serialNumber={selectedCrown.serial}
          imageSrc={selectedCrown.imageSrc}
          subgrades={
            selectedCrown.id.startsWith("amber") ||
            selectedCrown.id.startsWith("emerald")
              ? (() => {
                  const anomalyCode = selectedCrown.id
                    .replace("amber-", "")
                    .replace("emerald-", "");
                  const disabled = getDisabledSubgrades(anomalyCode);
                  return {
                    centering: disabled.includes("centering") ? "N/A" : 9.5,
                    corners: disabled.includes("corners") ? "N/A" : 9.0,
                    edges: disabled.includes("edges") ? "N/A" : 9.5,
                    surface: disabled.includes("surface") ? "N/A" : 9.0,
                    ink: disabled.includes("ink") ? "N/A" : 9.5,
                  };
                })()
              : ["gold", "obsidian", "amethyst", "silver", "classic"].includes(
                    selectedCrown.id,
                  )
                ? {
                    centering:
                      selectedCrown.id === "gold"
                        ? 10
                        : selectedCrown.id === "obsidian"
                          ? 9.5
                          : selectedCrown.id === "amethyst"
                            ? 9
                            : selectedCrown.id === "silver"
                              ? 8.5
                              : 8,
                    corners:
                      selectedCrown.id === "gold"
                        ? 10
                        : selectedCrown.id === "obsidian"
                          ? 9
                          : selectedCrown.id === "amethyst"
                            ? 9
                            : selectedCrown.id === "silver"
                              ? 8.5
                              : 8,
                    edges:
                      selectedCrown.id === "gold"
                        ? 10
                        : selectedCrown.id === "obsidian"
                          ? 9.5
                          : selectedCrown.id === "amethyst"
                            ? 9
                            : selectedCrown.id === "silver"
                              ? 8.5
                              : 8,
                    surface:
                      selectedCrown.id === "gold"
                        ? 10
                        : selectedCrown.id === "obsidian"
                          ? 9
                          : selectedCrown.id === "amethyst"
                            ? 9
                            : selectedCrown.id === "silver"
                              ? 8.5
                              : 8,
                    ink:
                      selectedCrown.id === "gold"
                        ? 10
                        : selectedCrown.id === "obsidian"
                          ? 9.5
                          : selectedCrown.id === "amethyst"
                            ? 9.5
                            : selectedCrown.id === "silver"
                              ? 8.5
                              : 8,
                  }
                : undefined
          }
        />
        <CrownSpecsDetail spec={selectedCrown} />
      </div>
    </div>
  );
}
