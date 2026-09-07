import Link from "next/link";
import {
  Plus,
  ArrowRight,
  ShieldCheck,
  Clock,
  CheckCircle2,
  FileText,
  ChevronRight,
} from "lucide-react";
import { requireSession } from "@/lib/auth/dal";
import {
  evaluateAndTriggerLoyaltyRewards,
  requestsFor,
} from "@/lib/data/store";
import { services } from "@/lib/data/mocks";
import { effectiveStatus } from "@/lib/data/status";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatARS, formatDate } from "@/lib/data/format";

export const metadata = {
  title: "Panel Principal",
};

export default async function DashboardPage() {
  const session = await requireSession();
  await evaluateAndTriggerLoyaltyRewards(session.uid);
  const myRequests = await requestsFor(session.uid);

  const activeRequests = myRequests.filter(
    (s) => effectiveStatus(s) !== "delivered" && s.status !== "cancelled",
  );
  const completedRequests = myRequests.filter(
    (s) => effectiveStatus(s) === "delivered",
  );

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/8">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Panel Principal
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Monitoreo en vivo de órdenes de graduación, certificados emitidos y
            piezas en colección.
          </p>
        </div>

        <Link
          href="/dashboard/new"
          className="inline-flex h-9 items-center gap-2 rounded-xl bg-gold px-4 text-xs font-bold text-gold-foreground hover:bg-gold/90 transition-all shadow-xs shrink-0 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Nueva Solicitud</span>
        </Link>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/8 bg-card/60 p-4 space-y-1 hover:border-white/8 transition-all shadow-xs">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5 font-medium">
              <Clock className="h-3.5 w-3.5 text-gold" />
              En Laboratorio
            </span>
            <span className="text-[10px] font-bold text-gold bg-gold/10 px-1.5 py-0.5 rounded border border-gold/20">
              Activas
            </span>
          </div>
          <p className="font-heading text-2xl sm:text-3xl font-black text-foreground tabular-nums">
            {activeRequests.length}
          </p>
        </div>

        <div className="rounded-2xl border border-white/8 bg-card/60 p-4 space-y-1 hover:border-white/8 transition-all shadow-xs">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5 font-medium">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald" />
              Certificados Emitidos
            </span>
            <span className="text-[10px] font-bold text-emerald bg-emerald/10 px-1.5 py-0.5 rounded border border-emerald/20">
              Inmutables
            </span>
          </div>
          <p className="font-heading text-2xl sm:text-3xl font-black text-emerald tabular-nums">
            {completedRequests.length}
          </p>
        </div>

        <div className="rounded-2xl border border-white/8 bg-card/60 p-4 space-y-1 hover:border-white/8 transition-all shadow-xs">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5 font-medium">
              <ShieldCheck className="h-3.5 w-3.5 text-muted-foreground" />
              Total Registros
            </span>
          </div>
          <p className="font-heading text-2xl sm:text-3xl font-black text-foreground tabular-nums">
            {myRequests.length}
          </p>
        </div>
      </div>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-sm font-bold uppercase tracking-wider text-foreground">
            Solicitudes en Curso
          </h2>
          <Link
            href="/dashboard/requests"
            className="text-xs text-gold hover:underline flex items-center gap-1 font-semibold"
          >
            <span>Ver historial completo</span>
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        {myRequests.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/10 p-8 text-center space-y-3 bg-white/2">
            <p className="text-xs font-medium text-muted-foreground">
              Aún no tienes solicitudes de graduación en curso.
            </p>
            <Link
              href="/dashboard/new"
              className="inline-flex h-8.5 items-center gap-1.5 rounded-xl bg-gold/15 text-gold border border-gold/30 px-3.5 text-xs font-bold hover:bg-gold/25 transition-all"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Enviar mis primeras cartas</span>
            </Link>
          </div>
        ) : (
          <div className="rounded-2xl border border-white/8 bg-card/70 overflow-hidden divide-y divide-white/6 shadow-xs">
            {myRequests.slice(0, 5).map((req) => {
              const service = services.find((s) => s.id === req.serviceId);
              const status = effectiveStatus(req);

              return (
                <Link
                  key={req.id}
                  href={`/dashboard/requests/${req.id}`}
                  className="flex items-center justify-between p-3.5 hover:bg-white/2 transition-colors group cursor-pointer"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="h-8 w-8 rounded-lg bg-white/2 border border-white/8 flex items-center justify-center text-muted-foreground group-hover:text-gold group-hover:border-gold/30 transition-colors shrink-0">
                      <FileText className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-foreground">
                          #{req.id.slice(-6).toUpperCase()}
                        </span>
                        <span className="text-xs text-muted-foreground truncate">
                          {service?.name ?? "Servicio Oficial"}
                        </span>
                      </div>
                      <p className="text-[11px] text-muted-foreground/70">
                        {req.items?.length ?? req.cardEntries?.length ?? 1}{" "}
                        cartas · {formatDate(req.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <StatusBadge status={status} size="sm" />
                    <span className="font-mono text-xs font-bold text-foreground hidden sm:inline-block tabular-nums">
                      {formatARS(req.total)}
                    </span>
                    <ChevronRight className="h-4 w-4 text-muted-foreground/50 group-hover:text-foreground group-hover:translate-x-0.5 transition-all" />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
