import Link from "next/link";
import { notFound } from "next/navigation";
import { StatusBadge } from "@/components/ui/status-badge";
import { UploadCloud, AlertCircle, ArrowLeft } from "lucide-react";
import { requireSession } from "@/lib/auth/dal";
import {
  effectiveStatus,
  paymentStatusLabels,
  paymentMethodLabels,
} from "@/lib/data/status";
import { services, requests } from "@/lib/data/mocks";
import {
  paymentForRequest,
  requestFor,
  requestVisibleSync,
} from "@/lib/data/store";
import { cards } from "@/lib/data/catalog";
import { formatARS, formatDate } from "@/lib/data/format";
import { StatusTimeline } from "@/components/app/status-timeline";
import { BatchGradingProgress } from "@/components/app/batch-grading-progress";
import { ClientRequestActions } from "@/components/app/client-request-actions";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  return {
    title: `Solicitud #${id}`,
  };
}

export default async function RequestDetailPage({ params }: Props) {
  const session = await requireSession();
  const { id } = await params;
  if (!requestVisibleSync(session.uid, id)) notFound();
  const request =
    (await requestFor(session.uid, id)) ??
    requests.find((s) => s.id === id && s.userId === session.uid);
  if (!request) notFound();
  const service = services.find((sv) => sv.id === request.serviceId);
  if (!service) notFound();
  const payment = await paymentForRequest(request.id);
  const totalCards = request.items.reduce((acc, i) => acc + i.quantity, 0);
  const status = effectiveStatus(request);
  return (
    <div>
      <Link
        href="/dashboard/requests"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
        Volver a Mis solicitudes
      </Link>
      <div className="mt-2 flex flex-wrap items-baseline justify-between gap-3">
        <h1 className="text-h1 font-semibold tracking-tight">
          <span className="font-heading font-bold tabular-nums">
            {request.trackingNumber}
          </span>
        </h1>
        <StatusBadge status={status} size="lg" />
      </div>

      <ClientRequestActions
        requestId={request.id}
        status={status}
        paymentMethod={request.paymentMethod}
        createdAt={request.createdAt}
      />

      {session.role === "admin" && (
        <div className="mt-6 rounded-xl border border-primary/20 bg-primary/5 p-4 flex flex-wrap items-center justify-between gap-4 shadow-xs">
          <div>
            <p className="text-sm font-semibold text-primary">
              Panel de Control (Admin)
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Acciones gerenciales sobre esta solicitud.
            </p>
          </div>
          <button className="flex items-center gap-2 rounded-md bg-background border border-border px-4 py-2 text-sm font-medium shadow-xs hover:bg-muted">
            Ofrecer descuento por demora
          </button>
        </div>
      )}
      {request.paymentMethod === "transfer" && !request.receiptUrl && (
        <div className="mt-6 rounded-xl border border-destructive/20 bg-destructive/5 p-4 flex items-center justify-between shadow-xs">
          <div className="flex gap-3">
            <AlertCircle className="text-destructive h-5 w-5 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-destructive">
                Falta comprobante de pago
              </p>
              <p className="text-xs text-destructive/80 mt-1">
                Aún no hemos recibido el comprobante de tu transferencia
                bancaria. Sube el comprobante para que podamos confirmar tu pago
                y comenzar el proceso.
              </p>
            </div>
          </div>
          <button className="flex items-center gap-2 rounded-md bg-destructive px-4 py-2 text-sm font-medium text-destructive-foreground hover:bg-destructive/90 shrink-0 shadow-xs">
            <UploadCloud className="h-4 w-4" />
            Subir
          </button>
        </div>
      )}
      <section
        aria-labelledby="timeline"
        className="mt-8 rounded-xl border border-border bg-card p-6 shadow-sm"
      >
        <h2 id="timeline" className="font-semibold">
          Estado de la solicitud
        </h2>
        <div className="mt-4">
          <StatusTimeline
            status={status}
            estimatedDate={request.estimatedDate}
          />
        </div>
        {request.carrier && request.trackingCode && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-muted/50 px-4 py-3">
            <div className="flex items-center gap-2 text-sm">
              <span className="font-semibold text-foreground">
                {request.carrier}
              </span>
              <span className="text-muted-foreground">
                Código de seguimiento:
              </span>
              <span className="font-heading font-bold tabular-nums text-foreground">
                {request.trackingCode}
              </span>
            </div>
            <a
              href={request.trackingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-md border border-border bg-background px-3 py-1.5 text-sm font-semibold shadow-sm hover:bg-muted"
            >
              Seguir en el sitio del correo
            </a>
          </div>
        )}
        {status === "shipped" && (
          <p className="mt-3 text-xs text-muted-foreground">
            El resultado del grading se revelará cuando el correo confirme la
            entrega del paquete.
          </p>
        )}
        {status === "authentication_failed" && (
          <div className="mt-5 rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
            <strong>Atención:</strong> Hemos detectado inconsistencias en la
            autenticidad de la carta enviada (Posible Falsificación o Alteración
            Post-fábrica). Según nuestra política, el grading no se ha
            completado, pero los honorarios del servicio se aplican. La carta
            será devuelta.
          </div>
        )}
      </section>
      <div className="mt-6">
        <BatchGradingProgress request={request} />
      </div>
      <section
        aria-labelledby="cartas"
        className="mt-6 rounded-xl border border-border bg-card p-6"
      >
        <div className="flex items-baseline justify-between">
          <h2 id="cartas" className="font-semibold">
            Cartas incluidas
          </h2>
          <span className="text-sm text-muted-foreground">
            {totalCards} carta{totalCards !== 1 ? "s" : ""}
          </span>
        </div>
        <ul className="mt-4 space-y-3">
          {request.items.map((i) => {
            const card = cards.find((t) => t.id === i.cardId);
            return (
              <li
                key={i.id}
                className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3 text-sm last:border-0 last:pb-0"
              >
                <div>
                  <p className="font-medium">
                    {card?.name}{" "}
                    <span className="text-muted-foreground">
                      #{card?.number}
                    </span>
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    × {i.quantity}
                  </p>
                </div>
                <span className="font-heading font-semibold tabular-nums">
                  {formatARS(service.pricePerCard * i.quantity)}
                </span>
              </li>
            );
          })}
        </ul>
      </section>
      <section
        aria-labelledby="costos"
        className="mt-6 rounded-xl border border-border bg-card p-6"
      >
        <div className="flex items-baseline justify-between">
          <h2 id="costos" className="font-semibold">
            Costos
          </h2>
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Tarifa plana
          </span>
        </div>
        <dl className="mt-4 space-y-1.5 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted-foreground">
              Servicio ({service?.name})
            </dt>
            <dd className="font-heading font-semibold tabular-nums">
              {formatARS(request.subtotal)}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Envío</dt>
            <dd className="font-heading font-semibold tabular-nums">
              {formatARS(request.shippingCost)}
            </dd>
          </div>
          <div className="flex justify-between border-t border-border pt-2 font-semibold">
            <dt>Total</dt>
            <dd className="font-heading font-bold tabular-nums">
              {formatARS(request.total)}
            </dd>
          </div>
        </dl>
        {payment && (
          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-muted-foreground pt-2 border-t border-border/50">
            <span className="inline-flex items-center rounded bg-muted px-2 py-0.5 font-medium text-foreground">
              Pago {paymentStatusLabels[payment.status] ?? payment.status}
            </span>
            <span className="inline-flex items-center rounded bg-muted px-2 py-0.5 font-medium text-foreground">
              {paymentMethodLabels[payment.method] ?? payment.method}
            </span>
            <span className="font-semibold text-foreground">
              {formatARS(payment.amount)}
            </span>
            <span>({formatDate(payment.date)})</span>
          </div>
        )}
      </section>
    </div>
  );
}
