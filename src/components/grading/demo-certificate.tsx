import Link from "next/link";
import { BadgeCheck, ShieldCheck, Sparkles, Award } from "lucide-react";
import { SecurityBarcode } from "@/components/grading/security-barcode";
import { SecurityQr } from "@/components/grading/security-qr";
import { RScoreMeter } from "@/components/grading/r-score-meter";

export function DemoCertificate() {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-gold/30 bg-background shadow-xl">
      <div className="flex items-center justify-between border-b border-border/60 bg-card px-5 py-3.5">
        <div className="flex items-center gap-2">
          <Award className="h-4 w-4 text-gold" />
          <span className="font-heading text-xs font-black uppercase tracking-widest text-gold">
            Royal Mint Certification — Lab Archive
          </span>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full border border-emerald/30 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald ">
          <BadgeCheck className="h-3 w-3" aria-hidden />
          Verificado Oficial
        </span>
      </div>

      <div className="p-6 space-y-6">
        <div className="flex items-start gap-4">
          <div className="relative flex h-28 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-gold/30 bg-card shadow-md">
            <img
              src="/cards/charizard-ex-front.png"
              alt="Ejemplo de carta certificada"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="min-w-0 flex-1">
            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-gold/90 ">
              <Sparkles className="h-3 w-3" />
              Crown Gold Label
            </span>
            <h3 className="mt-0.5 truncate font-heading text-lg font-bold text-foreground">
              Lionel Messi #ARG20
            </h3>
            <p className="text-xs text-muted-foreground ">
              Catar 2022 — Panini World Cup Oficial
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 rounded-2xl border border-gold/40 bg-gold px-3.5 py-2 text-gold-foreground">
                <span className="font-heading text-2xl font-black leading-none tabular-nums">
                  10
                </span>
                <span className="text-left leading-tight">
                  <span className="block text-xs font-black">R★</span>
                  <span className="block text-[8px] font-black uppercase tracking-wider">
                    Royal Pristine
                  </span>
                </span>
              </div>
              <div className="min-w-35 flex-1">
                <RScoreMeter score={998} />
                <p className="mt-1 text-right text-[10px] font-bold text-gold/90">
                  R-Score 998 / 1000 pts
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-border/60 bg-card/60 p-3.5 space-y-2">
          <div className="flex items-center justify-between text-[11px] font-medium text-muted-foreground">
            <span className="flex items-center gap-1.5 font-semibold text-foreground">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald" />5 Subgrados
              Analíticos
            </span>
            <span className=" text-xs font-bold text-gold">
              10 / 10 / 10 / 10 / 10
            </span>
          </div>
          <div className="grid grid-cols-5 gap-1.5 text-center text-[10px]">
            <div className="rounded-lg bg-background/60 p-1 border border-border/40">
              <span className="block text-[8px] text-muted-foreground">
                Centrado
              </span>
              <span className="font-bold text-foreground">10</span>
            </div>
            <div className="rounded-lg bg-background/60 p-1 border border-border/40">
              <span className="block text-[8px] text-muted-foreground">
                Esquinas
              </span>
              <span className="font-bold text-foreground">10</span>
            </div>
            <div className="rounded-lg bg-background/60 p-1 border border-border/40">
              <span className="block text-[8px] text-muted-foreground">
                Bordes
              </span>
              <span className="font-bold text-foreground">10</span>
            </div>
            <div className="rounded-lg bg-background/60 p-1 border border-border/40">
              <span className="block text-[8px] text-muted-foreground">
                Superficie
              </span>
              <span className="font-bold text-foreground">10</span>
            </div>
            <div className="rounded-lg bg-background/60 p-1 border border-border/40">
              <span className="block text-[8px] text-muted-foreground">
                Tinta
              </span>
              <span className="font-bold text-foreground">10</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-border/60 pt-4 text-xs">
          <div>
            <span className="block text-[9px] font-bold uppercase tracking-wider text-muted-foreground ">
              Certificado Inmutable
            </span>
            <span className=" text-xs font-bold text-foreground">
              #84910294
            </span>
            <div className="mt-1">
              <SecurityBarcode serial="84910294" className="h-4" />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <SecurityQr value="84910294" size={44} />
            <Link
              href="/report/84920194"
              className="inline-flex h-8 items-center rounded-xl bg-gold px-3 text-xs font-bold text-gold-foreground shadow-sm hover:bg-gold/90 transition-colors"
            >
              Ver Certificado
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
