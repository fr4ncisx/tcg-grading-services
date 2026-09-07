"use client";

import { useState, type FormEvent } from "react";
import { Search, AlertCircle } from "lucide-react";

function normalizeCertificateNumber(raw: string): string {
  return raw.toUpperCase().trim().replace(/\D/g, "").slice(0, 8);
}

export function CertificateVerifier() {
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [hasInvalidInput, setHasInvalidInput] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const code = normalizeCertificateNumber(value);
    if (hasInvalidInput) {
      setError("Certificado no encontrado o inválido o aún no disponible");
      return;
    }
    if (code.length !== 8) {
      setError("Ingresa un número de certificado válido de 8 dígitos.");
      return;
    }
    setError(null);
    window.location.assign(`/report/${code}`);
  }

  return (
    <div>
      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-2 sm:flex-row rounded-2xl border border-white/8 bg-white/2 backdrop-blur-sm p-2 shadow-elevated"
      >
        <label htmlFor="certificate" className="sr-only">
          Número de certificado
        </label>
        <input
          id="certificate"
          name="certificate"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          placeholder="Ej. 84910291"
          value={value}
          onChange={(e) => {
            setHasInvalidInput(
              /[0-9<>'"`;$]/.test(e.target.value) &&
                !/^\d{0,8}$/.test(e.target.value),
            );
            setValue(normalizeCertificateNumber(e.target.value));
            if (error) setError(null);
          }}
          className="h-12 w-full rounded-xl border border-white/8 bg-background/80 px-4 text-lg font-bold tracking-widest tabular-nums outline-none transition-colors focus-visible:ring-2 focus-visible:ring-gold focus-visible:border-gold/40"
        />
        <button
          type="submit"
          className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-gold px-6 text-sm font-bold text-gold-foreground shadow-md shadow-gold/20 transition-all duration-200 hover:bg-gold/90 hover:scale-[1.02] active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2"
        >
          <Search className="h-4 w-4" aria-hidden />
          Verificar
        </button>
      </form>
      {error && (
        <p
          role="alert"
          className="mt-3 flex items-center gap-2 text-sm font-medium text-destructive"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden />
          {error}
        </p>
      )}
    </div>
  );
}
