export interface CrownSpec {
  id: string;
  name: string;
  gradeBadge: string;
  gradeValue: string;
  subtitle: string;
  serial: string;
  sheenColor:
    "gold" | "obsidian" | "amber" | "emerald" | "sapphire" | "crimson";
  borderColor: string;
  accentBg: string;
  headerBg: string;
  headerTextColor: string;
  description: string;
  features: string[];
  imageSrc: string;
  cardName: string;
  yearSet: string;
  rarityDetails?: string;
}
