import Link from "next/link";
import {
  Sparkles,
  Microscope,
  ShieldAlert,
  Cpu,
  CheckCircle,
} from "lucide-react";

export const metadata = {
  title: "Política de Graduación, Criterios y Deslinde Postal",
  description:
    "Criterios técnicos de graduación, 5 subgrados, errores de manufactura, graded cases y deslinde de responsabilidad postal en Royal Mint Certification.",
};

export default function GradingPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="border-b border-border/80 pb-8">
        <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald">
          <Microscope className="h-3.5 w-3.5" />
          <span>Protocolo Técnico Oficial</span>
        </div>
        <h1 className="mt-4 text-3xl sm:text-4xl font-bold font-heading tracking-tight text-foreground">
          Política de Graduación, Criterios y Deslinde Postal
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Estándares rigurosos de graduación numismática, metodología de
          inspección de los 5 subgrados, graded cases ópticos y cláusulas
          operativas de Royal Mint Certification.
        </p>
      </div>

      <div className="mt-10 space-y-10 text-sm leading-relaxed text-muted-foreground">
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
            <CheckCircle className="h-4 w-4 text-emerald" />
            <span>1. Los 5 Pilares de Inspección Técnica (Subgrados)</span>
          </h2>
          <p>
            Cada pieza que ingresa a la mesa de graduación es sometida a una
            inspección microscópica rigurosa en 5 áreas independientes:
          </p>
          <div className="grid gap-3 sm:grid-cols-2 pt-2">
            <div className="rounded-xl border border-border bg-card p-4 space-y-1">
              <span className="font-bold text-foreground text-xs">
                Centrado
              </span>
              <p className="text-xs text-muted-foreground">
                Medición micrométrica de proporciones izquierda/derecha y
                superior/inferior en anverso y reverso.
              </p>
            </div>
            <div className="rounded-xl border border-border bg-card p-4 space-y-1">
              <span className="font-bold text-foreground text-xs">
                Esquinas
              </span>
              <p className="text-xs text-muted-foreground">
                Inspección de desgaste perimetral, redondeo de corte y
                micro-dobleces bajo luz rasante.
              </p>
            </div>
            <div className="rounded-xl border border-border bg-card p-4 space-y-1">
              <span className="font-bold text-foreground text-xs">Bordes</span>
              <p className="text-xs text-muted-foreground">
                Evaluación de desprendimiento de fibra, astillado de corte y
                micro-dentados mecánicos.
              </p>
            </div>
            <div className="rounded-xl border border-border bg-card p-4 space-y-1">
              <span className="font-bold text-foreground text-xs">
                Superficie
              </span>
              <p className="text-xs text-muted-foreground">
                Detección de micro-rayas, marcas de presión, picaduras de foil y
                uniformidad de barniz óptico.
              </p>
            </div>
            <div className="rounded-xl border border-border bg-card p-4 space-y-1 sm:col-span-2">
              <span className="font-bold text-foreground text-xs">
                Tinta y Pigmento
              </span>
              <p className="text-xs text-muted-foreground">
                Análisis de saturación cromática, nitidez de impresión, registro
                de tramas y ausencia de desteñido UV.
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-gold" />
            <span>
              2. Protocolo de Errores de Manufactura y Calificaciones Especiales
            </span>
          </h2>
          <p>
            Royal Mint Certification clasifica formalmente las anomalías
            legítimas de imprenta y manufactura de fábrica:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Crown Amber Label (ERR):</strong> Defectos legítimos de
              fábrica (e.g. Desfase Perimetral, Crimp Mecánico, Desplazamiento
              Holográfico). La carta conserva su nota numérica de conservación
              física acompañada de la certificación de anomalía oficial.
            </li>
            <li>
              <strong>Crown Sapphire Label (AUTH):</strong> Certificación de
              autenticidad para especímenes genuinos no sujetos a escala
              numérica.
            </li>
            <li>
              <strong>Crown Crimson Label (ALT):</strong> Detección de
              alteraciones no autorizadas (recortes, tintas agregadas,
              prensado).
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
            <Cpu className="h-4 w-4 text-primary" />
            <span>3. Graded Case de Acrílico Óptico Inviolable</span>
          </h2>
          <p>
            Todos los ejemplares aprobados son encapsulados en polímero acrílico
            de grado óptico virgen con filtro ultravioleta (UV-Block 99%).
          </p>
          <p>
            El sellado se realiza de forma permanente mediante fusión
            ultrasónica molecular del perímetro. El graded case es completamente
            hermético e inviolable: cualquier intento de apertura o manipulación
            causa la fractura evidente del material, anulando automáticamente la
            validez del certificado.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-destructive" />
            <span>4. Deslinde de Responsabilidad Postal</span>
          </h2>
          <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-5 space-y-3">
            <p className="font-semibold text-destructive">
              Cláusula Postal Excluyente de Responsabilidad en Ambos Sentidos:
            </p>
            <p className="text-xs text-foreground/90 leading-relaxed">
              Royal Mint Certification cumple con la entrega de las órdenes
              despachándolas a través de operadores logísticos y correos
              postales oficiales con número de seguimiento verificable.
            </p>
            <p className="text-xs text-muted-foreground leading-relaxed">
              La Empresa <strong>NO asume responsabilidad patrimonial</strong>{" "}
              por pérdidas, sustracciones, extravíos, demoras o siniestros que
              ocurran mientras los paquetes se encuentren bajo la custodia de
              los transportistas, tanto en el trayecto de envío como en el
              retorno. Queda bajo la exclusiva potestad y criterio del cliente
              contratar seguros adicionales con la transportista seleccionada.
            </p>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-foreground">
            5. Consulta de Escala y Asesoramiento
          </h2>
          <p>
            Para consultar la tabla completa de grados de 1 a 10 y el catálogo
            de errores de fábrica, visita nuestra sección de{" "}
            <Link
              href="/services/scale"
              className="text-gold hover:underline font-semibold"
            >
              Escala de Grados
            </Link>{" "}
            o nuestra{" "}
            <Link
              href="/services/packaging"
              className="text-gold hover:underline font-semibold"
            >
              Guía de Embalaje
            </Link>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
