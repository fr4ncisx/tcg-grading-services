"use client";

import { BadgeCheck } from "lucide-react";
import { formatEvaluatorIdentity } from "@/lib/data/evaluator";
import { cn } from "@/lib/utils";

interface EvaluatorBadgeProps {
  rawName?: string | null;
  seedModifier?: string | number;
  className?: string;
  size?: "sm" | "md" | "lg";
  align?: "left" | "center" | "right";
}

export function EvaluatorBadge({
  rawName,
  seedModifier,
  className,
  size = "md",
  align = "left",
}: EvaluatorBadgeProps) {
  const { maskedName, securityHash } = formatEvaluatorIdentity(
    rawName,
    seedModifier,
  );

  const alignmentClass =
    align === "center"
      ? "items-center text-center"
      : align === "right"
        ? "items-end text-right"
        : "items-start text-left";

  const nameSizeClass =
    size === "sm"
      ? "text-xs font-semibold"
      : size === "lg"
        ? "text-base font-bold"
        : "text-sm font-semibold";

  const iconSizeClass =
    size === "sm" ? "h-3.5 w-3.5" : size === "lg" ? "h-4.5 w-4.5" : "h-4 w-4";

  const hashSizeClass = size === "sm" ? "text-[10px]" : "text-[11px]";

  return (
    <div className={cn("flex flex-col gap-0.5", alignmentClass, className)}>
      <div className="inline-flex items-center gap-1.5">
        <span className={cn("text-foreground tracking-tight", nameSizeClass)}>
          {maskedName}
        </span>
        <BadgeCheck
          className={cn("text-gold shrink-0 fill-gold/20", iconSizeClass)}
          aria-hidden="true"
        />
      </div>
      <span
        className={cn(
          "font-mono tabular-nums text-muted-foreground/80 tracking-wider select-all",
          hashSizeClass,
        )}
      >
        {securityHash}
      </span>
    </div>
  );
}
