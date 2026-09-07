"use client";

import React from "react";
import * as Flags from "country-flag-icons/react/3x2";
import { cn } from "@/lib/utils";

interface CountryFlagProps {
  code: string;
  name?: string;
  className?: string;
  size?: "sm" | "md" | "lg";
}

const SIZE_MAP = {
  sm: "w-4.5 h-3",
  md: "w-5.5 h-3.5",
  lg: "w-7 h-4.5",
};

export function CountryFlag({
  code,
  name,
  className,
  size = "md",
}: CountryFlagProps) {
  const upperCode = (code || "").toUpperCase() as keyof typeof Flags;
  const FlagComponent = Flags[upperCode] || Flags.AR;

  return (
    <span
      className={cn(
        "inline-flex items-center justify-center overflow-hidden rounded-xs border border-white/15 shadow-xs shrink-0 select-none",
        SIZE_MAP[size],
        className,
      )}
      title={name || code}
      aria-label={name ? `Bandera de ${name}` : `Bandera de ${code}`}
    >
      <FlagComponent className="w-full h-full object-cover" />
    </span>
  );
}
