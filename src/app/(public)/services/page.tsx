import Link from "next/link";
export const metadata = { title: "Criterios de Evaluación" };
export default function ServicesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <h1 className="text-display font-bold tracking-tight">
        Los 5 pilares de inspección
      </h1>
      <p className="mt-2 text-muted-foreground">
        Cada ejemplar enviado a Royal Mint Certification es examinado de manera
        individual y rigurosa bajo cinco dimensiones técnicas.
      </p>
      <section className="mt-8">
        <h2 className="text-h2 font-bold">¿Qué analizamos en tu carta?</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          La calificación no es subjetiva. Se calcula mediante la ponderación de
          estos cinco componentes clave:
        </p>
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {[
            {
              title: "Centrado",
              subtitle: "El encuadre del diseño",
              desc: "Medimos con precisión milimétrica la simetría de los márgenes frontales y posteriores.",
            },
            {
              title: "Esquinas",
              subtitle: "Las 4 puntas de la pieza",
              desc: "Examinamos bajo aumento que no existan puntas dobladas.",
            },
            {
              title: "Bordes",
              subtitle: "Laterales y contornos",
              desc: "Comprobamos la limpieza de los cortes.",
            },
            {
              title: "Superficie",
              subtitle: "Textura, brillo y foil",
              desc: "Inspección bajo lupa contra micro-rayas.",
            },
            {
              title: "Tinta",
              subtitle: "Pigmento y saturación",
              desc: "Evaluación espectral del desgaste de tinta.",
            },
          ].map((p) => (
            <div key={p.title} className="rounded-xl border bg-card p-6">
              <h3 className="font-semibold">{p.title}</h3>
              <p className="text-xs text-muted-foreground">{p.subtitle}</p>
              <p className="mt-2 text-sm text-muted-foreground">{p.desc}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="mt-12">
        <h2 className="text-h2 font-bold">
          Aclaración de tiempos y evaluaciones
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Los tiempos de permanencia en laboratorio son estimativos y calculados
          en días hábiles.
        </p>
      </section>
      <section className="mt-12">
        <h2 className="text-h2 font-bold">Otras secciones del servicio</h2>
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          <Link
            href="/services/process"
            className="rounded-xl border bg-card p-6 hover:bg-muted"
          >
            <h3 className="font-semibold">Paso a paso del proceso</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Conoce el recorrido desde la recepción hasta el sellado sónico.
            </p>
            <span className="mt-4 inline-block text-sm font-semibold text-primary">
              Ver sección
            </span>
          </Link>
          <Link
            href="/services/scale"
            className="rounded-xl border bg-card p-6 hover:bg-muted"
          >
            <h3 className="font-semibold">Escala oficial de notas</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Consulta la tabla del 1 al 10 R★ y nuestras políticas.
            </p>
            <span className="mt-4 inline-block text-sm font-semibold text-primary">
              Ver sección
            </span>
          </Link>
          <Link
            href="/services/packaging"
            className="rounded-xl border bg-card p-6 hover:bg-muted"
          >
            <h3 className="font-semibold">Guía de empaquetado</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Tutorial visual interactivo para proteger tus piezas.
            </p>
            <span className="mt-4 inline-block text-sm font-semibold text-primary">
              Ver sección
            </span>
          </Link>
        </div>
      </section>
    </div>
  );
}
