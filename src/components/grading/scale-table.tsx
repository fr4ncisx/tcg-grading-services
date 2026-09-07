import {
  ROYAL_SCALE,
  ROYAL_ANOMALIES,
  getDisabledSubgrades,
} from "@/lib/data/scale";
import { AlertTriangle, ShieldCheck, Award, Layers } from "lucide-react";

export function ScaleTable() {
  const categoryLabels: Record<string, string> = {
    cut: "Corte Perimetral",
    crimp: "Termosellado Mecánico",
    foil: "Capa Holográfica",
    print: "Matriz de Imprenta",
    surface: "Superficie y Prensa",
    other: "Manufactura Especial",
  };

  return (
    <div className="space-y-12">
      <div className="overflow-hidden rounded-3xl border border-white/8 bg-white/2 backdrop-blur-sm shadow-elevated">
        <div className="border-b border-white/8 bg-white/2 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 text-gold" />
            <h2 className="font-heading text-sm font-bold uppercase tracking-wider text-foreground">
              Escala Oficial de Graduación (1 a 10)
            </h2>
          </div>
          <span className="text-xs text-muted-foreground">
            Índice R-Score (1–1000 pts)
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-160 text-sm">
            <caption className="sr-only">
              Escala oficial de grados Royal Mint Certification del 1 al 10
            </caption>
            <thead>
              <tr className="border-b border-white/8 bg-white/2 text-left text-xs uppercase tracking-wider text-muted-foreground ">
                <th scope="col" className="px-6 py-3.5 font-bold">
                  Grado
                </th>
                <th scope="col" className="px-6 py-3.5 font-bold">
                  Sigla
                </th>
                <th scope="col" className="px-6 py-3.5 font-bold">
                  Denominación Oficial
                </th>
                <th scope="col" className="px-6 py-3.5 font-bold">
                  Rango R-Score
                </th>
                <th scope="col" className="px-6 py-3.5 font-bold">
                  Crown Label
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {ROYAL_SCALE.map((level) => (
                <tr
                  key={level.grade}
                  className={`transition-colors hover:bg-white/2 ${
                    level.isElite
                      ? "bg-amber-950/20 text-gold"
                      : level.crownLabel === "sapphire"
                        ? "bg-blue-950/20"
                        : level.crownLabel === "crimson"
                          ? "bg-rose-950/20"
                          : level.crownLabel === "amber" ||
                              level.crownLabel === "emerald"
                            ? "bg-orange-950/20"
                            : level.crownLabel === "amethyst"
                              ? "bg-fuchsia-950/10"
                              : level.crownLabel === "silver"
                                ? "bg-slate-900/30"
                                : ""
                  }`}
                >
                  <td className="px-6 py-3.5 font-heading font-bold tabular-nums text-base">
                    {level.grade === 0
                      ? "ALT"
                      : level.grade === -1
                        ? "AUTH"
                        : level.grade === -2
                          ? "ERR"
                          : level.grade}
                    {level.isElite ? " R★" : ""}
                  </td>
                  <td className="px-6 py-3.5 font-medium text-xs">
                    {level.letter}
                  </td>
                  <td className="px-6 py-3.5 font-medium text-foreground">
                    {level.name}
                  </td>
                  <td className="px-6 py-3.5 tabular-nums text-muted-foreground text-xs">
                    {level.grade === -2
                      ? "1–1000 pts (según condición)"
                      : level.grade === -1
                        ? "N/A (Solo autenticación)"
                        : level.grade === 0
                          ? "0 pts (Alterada)"
                          : `${level.zMin}–${level.zMax} pts`}
                  </td>
                  <td className="px-6 py-3.5 text-xs">
                    {level.crownLabel === "gold" ? (
                      <span className="rounded-full border border-amber-400/90 bg-gradient-to-r from-amber-500/25 via-yellow-400/35 to-amber-500/25 px-3 py-0.5 font-black text-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.3)]">
                        Crown Gold
                      </span>
                    ) : level.crownLabel === "crimson" ? (
                      <span className="rounded-full border border-rose-500/40 bg-rose-500/10 px-3 py-0.5 font-bold text-rose-400">
                        Crown Crimson
                      </span>
                    ) : level.crownLabel === "sapphire" ? (
                      <span className="rounded-full border border-blue-500/40 bg-blue-500/10 px-3 py-0.5 font-bold text-blue-400">
                        Crown Sapphire
                      </span>
                    ) : level.crownLabel === "amber" ||
                      level.crownLabel === "emerald" ? (
                      <span className="rounded-full border border-orange-500/40 bg-orange-500/10 px-3 py-0.5 font-bold text-orange-400">
                        Crown Amber
                      </span>
                    ) : level.crownLabel === "amethyst" ? (
                      <span className="rounded-full border border-fuchsia-700/50 bg-fuchsia-950/40 px-3 py-0.5 font-bold text-fuchsia-400">
                        Crown Amethyst
                      </span>
                    ) : level.crownLabel === "silver" ? (
                      <span className="rounded-full border border-slate-400/50 bg-slate-900/40 px-3 py-0.5 font-bold text-slate-300">
                        Crown Silver
                      </span>
                    ) : level.crownLabel === "classic" ? (
                      <span className="rounded-full border border-white/80 bg-white px-3 py-0.5 font-bold text-black shadow-[0_0_10px_rgba(255,255,255,0.15)]">
                        Crown Classic
                      </span>
                    ) : (
                      <span className="rounded-full border border-zinc-500 bg-gradient-to-b from-zinc-700 to-zinc-950 px-3 py-0.5 font-black text-white shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
                        Crown Obsidian
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="space-y-6 pt-4 border-t border-white/8">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-amber-400" />
            <h2 className="font-heading text-xl font-bold text-foreground">
              Compendio Técnico de Anomalías de Manufactura e Imprenta (ERR)
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-3xl leading-relaxed">
            Matriz oficial de descarte técnico y subgrados condicionados para
            piezas con etiqueta numismática <strong>Crown Amber</strong>. La
            carta conserva su nota de conservación física independiente.
          </p>
        </div>

        <div className="overflow-hidden rounded-2xl border border-white/8 bg-card/30">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-175">
              <thead>
                <tr className="border-b border-white/8 bg-white/2 text-muted-foreground font-mono text-[11px] uppercase">
                  <th className="px-6 py-3 font-semibold">Código</th>
                  <th className="px-6 py-3 font-semibold">
                    Denominación Numismática
                  </th>
                  <th className="px-6 py-3 font-semibold">
                    Fase de Manufactura
                  </th>
                  <th className="px-6 py-3 font-semibold">
                    Diagnóstico Técnico
                  </th>
                  <th className="px-6 py-3 font-semibold">Subgrado Afectado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/6 font-sans">
                {ROYAL_ANOMALIES.map((a) => {
                  const disabled = getDisabledSubgrades(a.code);
                  return (
                    <tr
                      key={a.code}
                      className="hover:bg-white/2 transition-colors"
                    >
                      <td className="px-6 py-3.5 font-mono font-bold text-amber-400">
                        {a.code}
                      </td>
                      <td className="px-6 py-3.5 font-medium text-foreground">
                        {a.name}
                      </td>
                      <td className="px-6 py-3.5 text-zinc-400 font-mono text-[11px]">
                        {categoryLabels[a.category] || a.category}
                      </td>
                      <td className="px-6 py-3.5 text-zinc-400 max-w-sm leading-relaxed">
                        {a.description}
                      </td>
                      <td className="px-6 py-3.5 font-mono text-[11px] text-zinc-400">
                        {disabled.length > 0
                          ? disabled.join(", ")
                          : "Sin exclusión"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 pt-2">
          <div className="rounded-xl border border-white/8 bg-card/30 p-5 space-y-2">
            <div className="flex items-center gap-2 font-mono text-xs text-blue-400">
              <ShieldCheck className="h-4 w-4" />
              <span>
                APÉNDICE A · AUTENTICIDAD PURA (AUTH · CROWN SAPPHIRE)
              </span>
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Certificación oficial inmutable sin asignación de nota numérica
              para piezas históricas y de memorabilia que solo requieren
              validación de originalidad y encapsulado.
            </p>
          </div>

          <div className="rounded-xl border border-white/8 bg-card/30 p-5 space-y-2">
            <div className="flex items-center gap-2 font-mono text-xs text-rose-400">
              <AlertTriangle className="h-4 w-4" />
              <span>APÉNDICE B · PIEZAS ALTERADAS (ALT · CROWN CRIMSON)</span>
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Sellado de advertencia técnica contra fraude y adulteración ante
              manipulaciones posteriores no autorizadas en sustrato, bordes o
              tintas.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
