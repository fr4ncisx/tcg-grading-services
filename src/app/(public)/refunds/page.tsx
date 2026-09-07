import Link from "next/link";
import {
  RotateCcw,
  AlertOctagon,
  HelpCircle,
  CheckSquare,
  Clock,
  ShieldAlert,
} from "lucide-react";
import { SUPPORT_EMAIL } from "@/lib/data/site-config";

export const metadata = {
  title: "Política de Reembolsos, Cancelaciones y Garantías",
  description:
    "Condiciones de no reembolso de servicios de certificación ejecutados, tratamiento de piezas no auténticas, plazos de pago y garantías de graded cases en Royal Mint Certification.",
};

export default function RefundsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="border-b border-border/80 pb-8">
        <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gold">
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Régimen de Cancelaciones y Garantías</span>
        </div>
        <h1 className="mt-4 text-3xl sm:text-4xl font-bold font-heading tracking-tight text-foreground">
          Política de Reembolsos, Cancelaciones y Garantías
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Condiciones aplicables a la cancelación de órdenes, servicios de
          certificación ejecutados, piezas no auténticas y garantías de sellado
          en Royal Mint Certification.
        </p>
      </div>

      <div className="mt-10 space-y-10 text-sm leading-relaxed text-muted-foreground">
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
            <CheckSquare className="h-4 w-4 text-emerald" />
            <span>1. Servicios de Evaluación y Graduación Iniciados</span>
          </h2>
          <p>
            Dada la naturaleza técnica e individualizada del servicio de
            graduación y autenticación numismática, una vez que el lote de
            piezas físicas es recibido formalmente y se inicia el protocolo de
            inspección microscópica y evaluación óptica,{" "}
            <strong>
              la tarifa del servicio no es reembolsable bajo ningún concepto
            </strong>
            .
          </p>
          <p>
            El cliente abona el tiempo técnico profesional, instrumental óptico
            de precisión, espectrometría y conocimiento especializado del equipo
            evaluador, con total independencia de que el grado numismático final
            coincida o no con sus expectativas subjetivas.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
            <Clock className="h-4 w-4 text-gold" />
            <span>
              2. Plazos de Pago y Cancelación Automática por Vencimiento
            </span>
          </h2>
          <div className="rounded-xl border border-gold/30 bg-gold/5 p-4 space-y-2 text-foreground">
            <p className="font-semibold text-xs uppercase tracking-wider text-gold">
              Ventana de Tolerancia para Transferencias Bancarias:
            </p>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Toda solicitud generada mediante transferencia bancaria dispone de
              una ventana máxima de <strong>48 horas hábiles</strong>{" "}
              (excluyendo sábados, domingos y feriados nacionales) para la
              acreditación del pago y subida del comprobante correspondiente. Si
              transcurrido ese plazo el pago no es verificado, el sistema
              cancela automáticamente la orden y libera de inmediato la reserva
              de graded cases retenida para otros usuarios.
            </p>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
            <AlertOctagon className="h-4 w-4 text-destructive" />
            <span>3. Tratamiento de Cartas Falsificadas o No Auténticas</span>
          </h2>
          <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 space-y-2 text-destructive-foreground">
            <p className="font-semibold text-foreground">
              Inspección de Autenticidad Fallida:
            </p>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Si una pieza sometida a evaluación técnica es identificada como
              una falsificación, reproducción no autorizada o copia pirata,{" "}
              <strong>no será encapsulada</strong>. Se emitirá un reporte
              técnico de rechazo y la tarifa del servicio será retenida
              íntegramente en concepto de honorarios por el tiempo técnico
              insumido en la verificación y espectrometría. La pieza será
              devuelta sin encapsulado óptico.
            </p>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
            <RotateCcw className="h-4 w-4 text-gold" />
            <span>4. Cancelaciones Previas al Envío Físico y Reembolsos</span>
          </h2>
          <p>
            Si el cliente crea una solicitud y realiza el pago, pero decide
            cancelar la orden{" "}
            <strong>antes de despachar las piezas físicas</strong>:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              Dispone de un plazo de <strong>48 horas corridas</strong>{" "}
              posteriores a la acreditación del pago para solicitar la
              cancelación y reembolso directo desde el panel de Mis solicitudes.
            </li>
            <li>
              Al procesarse el reembolso, la orden pasa a estado reembolsada y
              los graded cases reservados se reintegran de forma automática e
              inmediata al stock general vendible.
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
            <HelpCircle className="h-4 w-4 text-primary" />
            <span>5. Garantía Mecánica de Graded Cases</span>
          </h2>
          <p>
            Si un graded case recibido por el cliente presenta defectos
            atribuibles exclusivamente al proceso de sellado ultrasónico (e.g.
            virutas de acrílico internas o soldadura incompleta del perímetro),
            el cliente dispone de <strong>30 días corridos</strong> desde la
            recepción para reportar el caso adjuntando evidencia fotográfica
            nítida.
          </p>
          <p>
            Verificado el defecto de manufactura, Royal Mint Certification
            re-encapsulará la pieza en un nuevo graded case sin costo adicional
            de graduación.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-destructive" />
            <span>6. Deslinde de Responsabilidad Postal</span>
          </h2>
          <p>
            Royal Mint Certification no asume responsabilidad patrimonial por
            siniestros, pérdidas, hurtos o roturas imputables a las empresas de
            transporte postal durante el envío de ida o de retorno. La
            contratación de seguros de transporte corre por cuenta exclusiva del
            cliente con la transportista seleccionada.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-foreground">
            7. Contacto para Solicitudes
          </h2>
          <p>
            Para gestionar consultas o solicitudes, escribinos a{" "}
            <span className="font-mono text-foreground font-semibold">
              {SUPPORT_EMAIL}
            </span>{" "}
            o enviá un mensaje mediante nuestro formulario de{" "}
            <Link
              href="/contact"
              className="text-gold hover:underline font-semibold"
            >
              Contacto
            </Link>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
