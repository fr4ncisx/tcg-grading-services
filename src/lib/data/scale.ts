export type CrownLabelType =
  | "gold"
  | "obsidian"
  | "amber"
  | "emerald"
  | "sapphire"
  | "crimson"
  | "amethyst"
  | "silver"
  | "classic";

export interface GradeLevel {
  grade: number;
  letter: string;
  name: string;
  zMin: number;
  zMax: number;
  isElite?: boolean;
  crownLabel: CrownLabelType;
}

export interface MintAnomaly {
  code: string;
  name: string;
  description: string;
  category: "cut" | "print" | "foil" | "crimp" | "surface" | "other";
}

export const ROYAL_ANOMALIES: MintAnomaly[] = [
  {
    code: "ERR-01",
    name: "Perimetral Shift",
    description:
      "Desfase severo de corte perimetral con exhibición de borde o punto de registro.",
    category: "cut",
  },
  {
    code: "ERR-02",
    name: "Mechanical Crimp",
    description:
      "Marcado mecánico de termosellado por maquinaria de empaque de fábrica.",
    category: "crimp",
  },
  {
    code: "ERR-03",
    name: "Holographic Dislocation",
    description:
      "Desplazamiento de la capa óptica holográfica respecto a la matriz de tinta.",
    category: "foil",
  },
  {
    code: "ERR-04",
    name: "Pigment Deficit",
    description:
      "Omisión o déficit crítico de pigmento de imprenta de fábrica.",
    category: "print",
  },
  {
    code: "ERR-05",
    name: "Axial Inversion",
    description: "Inversión axial de 180° o desalineación angular del reverso.",
    category: "print",
  },
  {
    code: "ERR-06",
    name: "Spectral Duplication",
    description:
      "Doble estampado o duplicación espectral de matriz tipográfica.",
    category: "print",
  },
  {
    code: "ERR-07",
    name: "Matrix Obstruction",
    description:
      "Obstrucción o residuo de prensa de fábrica sellado bajo barniz.",
    category: "surface",
  },
  {
    code: "ERR-08",
    name: "Custom Minting Anomaly",
    description:
      "Anomalía singular de manufactura documentada en la evaluación técnica.",
    category: "other",
  },
];

export function getDisabledSubgrades(
  anomalyCode: string,
): (keyof import("./types").Subgrades)[] {
  switch (anomalyCode) {
    case "ERR-01":
      return ["centering"];
    case "ERR-02":
      return ["surface", "edges"];
    case "ERR-04":
      return ["ink"];
    case "ERR-05":
      return ["centering", "ink"];
    case "ERR-06":
      return ["ink"];
    case "ERR-07":
      return ["surface"];
    default:
      return [];
  }
}

export const ROYAL_SCALE: GradeLevel[] = [
  {
    grade: 10,
    letter: "R★",
    name: "Royal Pristine",
    zMin: 990,
    zMax: 1000,
    isElite: true,
    crownLabel: "gold",
  },
  {
    grade: 9.5,
    letter: "GM",
    name: "Gem Mint",
    zMin: 940,
    zMax: 989,
    crownLabel: "obsidian",
  },
  {
    grade: 9.0,
    letter: "M",
    name: "Mint",
    zMin: 890,
    zMax: 939,
    crownLabel: "amethyst",
  },
  {
    grade: 8.5,
    letter: "NM+",
    name: "Near Mint-Mint+",
    zMin: 840,
    zMax: 889,
    crownLabel: "silver",
  },
  {
    grade: 8.0,
    letter: "NM",
    name: "Near Mint-Mint",
    zMin: 790,
    zMax: 839,
    crownLabel: "silver",
  },
  {
    grade: 7.0,
    letter: "NM",
    name: "Near Mint",
    zMin: 700,
    zMax: 789,
    crownLabel: "classic",
  },
  {
    grade: 6.0,
    letter: "EX+",
    name: "Excellent-Mint",
    zMin: 600,
    zMax: 699,
    crownLabel: "classic",
  },
  {
    grade: 5.0,
    letter: "EX",
    name: "Excellent",
    zMin: 500,
    zMax: 599,
    crownLabel: "classic",
  },
  {
    grade: 4.0,
    letter: "VG+",
    name: "Very Good-Excellent",
    zMin: 400,
    zMax: 499,
    crownLabel: "classic",
  },
  {
    grade: 3.0,
    letter: "VG",
    name: "Very Good",
    zMin: 300,
    zMax: 399,
    crownLabel: "classic",
  },
  {
    grade: 2.0,
    letter: "G",
    name: "Good",
    zMin: 200,
    zMax: 299,
    crownLabel: "classic",
  },
  {
    grade: 1.0,
    letter: "P",
    name: "Poor",
    zMin: 1,
    zMax: 199,
    crownLabel: "classic",
  },
  {
    grade: -1.0,
    letter: "AUTH",
    name: "Authentic Pure",
    zMin: 0,
    zMax: 0,
    crownLabel: "sapphire",
  },
  {
    grade: 0.0,
    letter: "ALT",
    name: "Authentic Altered",
    zMin: 0,
    zMax: 0,
    crownLabel: "crimson",
  },
  {
    grade: -2.0,
    letter: "ERR",
    name: "Royal Minting Anomaly",
    zMin: 1,
    zMax: 1000,
    crownLabel: "amber",
  },
];

export const ZIRCON_SCALE = ROYAL_SCALE;

export function levelForGrade(grade: number): GradeLevel {
  const exact = ROYAL_SCALE.find((n) => n.grade === grade);
  if (exact) return exact;

  const floor = ROYAL_SCALE.filter((n) => n.grade < grade).sort(
    (a, b) => b.grade - a.grade,
  )[0];
  return floor ?? ROYAL_SCALE[ROYAL_SCALE.length - 1];
}

export function gradeLabel(
  grade: number,
  zScore: number,
  anomalyCode?: string,
): string {
  const level = levelForGrade(grade);
  const suffix = anomalyCode ? ` [${anomalyCode}]` : "";
  if (grade === 0) {
    return `${level.letter} / ${level.name.toUpperCase()} / R-Score ${zScore}${suffix}`;
  }
  return `${grade} / ${level.letter} / ${level.name.toUpperCase()} / R-Score ${zScore}${suffix}`;
}

export interface CrownDetails {
  labelType: CrownLabelType;
  title: string;
  badgeBg: string;
  badgeBorder: string;
  badgeText: string;
}

export function getCrownLabelDetails(
  grade: number,
  options?: {
    isElite?: boolean;
    anomalyCode?: string;
    isAuthenticOnly?: boolean;
    isAltered?: boolean;
  },
): CrownDetails {
  if (options?.isAltered) {
    return {
      labelType: "crimson",
      title: "Crown Crimson",
      badgeBg: "bg-rose-950/60",
      badgeBorder: "border-rose-500/40",
      badgeText: "text-rose-300",
    };
  }
  if (options?.isAuthenticOnly) {
    return {
      labelType: "sapphire",
      title: "Crown Sapphire",
      badgeBg: "bg-blue-950/60",
      badgeBorder: "border-blue-500/40",
      badgeText: "text-blue-300",
    };
  }
  if (options?.anomalyCode) {
    return {
      labelType: "amber",
      title: "Crown Amber",
      badgeBg: "bg-orange-950/60",
      badgeBorder: "border-orange-500/50",
      badgeText: "text-orange-400",
    };
  }
  if (grade === 10) {
    return {
      labelType: "gold",
      title: options?.isElite ? "Crown Gold Elite" : "Crown Gold",
      badgeBg:
        "bg-gradient-to-r from-amber-500/25 via-yellow-400/35 to-amber-500/25 shadow-[0_0_15px_rgba(245,158,11,0.3)]",
      badgeBorder: "border-amber-400/90",
      badgeText: "text-amber-300 font-black",
    };
  }
  if (grade === 9.5) {
    return {
      labelType: "obsidian",
      title: "Crown Obsidian",
      badgeBg:
        "bg-gradient-to-b from-zinc-700 to-zinc-950 shadow-[0_2px_10px_rgba(0,0,0,0.8)]",
      badgeBorder: "border-zinc-500",
      badgeText: "text-white",
    };
  }
  if (grade === 9.0) {
    return {
      labelType: "amethyst",
      title: "Crown Amethyst",
      badgeBg: "bg-fuchsia-950/60",
      badgeBorder: "border-fuchsia-700/50",
      badgeText: "text-fuchsia-300",
    };
  }
  if (grade >= 8.0 && grade < 9.0) {
    return {
      labelType: "silver",
      title: "Crown Silver",
      badgeBg: "bg-slate-900/60",
      badgeBorder: "border-slate-400/50",
      badgeText: "text-slate-300",
    };
  }
  return {
    labelType: "classic",
    title: "Crown Classic",
    badgeBg: "bg-white shadow-[0_0_10px_rgba(255,255,255,0.15)]",
    badgeBorder: "border-white/80",
    badgeText: "text-black",
  };
}
