"use client";

import { motion } from "framer-motion";
import type { CrownSpec } from "./crown-spec-types";

interface CrownLabelTabsProps {
  specs: CrownSpec[];
  selectedId: CrownSpec["id"];
  onSelect: (spec: CrownSpec) => void;
}

export function CrownLabelTabs({
  specs,
  selectedId,
  onSelect,
}: CrownLabelTabsProps) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2.5">
      {specs.map((crown) => {
        const isActive = selectedId === crown.id;
        return (
          <button
            key={crown.id}
            type="button"
            onClick={() => onSelect(crown)}
            className={`relative inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition-all cursor-pointer ${
              isActive
                ? `${crown.borderColor} bg-card text-foreground shadow-lg scale-105 ring-1 ring-gold/30`
                : "border-border/60 bg-background/50 text-muted-foreground hover:border-border hover:text-foreground"
            }`}
          >
            {isActive && (
              <motion.span
                layoutId="activeCrownIndicator"
                className="absolute inset-0 rounded-xl bg-gold/5 -z-10"
                transition={{ type: "spring", stiffness: 350, damping: 30 }}
              />
            )}
            <span
              className={`inline-block rounded-md border px-2 py-0.5 text-[10px] font-black uppercase ${crown.accentBg}`}
            >
              {crown.gradeBadge}
            </span>
            <span>{crown.name}</span>
          </button>
        );
      })}
    </div>
  );
}
