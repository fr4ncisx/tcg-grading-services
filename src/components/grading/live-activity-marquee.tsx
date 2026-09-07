"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, ShieldCheck } from "lucide-react";
import type { GradingRequest } from "@/lib/data/types";
import { effectiveStatus } from "@/lib/data/status";

interface LiveActivityMarqueeProps {
  initialRequests: GradingRequest[];
}

const GAME_BADGES: Record<string, string> = {
  Pokémon: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  "Magic: The Gathering":
    "bg-purple-500/10 text-purple-400 border-purple-500/20",
  "Fútbol — Panini": "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  "Yu-Gi-Oh!": "bg-gold/10 text-amber-400 border-amber-500/20",
};

export function LiveActivityMarquee({
  initialRequests,
}: LiveActivityMarqueeProps) {
  const [isPaused, setIsPaused] = useState(false);

  const displayRequests =
    initialRequests.length >= 4
      ? initialRequests.slice(0, 8)
      : [...initialRequests, ...initialRequests, ...initialRequests].slice(
          0,
          8,
        );

  const duplicated = [...displayRequests, ...displayRequests];

  return (
    <div
      className="relative w-full overflow-hidden py-4 select-none mask-gradient-x"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="absolute left-0 top-0 bottom-0 w-12 sm:w-24 bg-gradient-to-r from-card/90 to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-12 sm:w-24 bg-gradient-to-l from-card/90 to-transparent z-10 pointer-events-none" />

      <motion.div
        className="flex gap-4 w-max"
        animate={{
          x: isPaused ? undefined : ["0%", "-50%"],
        }}
        transition={{
          x: {
            duration: 35,
            repeat: Infinity,
            ease: "linear",
          },
        }}
      >
        {duplicated.map((r, idx) => {
          const status = effectiveStatus(r);
          const firstCard = r.cardEntries[0];
          const game = firstCard?.game ?? "TCG";
          const gameBadge =
            GAME_BADGES[game] ??
            "bg-white/5 text-muted-foreground border-white/10";
          const obfuscatedTracking = r.trackingNumber
            ? `${r.trackingNumber.slice(0, 5)}***`
            : `CO${100000 + r.id}***`;

          const relativeTime =
            idx % 4 === 0
              ? "Hace 2 min"
              : idx % 4 === 1
                ? "Hace 6 min"
                : idx % 4 === 2
                  ? "Hace 14 min"
                  : "Hace 23 min";

          return (
            <div
              key={`${r.id}-${idx}`}
              className="flex items-center gap-4 rounded-2xl border border-white/8 bg-card/70 backdrop-blur-xl px-4 py-3.5 shadow-xl shadow-subtle min-w-70 sm:min-w-[320px] transition-transform duration-200 hover:-translate-y-0.5 hover:border-gold/30"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gold/20 bg-gold/5 text-gold">
                {status === "completed" || status === "delivered" ? (
                  <ShieldCheck className="h-5 w-5 text-emerald" />
                ) : (
                  <Sparkles className="h-5 w-5 text-gold" />
                )}
              </div>

              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-heading text-xs font-bold text-foreground truncate">
                    Lote {obfuscatedTracking}
                  </span>
                  <span className="text-[10px] font-medium text-muted-foreground shrink-0 tabular-nums">
                    {relativeTime}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[9px] font-bold ${gameBadge}`}
                  >
                    {game}
                  </span>
                  <span className="text-[10px] text-muted-foreground truncate">
                    {r.cardEntries.length}{" "}
                    {r.cardEntries.length === 1 ? "pieza" : "piezas"}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </motion.div>
    </div>
  );
}
