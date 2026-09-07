import Link from "next/link";
import { cn } from "@/lib/utils";
import { ShieldCheck, Sparkles, TrendingUp, Award, Filter } from "lucide-react";
import { requireSession } from "@/lib/auth/dal";
import { isScoreRevealed } from "@/lib/data/status";
import { certificates, gradingReports, requests } from "@/lib/data/mocks";
import { requestsFor } from "@/lib/data/store";
import { games, sets, cards } from "@/lib/data/catalog";
import { formatARS } from "@/lib/data/format";
import { Pagination } from "@/components/ui/pagination";
import { getCrownLabelDetails } from "@/lib/data/scale";
import {
  VaultInspectionGallery,
  type VaultPieceItem,
} from "@/components/grading/vault-inspection-modal";

export const metadata = { title: "Mi Colección" };

interface CollectionSearchParams {
  game?: string;
  label?: string;
  q?: string;
  page?: string;
}

export default async function CollectionPage(props: {
  searchParams?: Promise<CollectionSearchParams>;
}) {
  const session = await requireSession();
  const searchParams: CollectionSearchParams = props.searchParams
    ? await props.searchParams
    : {};
  const currentGame = searchParams.game || "todos";
  const currentLabel = searchParams.label || "todos";
  const currentQuery = (searchParams.q || "").toLowerCase().trim();
  const page = Number(searchParams.page) || 1;
  const limit = 12;

  const myRequests = [...requests, ...(await requestsFor(session.uid))].filter(
    (s) => s.userId === session.uid,
  );
  const requestIds = new Set(myRequests.map((s) => s.id));
  const delivered = (reqId: string) => {
    const r = myRequests.find((x) => x.id === reqId);
    return r ? isScoreRevealed(r) : false;
  };

  const myReports = gradingReports
    .filter((r) => requestIds.has(r.requestId))
    .sort((a, b) => b.gradedAt.localeCompare(a.gradedAt));

  const totalValuation = myReports.reduce((acc, report) => {
    if (!delivered(report.requestId)) return acc;
    const request = myRequests.find((req) => req.id === report.requestId);
    const requestItem = request?.items.find(
      (item) => item.cardId === report.cardId,
    );
    const expectedGradeNum = Number(requestItem?.expectedGrade ?? "10");
    const diff = report.grade - expectedGradeNum;
    const baseValue = 100000;
    let multiplier = 1.0;
    if (diff > 0) multiplier = 1.5;
    else if (diff < 0) multiplier = 0.5;
    return acc + baseValue * multiplier;
  }, 0);

  const pristine10Count = myReports.filter(
    (r) => r.grade === 10 && delivered(r.requestId),
  ).length;

  const gameBySet = new Map(
    sets.map((s) => [s.id, games.find((j) => j.id === s.gameId)?.name]),
  );

  const setById = new Map(sets.map((s) => [s.id, s.name]));

  const uniqueGames = new Set<string>();
  myReports.forEach((r) => {
    const card = cards.find((c) => c.id === r.cardId);
    if (card) {
      const g = gameBySet.get(card.setId);
      if (g) uniqueGames.add(g);
    }
  });

  const filteredReports = myReports.filter((r) => {
    const card = cards.find((c) => c.id === r.cardId);
    if (!card) return false;

    if (currentGame !== "todos" && gameBySet.get(card.setId) !== currentGame) {
      return false;
    }

    if (currentLabel !== "todos") {
      const crownDetails = getCrownLabelDetails(r.grade, {
        isElite: r.grade === 10,
        anomalyCode: r.anomalyCode,
        isAuthenticOnly: r.isAuthenticOnly,
        isAltered: r.isAltered,
      });
      if (
        crownDetails.labelType !== currentLabel &&
        !(currentLabel === "emerald" && crownDetails.labelType === "amber")
      )
        return false;
    }

    if (currentQuery) {
      const matchName = card.name.toLowerCase().includes(currentQuery);
      const matchNumber = card.number.toLowerCase().includes(currentQuery);
      const matchRarity = card.rarity.toLowerCase().includes(currentQuery);
      if (!matchName && !matchNumber && !matchRarity) return false;
    }

    return true;
  });

  const totalItems = filteredReports.length;
  const totalPages = Math.ceil(totalItems / limit);
  const paginatedReports = filteredReports.slice(
    (page - 1) * limit,
    page * limit,
  );

  const vaultItems = paginatedReports.reduce<VaultPieceItem[]>(
    (acc, report) => {
      const card = cards.find((c) => c.id === report.cardId);
      if (!card) return acc;
      const cert = certificates.find((c) => c.reportId === report.id);
      const isRevealed = delivered(report.requestId);
      acc.push({
        report,
        card,
        setName: setById.get(card.setId) ?? "Set",
        certificate: cert,
        revealed: isRevealed,
      });
      return acc;
    },
    [],
  );

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col justify-between gap-4 border-b border-border/80 pb-6 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gold mb-1">
            <Award className="h-3.5 w-3.5" />
            <span>Colección de Activos</span>
          </div>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Mi Colección de Coleccionables
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Gestión y seguimiento patrimonial de tus cartas autenticadas y
            encapsuladas por Royal Mint Certification.
          </p>
        </div>
        <Link
          href="/dashboard/new"
          className="inline-flex h-10 items-center justify-center rounded-xl bg-gold px-5 text-xs font-bold text-gold-foreground hover:scale-[1.02] transition-all hover:bg-amber-600"
        >
          + Certificar Nueva Pieza
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border/80 bg-background/80 p-5 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-muted-foreground text-xs ">
            <span>Valuación Total Estimada</span>
            <TrendingUp className="h-4 w-4 text-emerald" aria-hidden="true" />
          </div>
          <p className="font-heading text-3xl font-black text-foreground tabular-nums">
            {formatARS(totalValuation)}
          </p>
          <p className="text-[11px] text-muted-foreground ">
            Basada en subastas y valor histórico
          </p>
        </div>

        <div className="rounded-2xl border border-border/80 bg-background/80 p-5 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-muted-foreground text-xs ">
            <span>Piezas Certificadas</span>
            <ShieldCheck
              className="h-4 w-4 text-muted-foreground"
              aria-hidden="true"
            />
          </div>
          <p className="font-heading text-3xl font-black text-foreground tabular-nums">
            {myReports.filter((r) => delivered(r.requestId)).length}
          </p>
          <p className="text-[11px] text-muted-foreground ">
            Con certificado inmutable y slab sellado
          </p>
        </div>

        <div className="rounded-2xl border border-gold/30 bg-amber-950/20 p-5 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-gold/90 text-xs ">
            <span>Piezas 10 Royal Pristine (R★)</span>
            <Sparkles className="h-4 w-4 text-gold" aria-hidden="true" />
          </div>
          <p className="font-heading text-3xl font-black text-gold tabular-nums">
            {pristine10Count}
          </p>
          <p className="text-[11px] text-muted-foreground ">
            Galardón Crown Gold de honor
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-border/80 bg-background/80 p-4 sm:flex-row sm:items-center sm:justify-between text-xs ">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-muted-foreground font-bold flex items-center gap-1.5 mr-1">
            <Filter className="h-3.5 w-3.5 text-gold" />
            <span>Juego:</span>
          </span>
          <Link
            href={(() => {
              const p = new URLSearchParams();
              p.set("game", "todos");
              if (currentLabel !== "todos") p.set("label", currentLabel);
              return `/dashboard/collection?${p.toString()}`;
            })()}
            className={cn(
              "rounded-lg px-3 py-1.5 transition-colors",
              currentGame === "todos"
                ? "bg-gold text-gold-foreground font-bold"
                : "bg-card text-muted-foreground hover:text-foreground",
            )}
          >
            Todos
          </Link>
          {Array.from(uniqueGames).map((g) => (
            <Link
              key={g}
              href={(() => {
                const p = new URLSearchParams();
                p.set("game", g);
                if (currentLabel !== "todos") p.set("label", currentLabel);
                return `/dashboard/collection?${p.toString()}`;
              })()}
              className={cn(
                "rounded-lg px-3 py-1.5 transition-colors",
                currentGame === g
                  ? "bg-gold text-gold-foreground font-bold"
                  : "bg-card text-muted-foreground hover:text-foreground",
              )}
            >
              {g}
            </Link>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-muted-foreground font-bold mr-1">
            Etiqueta:
          </span>
          {[
            { id: "todos", label: "Todas" },
            { id: "gold", label: "Crown Gold" },
            { id: "obsidian", label: "Obsidian" },
            { id: "amber", label: "Crown Amber" },
          ].map((l) => (
            <Link
              key={l.id}
              href={(() => {
                const p = new URLSearchParams();
                p.set("label", l.id);
                if (currentGame !== "todos") p.set("game", currentGame);
                return `/dashboard/collection?${p.toString()}`;
              })()}
              className={cn(
                "rounded-lg px-2.5 py-1 text-[11px] transition-colors",
                currentLabel === l.id ||
                  (l.id === "amber" && currentLabel === "emerald")
                  ? "bg-gold/20 border border-gold/50 text-gold font-bold"
                  : "bg-card text-muted-foreground hover:text-foreground",
              )}
            >
              {l.label}
            </Link>
          ))}
        </div>
      </div>

      {vaultItems.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border/80 bg-background/40 p-12 text-center space-y-3">
          <ShieldCheck
            className="mx-auto h-10 w-10 text-muted-foreground"
            aria-hidden="true"
          />
          <h3 className="font-heading text-base font-bold text-foreground">
            No se encontraron piezas con los filtros seleccionados
          </h3>
          <p className="text-xs text-muted-foreground max-w-sm mx-auto">
            Ajusta los filtros facetados o registra una nueva orden de
            graduación.
          </p>
        </div>
      ) : (
        <VaultInspectionGallery items={vaultItems} />
      )}

      {totalPages > 1 && (
        <div className="pt-4 flex justify-center">
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            createPageUrl={(p) => {
              const sp = new URLSearchParams();
              sp.set("page", p.toString());
              if (currentGame !== "todos") sp.set("game", currentGame);
              if (currentLabel !== "todos") sp.set("label", currentLabel);
              return `/dashboard/collection?${sp.toString()}`;
            }}
          />
        </div>
      )}
    </div>
  );
}
