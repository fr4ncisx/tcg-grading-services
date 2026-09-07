"use client";

import Image from "next/image";
import { Award, QrCode } from "lucide-react";
import { HolographicTiltSlab } from "@/components/grading/holographic-tilt-slab";
import type { CrownSpec } from "./crown-spec-types";

interface CrownSlabPreviewProps {
  spec: CrownSpec;
}

export function CrownSlabPreview({ spec }: CrownSlabPreviewProps) {
  return (
    <div className="flex justify-center">
      <HolographicTiltSlab
        intensity={8.5}
        sheenColor={spec.sheenColor}
        glareOpacity={0.32}
        className="w-full max-w-77.5"
      >
        <div className="relative rounded-3xl border-2 border-white/20 bg-gradient-to-b from-white/10 via-zinc-950/90 to-zinc-950 p-3 shadow-2xl backdrop-blur-xl">
          <div className="space-y-3">
            <div
              className={`rounded-xl border p-3 shadow-inner ${spec.headerBg}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <Award className="h-3.5 w-3.5 text-gold shrink-0" />
                    <span className="font-heading text-[10px] font-black uppercase tracking-widest text-gold truncate">
                      ROYAL MINT CERTIFICATION
                    </span>
                  </div>
                  <p className="font-heading text-xs font-black text-foreground truncate leading-tight">
                    {spec.cardName}
                  </p>
                  <p className="text-[10px] font-medium text-muted-foreground truncate">
                    {spec.yearSet}
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <span
                    className={`font-heading text-2xl font-black tabular-nums leading-none block ${spec.headerTextColor}`}
                  >
                    {spec.gradeValue}
                  </span>
                  <span className="text-[9px] font-mono font-bold text-muted-foreground uppercase">
                    #{spec.serial}
                  </span>
                </div>
              </div>

              <div className="mt-2 pt-1.5 border-t border-white/10 flex items-center justify-between text-[9px] text-muted-foreground">
                <span className="font-bold uppercase tracking-wider text-foreground/80">
                  {spec.subtitle}
                </span>
                <div className="flex items-center gap-1">
                  <QrCode className="h-3 w-3 text-gold/80" />
                  <span className="font-mono">VERIFICADO</span>
                </div>
              </div>
            </div>

            <div className="relative aspect-[2.5/3.5] w-full overflow-hidden rounded-xl border border-white/15 bg-black/60 shadow-inner p-1.5">
              <div className="relative h-full w-full overflow-hidden rounded-lg">
                <Image
                  src={spec.imageSrc}
                  alt={spec.cardName}
                  fill
                  className="object-contain drop-shadow-md"
                  sizes="310px"
                  priority
                />
              </div>
            </div>

            <div className="flex items-center justify-between px-1 text-[9px] text-muted-foreground/70 font-mono">
              <span>FILTRO UV 99%</span>
              <span>CÁPSULA OFICIAL</span>
            </div>
          </div>
        </div>
      </HolographicTiltSlab>
    </div>
  );
}
