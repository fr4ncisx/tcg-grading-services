"use client";

import { useState } from "react";
import { Bug, CheckCircle2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface ErrorReportFormProps {
  traceId?: string;
}

interface FieldErrors {
  email?: string;
  description?: string;
}

export function ErrorReportForm({ traceId = "" }: ErrorReportFormProps) {
  const [email, setEmail] = useState("");
  const [description, setDescription] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setGlobalError(null);

    const errors: FieldErrors = {};
    const trimmedEmail = email.trim();
    const trimmedDescription = description.trim();

    if (!trimmedEmail) {
      errors.email = "El correo electrónico es obligatorio.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errors.email = "Correo electrónico inválido (ej. tuemail@ejemplo.com).";
    }

    if (!trimmedDescription) {
      errors.description = "La descripción de lo ocurrido es obligatoria.";
    } else if (trimmedDescription.length < 10) {
      errors.description = "La descripción debe tener al menos 10 caracteres.";
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setSending(true);

    try {
      const originUrl =
        typeof window !== "undefined"
          ? document.referrer || window.location.href
          : undefined;
      const userAgent =
        typeof navigator !== "undefined" ? navigator.userAgent : undefined;

      const res = await fetch("/api/support/error-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          traceId,
          email: trimmedEmail,
          description: trimmedDescription,
          originUrl,
          userAgent,
        }),
      });

      const resData = await res.json().catch(() => null);

      if (!res.ok) {
        setGlobalError(resData?.error ?? "No se pudo registrar el reporte");
        return;
      }

      setSent(true);
    } catch {
      setGlobalError(
        "Error de comunicación con el servidor. Intenta nuevamente.",
      );
    } finally {
      setSending(false);
    }
  }

  if (sent) {
    return (
      <div className="rounded-2xl border border-emerald/30 bg-emerald/5 p-8 text-center shadow-sm space-y-3">
        <CheckCircle2
          className="mx-auto h-12 w-12 text-emerald"
          aria-hidden="true"
        />
        <h2 className="font-heading text-2xl font-bold text-foreground">
          Reporte Registrado
        </h2>
        <p className="mx-auto max-w-sm text-xs text-muted-foreground leading-relaxed">
          Recibimos tu reporte con código de referencia{" "}
          <span className="font-semibold text-foreground font-mono">
            {traceId}
          </span>
          . Nuestro equipo técnico ya está analizándolo para resolverlo a la
          brevedad.
        </p>
        <div className="pt-2">
          <Button
            variant="outline"
            onClick={() => {
              setSent(false);
              setEmail("");
              setDescription("");
              setFieldErrors({});
            }}
          >
            Enviar otro reporte
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div>
        <label
          htmlFor="traceId"
          className="text-xs font-medium text-foreground block"
        >
          Código de referencia
        </label>
        <Input
          id="traceId"
          name="traceId"
          value={traceId}
          readOnly
          disabled
          aria-readonly="true"
          className="mt-1.5 bg-muted/60 text-muted-foreground font-mono text-xs border-border/40 cursor-not-allowed select-none shadow-none focus-visible:ring-0"
        />
        <p className="mt-1 text-[11px] text-muted-foreground">
          Identificador generado automáticamente para el diagnóstico técnico.
        </p>
      </div>

      <div>
        <label
          htmlFor="email"
          className="text-xs font-medium text-foreground flex items-center gap-1"
        >
          <span>Correo electrónico de contacto</span>
          <span className="text-destructive font-bold" aria-hidden="true">
            *
          </span>
        </label>
        <Input
          id="email"
          name="email"
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (fieldErrors.email) {
              setFieldErrors((prev) => ({ ...prev, email: undefined }));
            }
          }}
          autoComplete="email"
          placeholder="tuemail@ejemplo.com"
          className={cn(
            "mt-1.5 shadow-2xs",
            fieldErrors.email &&
              "border-destructive focus-visible:ring-destructive",
          )}
        />
        {fieldErrors.email ? (
          <p className="mt-1 text-xs text-destructive font-medium flex items-center gap-1">
            <span>•</span> {fieldErrors.email}
          </p>
        ) : (
          <p className="mt-1 text-[11px] text-muted-foreground">
            Te avisaremos a esta casilla cuando el problema haya sido resuelto.
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="description"
          className="text-xs font-medium text-foreground flex items-center gap-1"
        >
          <span>¿Qué problema ocurrió?</span>
          <span className="text-destructive font-bold" aria-hidden="true">
            *
          </span>
        </label>
        <textarea
          id="description"
          name="description"
          rows={5}
          value={description}
          onChange={(e) => {
            setDescription(e.target.value);
            if (fieldErrors.description) {
              setFieldErrors((prev) => ({ ...prev, description: undefined }));
            }
          }}
          placeholder="Contanos qué estabas haciendo y qué mensaje o comportamiento inesperado apareció en pantalla…"
          className={cn(
            "mt-1.5 w-full rounded-md border border-input bg-background p-3 text-sm shadow-2xs outline-none focus-visible:ring-2 focus-visible:ring-primary",
            fieldErrors.description &&
              "border-destructive focus-visible:ring-destructive",
          )}
        />
        {fieldErrors.description ? (
          <p className="mt-1 text-xs text-destructive font-medium flex items-center gap-1">
            <span>•</span> {fieldErrors.description}
          </p>
        ) : (
          <p className="mt-1 text-[11px] text-muted-foreground">
            Mínimo 10 caracteres. Incluí cualquier detalle que nos ayude a
            entender lo que pasó.
          </p>
        )}
      </div>

      {globalError && (
        <p
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs font-medium text-destructive"
        >
          <Bug className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{globalError}</span>
        </p>
      )}

      <Button
        type="submit"
        disabled={sending}
        className="w-full sm:w-auto cursor-pointer"
      >
        {sending ? (
          "Enviando reporte…"
        ) : (
          <>
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>Enviar Reporte</span>
          </>
        )}
      </Button>
    </form>
  );
}
