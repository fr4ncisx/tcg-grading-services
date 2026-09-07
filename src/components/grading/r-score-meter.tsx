"use client";

import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface RScoreMeterProps {
  percent?: number;
  score?: number;
  className?: string;
  idPrefix?: string;
}

export function RScoreMeter({
  percent,
  score = 0,
  className,
  idPrefix = "score",
}: RScoreMeterProps) {
  const effective = percent ?? Math.min(Math.max((score / 1000) * 100, 0), 100);
  const clamped = Math.min(Math.max(effective, 0), 100);

  return (
    <div
      role="meter"
      aria-valuemin={0}
      aria-valuemax={1000}
      aria-valuenow={score}
      aria-label={`Índice R-Score: ${score} de 1000 puntos`}
      className={cn("flex w-full items-center gap-2", className)}
    >
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-border">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${clamped}%` }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          data-testid={`${idPrefix}-fill`}
          className="h-full rounded-full bg-gold shadow-[0_0_8px_rgba(251,191,36,0.6)]"
        />
      </div>
    </div>
  );
}
