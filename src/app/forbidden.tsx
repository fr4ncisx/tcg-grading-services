"use client";

import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export default function Forbidden() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-background px-4 py-16">
      <div className="w-full max-w-lg overflow-hidden rounded-3xl border border-accent/20 bg-card p-8 text-center shadow-sm">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl border border-accent/30 bg-accent/10 shadow-xs">
          <ShieldAlert className="h-10 w-10 text-accent" aria-hidden />
        </div>
        <div className="mt-6 inline-flex items-center rounded-full border border-accent/30 bg-accent/10 px-4 py-1 text-xs font-bold uppercase tracking-widest text-accent shadow-xs">
          Acceso Denegado · 403
        </div>
        <h1 className="mt-6 font-heading text-display font-bold tracking-tight text-foreground">
          Zona Restringida
        </h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
          Tu rol no tiene permisos para acceder a esta área de gestión.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/dashboard"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-foreground px-6 text-sm font-bold text-background shadow-xs hover:opacity-90 active:scale-[0.98] transition-all"
          >
            Volver al Panel
          </Link>
        </div>
      </div>
    </div>
  );
}
