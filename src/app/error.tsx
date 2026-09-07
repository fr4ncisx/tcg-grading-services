"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertTriangle, Copy, Check, RefreshCw, LifeBuoy } from "lucide-react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const [traceId, setTraceId] = useState<string>(
    error.digest || "Generando...",
  );
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/support/incident-trace", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ digest: error.digest }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (active && data.traceId) {
          setTraceId(data.traceId);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [error.digest]);

  const copyTrace = () => {
    if (
      typeof navigator !== "undefined" &&
      traceId &&
      traceId !== "Generando..."
    ) {
      navigator.clipboard.writeText(traceId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="flex min-h-dvh items-center justify-center bg-background p-4 sm:p-6">
      <div className="w-full max-w-md rounded-3xl border border-destructive/30 bg-card p-6 sm:p-8 text-center shadow-2xl space-y-6">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-destructive/40 bg-destructive/10 text-destructive">
          <AlertTriangle className="h-6 w-6" />
        </div>

        <div className="space-y-2">
          <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground">
            Ocurrió un error inesperado
          </h1>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Se produjo un problema al cargar esta pantalla. Registramos este
            incidente para poder diagnosticarlo y solucionarlo.
          </p>
        </div>

        <div className="rounded-2xl border border-border/80 bg-muted/40 p-3.5 space-y-1.5 text-left">
          <div className="flex items-center justify-between text-[11px] font-bold text-muted-foreground uppercase">
            <span>Código de referencia</span>
            <button
              type="button"
              onClick={copyTrace}
              className="inline-flex items-center gap-1 text-gold hover:underline cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 text-emerald" />
                  <span className="text-emerald">Copiado</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  <span>Copiar</span>
                </>
              )}
            </button>
          </div>
          <code className="block font-mono text-xs text-gold break-all select-all font-bold">
            {traceId}
          </code>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => reset()}
            className="w-full sm:w-auto inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-gold px-5 text-sm font-bold text-gold-foreground hover:bg-gold/90 active:scale-[0.98] transition-all cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Reintentar</span>
          </button>
          <Link
            href={`/support/error-report?traceId=${traceId}`}
            className="w-full sm:w-auto inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-white/12 bg-card/60 px-5 text-sm font-bold text-foreground hover:bg-white/2 active:scale-[0.98] transition-all"
          >
            <LifeBuoy className="h-4 w-4 text-gold" />
            <span>Reportar a Soporte</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
