import Link from "next/link";
import { Award, ArrowRight } from "lucide-react";
import { requireSession } from "@/lib/auth/dal";
import { requestsFor } from "@/lib/data/store";
import { certificates, gradingReports } from "@/lib/data/mocks";
import { cards, sets } from "@/lib/data/catalog";
import { formatDate } from "@/lib/data/format";

export const metadata = {
  title: "Mis Certificados y Fichas Técnicas",
};

export default async function ReportsPage() {
  const session = await requireSession();
  const myRequests = await requestsFor(session.uid);
  const myIds = new Set(myRequests.map((r) => r.id));
  const myReports = gradingReports.filter((rep) => myIds.has(rep.requestId));

  if (myReports.length === 0) {
    return (
      <div className="space-y-4">
        <h1 className="font-heading text-3xl font-extrabold tracking-tight text-foreground">
          Mis Certificados Oficiales
        </h1>
        <div className="rounded-3xl border border-dashed border-border p-12 text-center space-y-3">
          <p className="text-sm font-semibold text-foreground">
            Aún no tienes certificados emitidos
          </p>
          <p className="text-xs text-muted-foreground max-w-sm mx-auto">
            Cuando tus cartas completen la certificación en laboratorio, sus
            dictámenes y números de serie aparecerán en esta sección.
          </p>
          <Link
            href="/dashboard/new"
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-gold px-5 text-xs font-bold text-gold-foreground hover:bg-gold/90 transition-all mt-2"
          >
            Nueva Solicitud
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-gold">
          Colección Numismática
        </span>
        <h1 className="font-heading text-3xl font-extrabold tracking-tight text-foreground mt-0.5">
          Mis Certificados y Fichas Técnicas
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground mt-1">
          Reportes técnicos oficiales y seriales de certificación registrados.
        </p>
      </div>

      <ul className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {myReports.map((r, idx) => {
          const card = cards.find((c) => c.id === r.cardId);
          const set = card ? sets.find((s) => s.id === card.setId) : undefined;
          const cert = certificates.find((c) => c.reportId === r.id);
          const serialNumber =
            cert?.number ?? `84920${String(idx + 1).padStart(3, "0")}`;
          const isPristine = r.grade === 10;

          return (
            <li
              key={r.id}
              className="rounded-3xl border border-border/80 bg-card/60 p-6 space-y-4 hover:border-gold/40 transition-all shadow-md backdrop-blur-xs flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 rounded-full bg-gold/10 border border-gold/30 px-2.5 py-0.5 text-[10px] font-bold text-gold">
                    <Award className="h-3 w-3" />
                    Serial #{serialNumber}
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    {formatDate(r.gradedAt)}
                  </span>
                </div>

                <div>
                  <h2 className="font-heading text-lg font-bold text-foreground">
                    {card?.name ?? "Carta Coleccionable"}
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    {set?.name ?? "Edición Oficial"} · #{card?.number} (
                    {card?.rarity})
                  </p>
                </div>

                <div className="flex items-center gap-4 pt-2 border-t border-border/40">
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-heading text-3xl font-black text-foreground tabular-nums">
                      {isPristine ? "10 ★" : r.grade}
                    </span>
                    <span className="text-xs font-bold text-gold uppercase">
                      {r.gradeName}
                    </span>
                  </div>
                  <span className="text-xs text-muted-foreground tabular-nums">
                    Índice: <strong>{r.zScore}/1000</strong>
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-border/40">
                <Link
                  href={`/dashboard/reports/${r.id}`}
                  className="text-xs font-bold text-foreground hover:text-gold transition-colors"
                >
                  Ver Ficha Interna
                </Link>
                {cert && (
                  <Link
                    href={`/report/${cert.number}`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-gold hover:underline"
                  >
                    <span>Certificado Oficial</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
