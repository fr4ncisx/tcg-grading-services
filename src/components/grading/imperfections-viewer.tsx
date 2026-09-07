"use client";

import { useState } from "react";
import { Crosshair, Layers } from "lucide-react";
import type { GradingReport } from "@/lib/data/types";
import { cn } from "@/lib/utils";

interface ImperfectionsViewerProps {
  report: Pick<
    GradingReport,
    "frontImage" | "backImage" | "dingImages" | "imperfectionsMap"
  >;
}

export function ImperfectionsViewer({ report }: ImperfectionsViewerProps) {
  const [side, setSide] = useState<"front" | "back">("front");
  const [selectedMarkerId, setSelectedMarkerId] = useState<string | null>(null);

  const allMarkers = report.imperfectionsMap || [];
  const frontMarkers = allMarkers.filter(
    (m) => (m.side || "front") === "front",
  );
  const backMarkers = allMarkers.filter((m) => (m.side || "front") === "back");
  const currentMarkers = side === "front" ? frontMarkers : backMarkers;
  const currentImage = side === "front" ? report.frontImage : report.backImage;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="inline-flex items-center gap-1 rounded-xl border border-border/80 bg-card p-1">
          <button
            type="button"
            role="tab"
            aria-selected={side === "front"}
            onClick={() => {
              setSide("front");
              setSelectedMarkerId(null);
            }}
            className={cn(
              "flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer",
              side === "front"
                ? "bg-gold text-gold-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <span>Frente</span>
            {frontMarkers.length > 0 && (
              <span className="font-mono text-[10px] opacity-80">
                ({frontMarkers.length})
              </span>
            )}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={side === "back"}
            onClick={() => {
              setSide("back");
              setSelectedMarkerId(null);
            }}
            className={cn(
              "flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer",
              side === "back"
                ? "bg-gold text-gold-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <span>Reverso</span>
            {backMarkers.length > 0 && (
              <span className="font-mono text-[10px] opacity-80">
                ({backMarkers.length})
              </span>
            )}
          </button>
        </div>

        <span className="text-xs text-muted-foreground font-mono tabular-nums">
          {currentMarkers.length} defecto(s) detectado(s)
        </span>
      </div>

      <div className="relative mx-auto flex w-full items-center justify-center rounded-2xl border border-border/80 bg-card/40 p-4 sm:p-6 shadow-inner">
        <div className="relative w-full max-w-70 sm:max-w-[300px] aspect-[63/88] rounded-2xl overflow-visible shadow-2xl border border-white/15 bg-black/60">
          <img
            src={currentImage}
            alt={`Vista ${side === "front" ? "del frente" : "del reverso"} de la pieza`}
            className="h-full w-full rounded-2xl object-cover select-none pointer-events-none shadow-md"
          />

          <div className="absolute inset-0 rounded-2xl pointer-events-auto">
            {currentMarkers.map((m) => {
              const isSelected = selectedMarkerId === m.id;
              const posX = Math.min(94, Math.max(6, m.x));
              const posY = Math.min(94, Math.max(6, m.y));

              return (
                <div
                  key={m.id}
                  data-marker-id={m.id}
                  style={{
                    left: `${posX}%`,
                    top: `${posY}%`,
                  }}
                  className="group absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer z-20"
                  onClick={() => setSelectedMarkerId(isSelected ? null : m.id)}
                >
                  <div
                    className={cn(
                      "flex h-6 w-6 items-center justify-center rounded-full border-2 transition-all duration-200 shadow-md",
                      isSelected
                        ? "scale-125 border-amber-400 bg-amber-500 text-slate-950 ring-4 ring-amber-400/30 z-30"
                        : "border-gold bg-zinc-950/90 text-gold hover:scale-110 hover:border-amber-300 hover:bg-gold/20",
                    )}
                  >
                    <Crosshair className="h-3.5 w-3.5" />
                  </div>

                  <div
                    className={cn(
                      "pointer-events-none absolute w-48 rounded-xl border border-gold/70 bg-zinc-950/95 p-2.5 text-left text-xs shadow-2xl backdrop-blur-md z-40 transition-all",
                      isSelected
                        ? "block opacity-100 scale-100"
                        : "hidden group-hover:block group-hover:opacity-100",
                      posY < 40 ? "top-full mt-2" : "bottom-full mb-2",
                      posX < 30
                        ? "left-0 translate-x-0"
                        : posX > 70
                          ? "right-0 left-auto translate-x-0"
                          : "left-1/2 -translate-x-1/2",
                    )}
                  >
                    <div className="flex items-center justify-between border-b border-border/60 pb-1 text-[10px] text-gold">
                      <span className="font-bold uppercase tracking-wider">
                        {m.category || "Imperfección"}
                      </span>
                    </div>
                    <p className="mt-1 font-bold text-foreground text-xs leading-tight">
                      {m.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground leading-relaxed">
                      {m.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {currentMarkers.length > 0 ? (
        <div className="rounded-2xl border border-border/80 bg-card/40 p-4 space-y-2.5">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            Desglose de Hallazgos en {side === "front" ? "Frente" : "Reverso"}
          </span>
          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {currentMarkers.map((m) => {
              const isSelected = selectedMarkerId === m.id;
              return (
                <div
                  key={m.id}
                  onClick={() => setSelectedMarkerId(isSelected ? null : m.id)}
                  className={cn(
                    "flex items-start justify-between gap-3 rounded-xl border p-2.5 text-xs transition-colors cursor-pointer",
                    isSelected
                      ? "border-gold/60 bg-gold/10 text-foreground"
                      : "border-border/60 bg-background/60 text-muted-foreground hover:text-foreground",
                  )}
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-center gap-2">
                      <Crosshair
                        className={cn(
                          "h-3.5 w-3.5 shrink-0",
                          isSelected ? "text-gold" : "text-muted-foreground",
                        )}
                      />
                      <span className="font-bold text-foreground truncate">
                        {m.title}
                      </span>
                      <span className="rounded bg-muted px-1.5 py-0.5 text-[9px] font-semibold uppercase text-gold shrink-0">
                        {m.category || "Detalle"}
                      </span>
                    </div>
                    <p className="text-[11px] text-muted-foreground leading-relaxed">
                      {m.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-border/60 bg-card/20 p-4 text-center">
          <p className="text-xs text-muted-foreground flex items-center justify-center gap-2">
            <Layers className="h-4 w-4 text-muted-foreground/60" />
            Sin micro-imperfecciones señaladas en el{" "}
            {side === "front" ? "frente" : "reverso"}.
          </p>
        </div>
      )}
    </div>
  );
}
