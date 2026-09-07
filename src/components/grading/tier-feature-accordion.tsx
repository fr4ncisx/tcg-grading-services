"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface TierFeatureAccordionProps {
  title: string;
  features: string[];
  highlight?: boolean;
}

export function TierFeatureAccordion({
  title,
  features,
  highlight = false,
}: TierFeatureAccordionProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="pt-2">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex items-center gap-2.5 font-medium text-foreground cursor-pointer list-none select-none hover:text-gold transition-colors text-left w-full group/btn"
        aria-expanded={isOpen}
      >
        <div
          className={cn(
            "rounded-full p-1 shrink-0 transition-transform duration-300 ease-out",
            isOpen && "rotate-180",
            highlight
              ? "bg-gold/20 text-gold"
              : "bg-white/10 text-foreground/80 group-hover/btn:text-gold",
          )}
        >
          <ChevronDown className="h-3 w-3" />
        </div>
        <span className="text-xs uppercase tracking-wider font-semibold">
          {title}
        </span>
      </button>

      <div
        className={cn(
          "grid transition-all duration-300 ease-out",
          isOpen
            ? "grid-rows-[1fr] opacity-100 mt-4"
            : "grid-rows-[0fr] opacity-0 mt-0",
        )}
      >
        <div className="overflow-hidden">
          <ul className="space-y-3 pl-1.5 border-l-2 border-border/40 ml-2.5 pb-1">
            {features.map((feature, idx) => (
              <li
                key={idx}
                className="flex items-center gap-2.5 pl-3 text-muted-foreground"
              >
                <span className="h-1 w-1 rounded-full bg-muted-foreground/50 shrink-0" />
                <span className="leading-snug text-[13px]">{feature}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
