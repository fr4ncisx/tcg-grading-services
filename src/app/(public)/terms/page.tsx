import Link from "next/link";
import { Scale, AlertTriangle, Clock } from "lucide-react";
import { SUPPORT_EMAIL } from "@/lib/data/site-config";

export const metadata = {
  title: "Términos y Condiciones de Servicio",
  description:
    "Términos generales de uso, condiciones de contratación de servicios de certificación, derechos y obligaciones en Royal Mint Certification.",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="border-b border-border/80 pb-8">
        <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gold">
          <Scale className="h-3.5 w-3.5" />
          <span>Marco Contractual Oficial</span>
        </div>
        <h1 className="mt-4 text-3xl sm:text-4xl font-bold font-heading tracking-tight text-foreground">
          Términos y Condiciones de Servicio
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Última actualización: septiembre de 2026. Aplicable a todas las
          órdenes y servicios de Royal Mint Certification.
        </p>
      </div>

      <div className="mt-10 space-y-10 text-sm leading-relaxed text-muted-foreground">
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-foreground">
            1. Aceptación de los Términos y Ámbito de Aplicación
          </h2>
          <p>
            Al registrarse en la plataforma, solicitar cotizaciones, enviar
            piezas físicas o contratar los servicios de autenticación técnica de{" "}
            <strong>Royal Mint Certification</strong> (en adelante, «la
            Empresa»), el usuario (en adelante, «el Cliente») declara ser mayor
            de 18 años, contar con capacidad legal plena y aceptar sin reservas
            los presentes Términos y Condiciones.
          </p>
          <p>
            Estos términos rigen la autenticación técnica, análisis
            microscópico, catalogación, emisión de certificados y sellado óptico
            en graded cases de cartas coleccionables (TCG, tarjetas deportivas y
            cromos).
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-foreground">
            2. Naturaleza del Reporte Técnico de Graduación y Escala de
            Calificación
          </h2>
          <p>
            La graduación y autenticación emitidas por Royal Mint Certification
            constituyen un{" "}
            <strong>reporte técnico profesional e independiente</strong> basado
            en el estado físico objetivo de la pieza al momento exacto de su
            inspección técnica.
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Independencia técnica:</strong> El grado asignado (desde
              1.0 Poor hasta 10 Royal Pristine con 5 subgrados técnicos) y los
              códigos de errores de manufactura son determinados por evaluadores
              certificados bajo aumento óptico e instrumental de precisión.
            </li>
            <li>
              <strong>No vinculación financiera:</strong> La certificación
              técnica no constituye una tasación comercial vinculante ni una
              garantía de revalorización patrimonial en el mercado secundario.
            </li>
            <li>
              <strong>Inmutabilidad del certificado:</strong> Una vez emitido el
              reporte técnico y sellado el graded case, el grado es final e
              inalterable en la base de datos pública.
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-foreground">
            3. Tarifas, Plazos de Pago y Cancelación Automática
          </h2>
          <p>
            Las tarifas por servicio de certificación se expresan en pesos
            argentinos (ARS) e incluyen la inspección técnica, 5 subgrados,
            emisión de reporte oficial y graded case de acrílico óptico con
            filtro UV.
          </p>
          <div className="rounded-xl border border-gold/30 bg-gold/5 p-4 text-foreground flex gap-3 items-start">
            <Clock className="h-5 w-5 shrink-0 text-gold mt-0.5" />
            <div className="space-y-1 text-xs">
              <strong className="text-gold uppercase tracking-wider block">
                Plazo Límite de Pago Estricto (48 horas hábiles):
              </strong>
              <p className="text-muted-foreground leading-relaxed">
                Toda orden de certificación creada en la plataforma con método
                de transferencia bancaria dispone de una tolerancia máxima de{" "}
                <strong>48 horas hábiles</strong> para acreditar el pago y subir
                el comprobante respectivo. Vencido dicho plazo sin acreditación,
                la solicitud queda <strong>automáticamente cancelada</strong>{" "}
                para liberar la reserva de graded cases. Asimismo, cada usuario
                puede mantener activa un máximo de 1 orden de transferencia
                pendiente de confirmación de forma concurrente.
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-foreground">
            4. Plazos Operativos y Cómputo de Turnaround
          </h2>
          <p>
            Los plazos de retorno expresados en días hábiles se computan a
            partir de la recepción física efectiva del paquete en las
            instalaciones del laboratorio y la validación técnica del lote.
          </p>
          <p>
            Dichos plazos son estimativos y pueden experimentar extensiones
            extraordinarias ante inspecciones técnicas complejas, espectrometría
            de tintas o picos estacionales de demanda.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-foreground">
            5. Deslinde de Responsabilidad Postal
          </h2>
          <p>
            El valor declarado por el cliente durante el asistente de nueva
            solicitud se utiliza exclusivamente como referencia para la
            asignación del nivel de servicio y graduación adecuada.
          </p>
          <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-5 space-y-2">
            <div className="flex items-center gap-2 text-destructive font-bold text-sm">
              <AlertTriangle className="h-5 w-5" />
              <span>Deslinde de Responsabilidad Postal:</span>
            </div>
            <p className="text-xs text-foreground/90 leading-relaxed">
              Royal Mint Certification{" "}
              <strong>
                NO asume responsabilidad patrimonial, civil ni comercial
              </strong>{" "}
              por pérdidas, extravíos, hurtos, robos, siniestros, roturas
              mecánicas o retrasos imputables a empresas de logística o correo
              postal (Correo Argentino, OCA, Andreani u otros operadores){" "}
              <strong>
                ni en el trayecto de envío hacia el laboratorio ni en el
                despacho de retorno hacia el domicilio del cliente
              </strong>
              .
            </p>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Es entera potestad y responsabilidad del cliente asegurar sus
              piezas con la transportista seleccionada o embalarlas de
              conformidad con nuestra Guía Oficial de Embalaje Seguro.
            </p>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-foreground">
            6. Tratamiento de Cartas No Auténticas y Alteradas
          </h2>
          <p>
            Toda pieza que ingresa a la mesa de graduación es sometida a un
            control microscópico y espectrométrico de autenticidad.
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Cartas Falsificadas / Reproducciones:</strong> No serán
              encapsuladas ni recibirán certificado numérico. Se emitirá reporte
              técnico de rechazo y la tarifa de servicio será retenida
              íntegramente en concepto de honorarios por el tiempo técnico
              insumido en la verificación.
            </li>
            <li>
              <strong>Cartas Alteradas:</strong> Piezas originales modificadas
              artificialmente (recortes perimetrales, re-tintado químico,
              prensado) serán encapsuladas bajo etiqueta Crown Crimson
              documentando la alteración.
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-foreground">
            7. Garantía Mecánica del Graded Case
          </h2>
          <p>
            La Empresa otorga una <strong>garantía de 30 días corridos</strong>{" "}
            sobre la integridad mecánica del sellado ultrasónico del graded case
            frente a defectos atribuibles exclusivamente al ensamblado de
            fábrica.
          </p>
          <p>
            Esta garantía no cubre caídas, rayaduras externas posteriores a la
            recepción, apertura forzada, manipulación mecánica ni exposición a
            solventes químicos o calor térmico excesivo.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-foreground">
            8. Propiedad Intelectual y Registro Numismático
          </h2>
          <p>
            Todas las fotografías en alta resolución, escaneos microscópicos y
            mapeos de micro-imperfecciones generados durante la evaluación
            técnica son propiedad intelectual exclusiva de Royal Mint
            Certification, la cual podrá utilizarlos con fines de verificación
            pública, archivo oficial y divulgación técnica.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-foreground">
            9. Jurisdicción y Contacto Legal
          </h2>
          <p>
            Para cualquier divergencia derivada de la interpretación o ejecución
            de estos términos, las partes se someten a la legislación argentina
            y a la jurisdicción de los Tribunales Ordinarios en lo Comercial de
            la Ciudad Autónoma de Buenos Aires.
          </p>
          <p>
            Canal oficial de contacto:{" "}
            <Link
              href="/contact"
              className="text-gold hover:underline font-semibold"
            >
              Mesa de Entrada y Contacto
            </Link>{" "}
            o vía correo a{" "}
            <span className="font-mono text-foreground font-semibold">
              {SUPPORT_EMAIL}
            </span>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
