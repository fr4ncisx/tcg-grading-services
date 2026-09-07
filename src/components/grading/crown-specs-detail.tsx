"use client";

import { CheckCircle2, ShieldCheck } from "lucide-react";
import type { CrownSpec } from "./crown-spec-types";

interface CrownSpecsDetailProps {
  spec: CrownSpec;
}

export function CrownSpecsDetail({ spec }: CrownSpecsDetailProps) {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-wider ${spec.accentBg}`}
        >
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>{spec.name}</span>
        </span>
        <h3 className="font-heading text-2xl sm:text-3xl font-extrabold text-foreground">
          {spec.subtitle}
        </h3>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {spec.description}
        </p>
      </div>

      <div className="space-y-3 border-t border-border/60 pt-5">
        <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">
          Especificaciones Numismáticas y Técnicas:
        </h4>
        <ul className="space-y-2.5 text-xs text-muted-foreground">
          {spec.features.map((feature) => (
            <li key={feature} className="flex items-start gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald mt-0.5" />
              <span className="text-foreground/90 leading-relaxed">
                {feature}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
