import Link from "next/link";

export const metadata = { title: "Página no encontrada (404)" };

export default function NotFound() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-background px-4 py-16">
      <div className="w-full max-w-lg rounded-3xl border border-border bg-card p-8 text-center shadow-sm">
        <p className="text-sm font-bold uppercase tracking-widest text-muted-foreground">
          Error 404
        </p>
        <h1 className="mt-3 text-display font-bold tracking-tight">
          Página no encontrada
        </h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
          La ruta que buscás no existe o fue movida.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-foreground px-6 text-sm font-bold text-background shadow-xs hover:opacity-90 active:scale-[0.98] transition-all"
          >
            Volver al inicio
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-white/12 bg-card/60 px-6 text-sm font-bold text-foreground shadow-xs hover:bg-white/2 active:scale-[0.98] transition-all"
          >
            Ir al Panel
          </Link>
        </div>
      </div>
    </div>
  );
}
