"use client";

import Image from "next/image";
import { Crown, QrCode } from "lucide-react";
import { HolographicTiltSlab } from "@/components/grading/holographic-tilt-slab";

export type AcrylicTheme =
  | "gold"
  | "obsidian"
  | "amber"
  | "emerald"
  | "sapphire"
  | "crimson"
  | "amethyst"
  | "silver"
  | "classic";

export interface AcrylicShowcaseProps {
  cardName: string;
  cardDetails: string;
  rarityDetails?: string;
  gradeValue: string | number;
  gradeLetter: string;
  gradeName: string;
  serialNumber: string;
  imageSrc: string;
  theme?: AcrylicTheme;
  subgrades?: {
    centering: number | string;
    corners: number | string;
    edges: number | string;
    surface: number | string;
    ink: number | string;
  };
}

const themeStyles: Record<
  AcrylicTheme,
  {
    border: string;
    bg: string;
    text: string;
    titleText: string;
    subText: string;
    sheen: "gold" | "amber" | "emerald" | "sapphire" | "crimson" | "obsidian";
  }
> = {
  gold: {
    border: "border-amber-400/80 shadow-[0_0_25px_rgba(245,158,11,0.35)]",
    bg: "bg-gradient-to-r from-amber-950 via-amber-900/90 to-yellow-950",
    text: "text-amber-300",
    titleText: "text-amber-100",
    subText: "text-amber-200/75",
    sheen: "gold",
  },
  obsidian: {
    border: "border-zinc-600 shadow-[0_4px_20px_rgba(0,0,0,0.8)]",
    bg: "bg-gradient-to-r from-zinc-950 via-zinc-900 to-zinc-950",
    text: "text-zinc-100",
    titleText: "text-foreground",
    subText: "text-muted-foreground",
    sheen: "obsidian",
  },
  amber: {
    border: "border-orange-500/50 shadow-[0_0_15px_rgba(249,115,22,0.25)]",
    bg: "bg-gradient-to-r from-orange-950 via-orange-900/80 to-orange-950",
    text: "text-orange-400",
    titleText: "text-orange-100",
    subText: "text-orange-200/70",
    sheen: "amber",
  },
  emerald: {
    border: "border-orange-500/50 shadow-[0_0_15px_rgba(249,115,22,0.25)]",
    bg: "bg-gradient-to-r from-orange-950 via-orange-900/80 to-orange-950",
    text: "text-orange-400",
    titleText: "text-orange-100",
    subText: "text-orange-200/70",
    sheen: "amber",
  },
  sapphire: {
    border: "border-blue-500/50 shadow-[0_0_15px_rgba(59,130,246,0.25)]",
    bg: "bg-gradient-to-r from-blue-950 via-blue-900/80 to-blue-950",
    text: "text-blue-400",
    titleText: "text-blue-100",
    subText: "text-blue-200/70",
    sheen: "sapphire",
  },
  crimson: {
    border: "border-rose-500/50 shadow-[0_0_15px_rgba(244,63,94,0.25)]",
    bg: "bg-gradient-to-r from-rose-950 via-rose-900/80 to-rose-950",
    text: "text-rose-400",
    titleText: "text-rose-100",
    subText: "text-rose-200/70",
    sheen: "crimson",
  },
  amethyst: {
    border: "border-fuchsia-500/50 shadow-[0_0_15px_rgba(217,70,239,0.25)]",
    bg: "bg-gradient-to-r from-fuchsia-950 via-fuchsia-900/80 to-fuchsia-950",
    text: "text-fuchsia-400",
    titleText: "text-fuchsia-100",
    subText: "text-fuchsia-200/70",
    sheen: "crimson",
  },
  silver: {
    border: "border-slate-400/50 shadow-[0_0_15px_rgba(148,163,184,0.2)]",
    bg: "bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900",
    text: "text-slate-200",
    titleText: "text-slate-100",
    subText: "text-slate-300/70",
    sheen: "obsidian",
  },
  classic: {
    border: "border-white/90 shadow-[0_0_15px_rgba(255,255,255,0.2)]",
    bg: "bg-white",
    text: "text-zinc-950",
    titleText: "text-zinc-950",
    subText: "text-zinc-600",
    sheen: "obsidian",
  },
};

export function AcrylicShowcase({
  cardName,
  cardDetails,
  rarityDetails,
  gradeValue,
  gradeLetter,
  gradeName,
  serialNumber,
  imageSrc,
  theme = "gold",
  subgrades,
}: AcrylicShowcaseProps) {
  const currentTheme = themeStyles[theme];

  return (
    <div className="relative mx-auto flex flex-col items-center justify-center select-none w-full max-w-85">
      <HolographicTiltSlab
        intensity={8.5}
        sheenColor={currentTheme.sheen}
        glareOpacity={0.32}
        className="w-full"
      >
        <div className="relative rounded-3xl border border-white/20 bg-gradient-to-b from-white/10 via-zinc-950/90 to-zinc-950 p-3 shadow-2xl backdrop-blur-xl">
          <div className="pointer-events-none absolute inset-0 rounded-3xl border border-white/10" />
          <div className="pointer-events-none absolute inset-[3px] rounded-[21px] border border-white/5" />

          <div className="space-y-3">
            <div
              className={`rounded-xl border ${currentTheme.border} ${currentTheme.bg} p-3.5 shadow-inner`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1 flex-1 min-w-0">
                  <div className="flex items-start gap-1.5">
                    <Crown
                      className={`h-4 w-4 shrink-0 mt-0.5 ${currentTheme.text}`}
                    />
                    <span
                      className={`font-heading text-[10px] font-black uppercase tracking-wider leading-tight block ${currentTheme.text}`}
                    >
                      ROYAL MINT
                      <br />
                      CERTIFICATION
                    </span>
                  </div>
                  <p
                    className={`font-heading text-sm font-black leading-tight text-balance ${currentTheme.titleText}`}
                  >
                    {cardName}
                  </p>
                  <p
                    className={`text-[10px] font-medium leading-tight text-balance ${currentTheme.subText}`}
                  >
                    {cardDetails}
                    {rarityDetails && (
                      <>
                        <br />
                        {rarityDetails}
                      </>
                    )}
                  </p>
                </div>

                <div className="text-right shrink-0 flex flex-col items-end max-w-[45%] min-w-0">
                  <span
                    className={`font-heading font-black tabular-nums leading-none block w-full ${String(gradeValue).length > 4 ? "text-2xl mt-1.5 mb-1" : "text-4xl"} ${currentTheme.text}`}
                  >
                    {gradeValue}
                  </span>
                  <div className="mt-1 flex flex-col items-end justify-center font-bold uppercase tracking-wider w-full">
                    {gradeLetter &&
                      gradeLetter !== gradeValue &&
                      gradeLetter !== "AUTH" &&
                      gradeLetter !== "ALT" && (
                        <span
                          className={`text-[10px] shrink-0 leading-none mb-0.5 ${currentTheme.text}`}
                        >
                          {gradeLetter}
                        </span>
                      )}
                    <span
                      className={`text-[9px] text-right leading-tight ${theme === "classic" ? "text-zinc-700" : "text-foreground/80"}`}
                    >
                      {gradeName}
                    </span>
                  </div>
                </div>
              </div>

              <div
                className={`mt-3 pt-2 border-t flex items-center justify-between text-[10px] ${theme === "classic" ? "border-zinc-200 text-zinc-600" : "border-white/10 text-muted-foreground"}`}
              >
                <span className="font-mono font-bold uppercase">
                  #{serialNumber}
                </span>
                <div className="flex items-center gap-1">
                  <QrCode className="h-3.5 w-3.5 opacity-80" />
                  <span className="font-mono">VERIFICADO</span>
                </div>
              </div>
            </div>

            {subgrades && (
              <div
                className={`rounded-xl border ${currentTheme.border} bg-black/90 px-4 py-2 shadow-inner`}
              >
                <div className="flex justify-between items-center font-mono">
                  <div className="flex flex-col items-center gap-0.5">
                    <span className="text-foreground/70 text-[10px] font-bold tracking-widest uppercase">
                      CEN
                    </span>
                    <span className="text-foreground text-sm font-black">
                      {subgrades.centering}
                    </span>
                  </div>
                  <div className="flex flex-col items-center gap-0.5">
                    <span className="text-foreground/70 text-[10px] font-bold tracking-widest uppercase">
                      COR
                    </span>
                    <span className="text-foreground text-sm font-black">
                      {subgrades.corners}
                    </span>
                  </div>
                  <div className="flex flex-col items-center gap-0.5">
                    <span className="text-foreground/70 text-[10px] font-bold tracking-widest uppercase">
                      EDG
                    </span>
                    <span className="text-foreground text-sm font-black">
                      {subgrades.edges}
                    </span>
                  </div>
                  <div className="flex flex-col items-center gap-0.5">
                    <span className="text-foreground/70 text-[10px] font-bold tracking-widest uppercase">
                      SUR
                    </span>
                    <span className="text-foreground text-sm font-black">
                      {subgrades.surface}
                    </span>
                  </div>
                  <div className="flex flex-col items-center gap-0.5">
                    <span className="text-foreground/70 text-[10px] font-bold tracking-widest uppercase">
                      INK
                    </span>
                    <span className="text-foreground text-sm font-black">
                      {subgrades.ink}
                    </span>
                  </div>
                </div>
              </div>
            )}

            <div className="relative aspect-[2.5/3.5] w-full overflow-hidden rounded-xl border border-white/15 bg-black/60 shadow-inner">
              <Image
                src={imageSrc}
                alt={cardName}
                fill
                className="object-cover drop-shadow-md"
                sizes="340px"
                priority
              />
            </div>
          </div>
        </div>
      </HolographicTiltSlab>
    </div>
  );
}
