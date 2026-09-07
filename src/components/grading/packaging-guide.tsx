import { AlertTriangle, Box, PackageCheck, ShieldCheck } from "lucide-react";

const steps = [
  {
    title: "Paso 1 — Prepara tus piezas",
    body: "Limpia tus manos y trabaja sobre una superficie plana y seca. Toma las cartas por los bordes, sin tocar la superficie impresa. Si usan sleeve o funda, déjalo puesto: no las deslices fuera de la funda.",
  },
  {
    title: "Paso 2 — Toploader rígido",
    body: "Inserta cada carta en un toploader rígido de grado archival. Sella el extremo superior con cinta adhesiva corta SIN tocar la carta, para que no pueda deslizarse durante el transporte.",
  },
  {
    title: "Paso 3 — Sándwich de cartón",
    body: "Coloca el toploader entre dos placas de cartón rígido ligeramente más grandes que la pieza. Fija el sándwich con bandas de goma o cinta en los bordes, nunca sobre la ventana visible de la carta.",
  },
  {
    title: "Paso 4 — Embalaje final",
    body: "Envuelve el sándwich en burbuja y colócalo dentro de una caja o sobre acolchado rígido. No debe quedar espacio libre interno: agrega relleno hasta que nada se mueva al agitar la caja.",
  },
];

const checklist = [
  {
    icon: Box,
    text: "Toploader rígido por pieza (nunca fundas blandas solas).",
  },
  {
    icon: PackageCheck,
    text: "Sándwich de cartón rígido + burbuja de doble capa.",
  },
  { icon: ShieldCheck, text: "Caja externa sin movimiento interno y sellada." },
];

export function PackagingGuide() {
  return (
    <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr]">
      <ol className="space-y-3">
        {steps.map((step) => (
          <li key={step.title}>
            <details
              className="group rounded-2xl border border-white/8 bg-white/2 backdrop-blur-sm p-5 shadow-card transition-all duration-200 open:bg-card/80 open:border-gold/20"
              open
            >
              <summary className="cursor-pointer list-none font-heading text-sm font-bold outline-none focus-visible:ring-2 focus-visible:ring-primary [&::-webkit-details-marker]:hidden">
                <span className="flex items-center justify-between gap-3">
                  {step.title}
                  <span className="text-xs font-semibold text-primary group-open:hidden">
                    Ver
                  </span>
                  <span className="hidden text-xs font-semibold text-primary group-open:inline">
                    Ocultar
                  </span>
                </span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {step.body}
              </p>
            </details>
          </li>
        ))}
      </ol>

      <aside className="h-fit rounded-3xl border border-white/8 bg-white/2 backdrop-blur-sm p-6 shadow-elevated">
        <h3 className="font-heading text-base font-bold">
          Checklist de envío seguro
        </h3>
        <ul className="mt-4 space-y-3">
          {checklist.map((item) => (
            <li
              key={item.text}
              className="flex items-start gap-2.5 text-sm text-muted-foreground"
            >
              <item.icon
                className="mt-0.5 h-4 w-4 shrink-0 text-emerald"
                aria-hidden
              />
              {item.text}
            </li>
          ))}
        </ul>
        <div className="mt-5 rounded-2xl border border-gold/30 bg-gold/10 p-4">
          <p className="flex items-start gap-2 text-xs leading-relaxed text-foreground">
            <AlertTriangle
              className="mt-0.5 h-4 w-4 shrink-0 text-gold"
              aria-hidden
            />
            El envío de ida corre por cuenta y riesgo del usuario. Un embalaje
            correcto es tu mejor seguro.
          </p>
        </div>
      </aside>
    </div>
  );
}
