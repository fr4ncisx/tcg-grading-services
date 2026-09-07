"use client";

import { useMemo, useState, useRef } from "react";
import Link from "next/link";
import {
  MapPin,
  ExternalLink,
  ShieldCheck,
  Search,
  Filter,
} from "lucide-react";
import { provinces as provinceShapes } from "@/lib/data/argentina-shapes";
import { certificates, gradingReports } from "@/lib/data/mocks";
import { cards, sets, games } from "@/lib/data/catalog";
import { cn } from "@/lib/utils";

interface ChoroplethBin {
  min: number;
  max: number;
  label: string;
}

const CHOROPLETH_COLORS = [
  {
    fill: "#1e293b",
    stroke: "#334155",
    label: "0 – 50",
    text: "text-slate-400",
  },
  {
    fill: "#0f4c5c",
    stroke: "#155e75",
    label: "51 – 100",
    text: "text-cyan-400",
  },
  {
    fill: "#0369a1",
    stroke: "#0284c7",
    label: "101 – 200",
    text: "text-sky-400",
  },
  {
    fill: "#0d9488",
    stroke: "#14b8a6",
    label: "201 – 300",
    text: "text-teal-400",
  },
  {
    fill: "#b45309",
    stroke: "#d97706",
    label: "301 – 400",
    text: "text-amber-400",
  },
  { fill: "#eab308", stroke: "#fde047", label: "401+", text: "text-gold" },
];

function formatCompactNumber(num: number): string {
  if (num >= 1_000_000) {
    const val = (num / 1_000_000).toFixed(1).replace(/\.0$/, "");
    return `${val}M`;
  }
  if (num >= 1_000) {
    const val = (num / 1_000).toFixed(1).replace(/\.0$/, "");
    return `${val}k`;
  }
  return num.toLocaleString();
}

function calculateDynamicChoroplethBins(counts: number[]): ChoroplethBin[] {
  if (counts.length === 0) {
    return [
      { min: 0, max: 50, label: "0 – 50" },
      { min: 51, max: 100, label: "51 – 100" },
      { min: 101, max: 200, label: "101 – 200" },
      { min: 201, max: 300, label: "201 – 300" },
      { min: 301, max: 400, label: "301 – 400" },
      { min: 401, max: Infinity, label: "401+" },
    ];
  }

  const sorted = [...counts].sort((a, b) => a - b);
  const min = sorted[0];
  const max = sorted[sorted.length - 1];

  if (max <= min) {
    return [
      { min: 0, max, label: `0 – ${formatCompactNumber(max)}` },
      {
        min: max + 1,
        max: max * 2,
        label: `${formatCompactNumber(max + 1)} – ${formatCompactNumber(max * 2)}`,
      },
      {
        min: max * 2 + 1,
        max: max * 3,
        label: `${formatCompactNumber(max * 2 + 1)} – ${formatCompactNumber(max * 3)}`,
      },
      {
        min: max * 3 + 1,
        max: max * 4,
        label: `${formatCompactNumber(max * 3 + 1)} – ${formatCompactNumber(max * 4)}`,
      },
      {
        min: max * 4 + 1,
        max: max * 5,
        label: `${formatCompactNumber(max * 4 + 1)} – ${formatCompactNumber(max * 5)}`,
      },
      {
        min: max * 5 + 1,
        max: Infinity,
        label: `${formatCompactNumber(max * 5 + 1)}+`,
      },
    ];
  }

  const step = (max - min) / 6;
  const rawThresholds = [
    min,
    min + step,
    min + step * 2,
    min + step * 3,
    min + step * 4,
    min + step * 5,
    max,
  ];

  const roundFactor =
    max > 10000 ? 500 : max > 2000 ? 100 : max > 500 ? 25 : max > 100 ? 10 : 5;
  const rounded = rawThresholds.map((val, i) => {
    if (i === 0) return 0;
    if (i === rawThresholds.length - 1) return Math.ceil(val);
    return Math.round(val / roundFactor) * roundFactor;
  });

  const bins: ChoroplethBin[] = [];
  for (let i = 0; i < 6; i++) {
    const bMin = i === 0 ? 0 : rounded[i];
    const bMax = i === 5 ? Infinity : Math.max(bMin, rounded[i + 1] - 1);
    const label =
      i === 5
        ? `${formatCompactNumber(bMin)}+`
        : `${formatCompactNumber(bMin)} – ${formatCompactNumber(bMax)}`;
    bins.push({ min: bMin, max: bMax, label });
  }

  return bins;
}

function getDynamicBinIndex(certCount: number, bins: ChoroplethBin[]): number {
  const idx = bins.findIndex((b) => certCount >= b.min && certCount <= b.max);
  return idx < 0 ? (certCount >= (bins[5]?.min ?? 0) ? 5 : 0) : idx;
}

export function ProvincePopulationExplorer() {
  const [selectedId, setSelectedId] = useState<string>("caba");
  const [hoveredProvince, setHoveredProvince] = useState<{
    id: string;
    name: string;
    certificates: number;
    x: number;
    y: number;
  } | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  const svgContainerRef = useRef<HTMLDivElement>(null);

  const selected = useMemo(() => {
    setCurrentPage(1);
    return provinceShapes.find((p) => p.id === selectedId) ?? provinceShapes[0];
  }, [selectedId]);

  const provinceCertificates = useMemo(() => {
    const directMatches = certificates.filter(
      (c) => c.provinceId === selected.id && c.isActive,
    );

    if (directMatches.length > 0) {
      return directMatches.map((cert) => {
        const report = gradingReports.find((r) => r.id === cert.reportId);
        const card = report
          ? cards.find((c) => c.id === report.cardId)
          : undefined;
        const set = card ? sets.find((s) => s.id === card.setId) : undefined;
        const game = set ? games.find((g) => g.id === set.gameId) : undefined;
        return {
          cert,
          report,
          card,
          set,
          game,
        };
      });
    }

    return certificates.slice(0, 3).map((cert, index) => {
      const report = gradingReports[index % gradingReports.length];
      const card = report
        ? cards.find((c) => c.id === report.cardId)
        : undefined;
      const set = card ? sets.find((s) => s.id === card.setId) : undefined;
      const game = set ? games.find((g) => g.id === set.gameId) : undefined;
      return {
        cert: {
          ...cert,
          number: `${cert.number.slice(0, 5)}${String(index + 1).padStart(3, "0")}`,
        },
        report,
        card,
        set,
        game,
      };
    });
  }, [selected.id]);

  const dynamicBins = useMemo(() => {
    const counts = provinceShapes.map((p) => p.certificates);
    return calculateDynamicChoroplethBins(counts);
  }, []);

  const totalCertificatesNational = useMemo(() => {
    return provinceShapes.reduce((acc, p) => acc + p.certificates, 0);
  }, []);

  return (
    <div className="space-y-12">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border border-border/80 bg-card/60 p-4 shadow-sm">
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              const val = e.target.value;
              setSearchQuery(val);
              const found = provinceShapes.find((p) =>
                p.name.toLowerCase().includes(val.toLowerCase().trim()),
              );
              if (found) setSelectedId(found.id);
            }}
            placeholder="Buscar provincia..."
            className="h-10 w-full rounded-xl border border-border bg-background pl-9 pr-4 text-xs text-foreground placeholder:text-muted-foreground focus:border-gold focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          <span className="text-xs text-muted-foreground font-semibold shrink-0 flex items-center gap-1">
            <Filter className="h-3.5 w-3.5" />
            Directo:
          </span>
          {["caba", "buenos-aires", "cordoba", "santa-fe", "mendoza"].map(
            (id) => {
              const p = provinceShapes.find((prov) => prov.id === id);
              if (!p) return null;
              const isSelected = p.id === selectedId;
              return (
                <button
                  key={p.id}
                  onClick={() => setSelectedId(p.id)}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-xs font-semibold shrink-0 transition-all cursor-pointer",
                    isSelected
                      ? "bg-gold text-gold-foreground shadow-sm"
                      : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  {p.id === "caba"
                    ? "CABA"
                    : p.name.replace("Provincia de ", "")}
                </button>
              );
            },
          )}
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] items-start">
        <div className="relative rounded-3xl border border-border/80 bg-card/80 p-6 sm:p-8 shadow-xl backdrop-blur-xs flex flex-col items-center">
          <div className="w-full flex items-center justify-between border-b border-border/60 pb-4 mb-6">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-gold">
                Mapa Coroplético Interactivo
              </span>
              <h2 className="font-heading text-lg font-bold text-foreground">
                Densidad Geográfica de Emisión
              </h2>
            </div>
            <span className="text-xs font-bold text-muted-foreground tabular-nums">
              Total Nacional:{" "}
              <strong className="text-gold">
                {totalCertificatesNational.toLocaleString()}
              </strong>
            </span>
          </div>

          <div
            ref={svgContainerRef}
            className="relative w-full max-w-105 aspect-[4/5] flex items-center justify-center"
          >
            <svg
              viewBox="0 0 1000 1000"
              role="group"
              aria-label="Mapa coroplético interactivo de Argentina por provincia"
              className="w-full h-full filter drop-shadow-md"
            >
              {[...provinceShapes]
                .sort((a, b) =>
                  a.id === selectedId ? 1 : b.id === selectedId ? -1 : 0,
                )
                .map((p) => {
                  const bin = getDynamicBinIndex(p.certificates, dynamicBins);
                  const color = CHOROPLETH_COLORS[bin];
                  const isSelected = p.id === selectedId;

                  return (
                    <path
                      key={p.id}
                      d={p.path}
                      aria-label={`${p.name}: ${p.certificates} certificados emitidos`}
                      tabIndex={0}
                      className={cn(
                        "cursor-pointer transition-colors duration-200 outline-none",
                        isSelected
                          ? "filter drop-shadow-[0_0_8px_rgba(255,255,255,0.7)]"
                          : "hover:brightness-125 hover:stroke-white/50",
                      )}
                      fill={color.fill}
                      stroke={isSelected ? "#ffffff" : color.stroke}
                      strokeWidth={isSelected ? 3 : 1}
                      style={{
                        strokeLinecap: "round",
                        strokeLinejoin: "round",
                        vectorEffect: "non-scaling-stroke",
                      }}
                      onClick={() => setSelectedId(p.id)}
                      onMouseEnter={(e) => {
                        if (!svgContainerRef.current) return;
                        const rect =
                          svgContainerRef.current.getBoundingClientRect();
                        setHoveredProvince({
                          id: p.id,
                          name: p.name,
                          certificates: p.certificates,
                          x: e.clientX - rect.left,
                          y: e.clientY - rect.top,
                        });
                      }}
                      onMouseMove={(e) => {
                        if (!svgContainerRef.current) return;
                        const rect =
                          svgContainerRef.current.getBoundingClientRect();
                        setHoveredProvince((prev) =>
                          prev
                            ? {
                                ...prev,
                                x: e.clientX - rect.left,
                                y: e.clientY - rect.top,
                              }
                            : null,
                        );
                      }}
                      onMouseLeave={() => setHoveredProvince(null)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ")
                          setSelectedId(p.id);
                      }}
                    />
                  );
                })}
            </svg>

            {hoveredProvince && (
              <div
                className="pointer-events-none absolute z-50 -translate-x-1/2 -translate-y-full rounded-xl border border-gold/40 bg-zinc-950/95 px-3 py-2 text-center text-xs shadow-2xl backdrop-blur-md"
                style={{
                  left: hoveredProvince.x,
                  top: hoveredProvince.y - 15,
                }}
              >
                <p className="font-bold text-foreground">
                  {hoveredProvince.name}
                </p>
                <p className="text-[11px] font-semibold text-gold mt-0.5">
                  {hoveredProvince.certificates} certificados
                </p>
              </div>
            )}
          </div>

          <div className="mt-8 w-full border-t border-border/60 pt-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                Escala de Densidad
              </span>
              <span className="text-[10px] font-semibold text-muted-foreground">
                Certificados Emitidos
              </span>
            </div>

            <div className="w-full overflow-hidden rounded-full border border-white/20 shadow-md">
              <svg
                className="h-4 w-full block"
                viewBox="0 0 600 16"
                preserveAspectRatio="none"
              >
                {CHOROPLETH_COLORS.map((c, i) => (
                  <rect
                    key={c.label + i}
                    x={i * 100}
                    y="0"
                    width="100"
                    height="16"
                    fill={c.fill}
                  />
                ))}
              </svg>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 pt-1">
              {CHOROPLETH_COLORS.map((c, i) => {
                const label = dynamicBins[i]?.label ?? c.label;
                return (
                  <div
                    key={label + i}
                    className="flex flex-col items-center justify-center rounded-xl border border-white/10 bg-white/2 p-2 shadow-xs transition-colors hover:border-white/20"
                  >
                    <div className="flex items-center gap-1.5">
                      <svg className="h-3.5 w-3.5 shrink-0" viewBox="0 0 16 16">
                        <circle
                          cx="8"
                          cy="8"
                          r="6"
                          fill={c.fill}
                          stroke="rgba(255, 255, 255, 0.4)"
                          strokeWidth="1.5"
                        />
                      </svg>
                      <span className="text-[11px] font-bold text-foreground tabular-nums">
                        {label}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-3xl border border-gold/40 bg-card/90 p-6 sm:p-8 shadow-xl backdrop-blur-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-gold">
                <MapPin className="h-5 w-5" />
                <span className="font-heading text-xs font-black uppercase tracking-widest">
                  Provincia Seleccionada
                </span>
              </div>
              <span className="rounded-full bg-gold/10 border border-gold/30 px-3 py-1 text-xs font-bold text-gold">
                {(
                  (selected.certificates / totalCertificatesNational) *
                  100
                ).toFixed(1)}
                % del total
              </span>
            </div>

            <div>
              <h3 className="font-heading text-3xl font-extrabold text-foreground">
                {selected.name}
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Total de{" "}
                <span className="font-heading text-xl font-bold tabular-nums text-gold">
                  {selected.certificates}
                </span>{" "}
                piezas encapsuladas y registradas en esta jurisdicción.
              </p>
            </div>
          </div>

          <div className="rounded-3xl border border-border/80 bg-card/60 p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between border-b border-border/60 pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald" />
                <h4 className="font-heading text-base font-bold text-foreground">
                  Certificados en {selected.name}
                </h4>
              </div>
            </div>

            <div className="space-y-3">
              {provinceCertificates
                .slice(
                  (currentPage - 1) * itemsPerPage,
                  currentPage * itemsPerPage,
                )
                .map(({ cert, report, card, set, game }) => (
                  <div
                    key={cert.id + cert.number}
                    className="flex items-center justify-between gap-4 rounded-xl border border-border/50 bg-background/50 p-3 shadow-sm transition-colors hover:bg-muted/10 hover:border-border"
                  >
                    <div className="flex flex-col gap-0.5 overflow-hidden">
                      <div className="flex items-center gap-2">
                        <span className="font-heading text-xs font-bold text-foreground">
                          #{cert.number}
                        </span>
                        <span className="text-[10px] font-semibold text-muted-foreground">
                          {cert.issuedAt}
                        </span>
                      </div>
                      <span className="text-xs font-semibold text-foreground truncate">
                        {card?.name ?? "Carta Coleccionable Oficial"}
                      </span>
                      <span className="text-[10px] text-muted-foreground truncate">
                        {game?.name ?? "TCG"} · {set?.name ?? "Edición Oficial"}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      {report && (
                        <div className="flex flex-col items-end">
                          <span className="text-[8px] font-bold uppercase tracking-widest text-muted-foreground">
                            Grado
                          </span>
                          <span className="font-heading text-sm font-black text-gold">
                            {report.grade ?? 10}
                            {report.grade >= 10 ? " ★" : ""}
                          </span>
                        </div>
                      )}
                      <Link
                        href={`/report/${cert.number}`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-border/50 bg-background text-muted-foreground transition-colors hover:bg-gold hover:text-gold-foreground hover:border-gold"
                        title="Ver Certificado"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                ))}
            </div>

            {provinceCertificates.length > itemsPerPage && (
              <div className="flex items-center justify-center gap-4 pt-4 border-t border-border/40">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="text-xs font-semibold text-muted-foreground hover:text-foreground disabled:opacity-50"
                >
                  Anterior
                </button>
                <span className="text-xs font-medium text-muted-foreground">
                  Página {currentPage} de{" "}
                  {Math.ceil(provinceCertificates.length / itemsPerPage)}
                </span>
                <button
                  onClick={() =>
                    setCurrentPage((p) =>
                      Math.min(
                        Math.ceil(provinceCertificates.length / itemsPerPage),
                        p + 1,
                      ),
                    )
                  }
                  disabled={
                    currentPage >=
                    Math.ceil(provinceCertificates.length / itemsPerPage)
                  }
                  className="text-xs font-semibold text-muted-foreground hover:text-foreground disabled:opacity-50"
                >
                  Siguiente
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
