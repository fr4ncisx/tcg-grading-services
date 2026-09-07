"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Mail,
  MessageSquare,
  Send,
  UserCircle,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface ContactFormProps {
  initialUser?: {
    name: string;
    email: string;
  };
}

type ContactFieldErrors = {
  name?: string;
  email?: string;
  topic?: string;
  subject?: string;
  message?: string;
};

export function ContactForm({ initialUser }: ContactFormProps) {
  const [sent, setSent] = useState(false);
  const [createdThreadId, setCreatedThreadId] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<ContactFieldErrors>({});
  const [sending, setSending] = useState(false);

  const [name, setName] = useState(initialUser?.name ?? "");
  const [email, setEmail] = useState(initialUser?.email ?? "");
  const [topic, setTopic] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedSubject = subject.trim();
    const trimmedMessage = message.trim();

    const newFieldErrors: ContactFieldErrors = {};

    if (trimmedName.length < 2) {
      newFieldErrors.name = "Escribe tu nombre (mínimo 2 caracteres)";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      newFieldErrors.email = "Escribe un correo válido";
    }
    if (!topic) {
      newFieldErrors.topic = "Selecciona un tema";
    }
    if (trimmedSubject.length < 3) {
      newFieldErrors.subject = "El asunto debe tener al menos 3 caracteres";
    }
    if (trimmedMessage.length < 10) {
      newFieldErrors.message = "El mensaje debe tener al menos 10 caracteres";
    }

    if (Object.keys(newFieldErrors).length > 0) {
      setFieldErrors(newFieldErrors);
      return;
    }

    setSending(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          topic,
          subject: trimmedSubject,
          message: trimmedMessage,
        }),
      });

      const resData = await res.json().catch(() => null);

      if (!res.ok) {
        setServerError(
          resData?.error ?? "Ocurrió un error al enviar el mensaje",
        );
        return;
      }

      setCreatedThreadId(resData?.thread?.id ?? null);
      setSent(true);
    } catch {
      setServerError("Error de conexión con el servidor. Intenta nuevamente.");
    } finally {
      setSending(false);
    }
  }

  if (sent) {
    return (
      <div className="rounded-2xl border border-emerald/30 bg-emerald/5 p-8 text-center shadow-lg space-y-4">
        <Mail className="mx-auto h-12 w-12 text-emerald" aria-hidden />
        <h2 className="font-heading text-2xl font-bold text-foreground">
          Mensaje Registrado con Éxito
        </h2>
        {createdThreadId && (
          <span className="inline-block rounded-md bg-white/10 px-3 py-1 font-mono text-xs font-bold text-gold">
            Ticket #{createdThreadId}
          </span>
        )}
        <p className="mx-auto max-w-md text-sm text-muted-foreground leading-relaxed">
          {initialUser
            ? "Tu consulta ya se encuentra en nuestra mesa de atención. Podés consultar el estado de tu ticket y las respuestas del equipo técnico desde tu Panel de Soporte."
            : "Gracias por escribirnos. Nuestro equipo técnico evaluará tu consulta y te responderá directamente a tu casilla de correo electrónico en un plazo estimado de 24 a 48 horas hábiles, sujeto a la demanda operativa."}
        </p>
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          {initialUser && (
            <Link
              href={`/dashboard/support?threadId=${createdThreadId ?? ""}`}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-gold px-5 text-xs font-bold uppercase tracking-wider text-gold-foreground hover:bg-gold/90 transition-all"
            >
              Ir a mi Panel de Soporte
            </Link>
          )}
          <Button
            variant="outline"
            onClick={() => {
              setSent(false);
              setCreatedThreadId(null);
              setFieldErrors({});
              setServerError(null);
              setTopic("");
              setSubject("");
              setMessage("");
            }}
          >
            Enviar otra consulta
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {!initialUser && (
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 rounded-2xl border border-gold/30 bg-gold/5 p-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-2.5 text-foreground font-medium">
            <UserCircle className="h-5 w-5 text-gold shrink-0" />
            <span>
              ¿Ya tenés una cuenta? Iniciá sesión para recibir respuestas
              directas en tu panel y notificaciones en vivo.
            </span>
          </div>
          <Link
            href="/login"
            className="inline-flex items-center gap-1 font-bold text-gold hover:underline shrink-0"
          >
            <span>Iniciar Sesión</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="flex items-center justify-between text-xs text-muted-foreground pb-1">
          <span>Completá los datos requeridos para iniciar tu consulta.</span>
          <span className="flex items-center gap-1">
            <span className="text-destructive font-bold" aria-hidden="true">
              *
            </span>
            Campos obligatorios
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="name"
              className="text-xs font-medium text-foreground flex items-center gap-1"
            >
              <span>Nombre y Apellido</span>
              <span className="text-destructive font-bold" aria-hidden="true">
                *
              </span>
            </label>
            <Input
              id="name"
              name="name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (fieldErrors.name) {
                  setFieldErrors((prev) => ({ ...prev, name: undefined }));
                }
              }}
              required
              aria-required="true"
              aria-invalid={Boolean(fieldErrors.name)}
              minLength={2}
              autoComplete="name"
              placeholder="Ej. Valeria Montenegro"
              className={cn(
                "mt-1.5 shadow-2xs",
                fieldErrors.name &&
                  "border-destructive focus-visible:ring-destructive",
              )}
            />
            {fieldErrors.name && (
              <p className="mt-1 text-xs text-destructive font-medium flex items-center gap-1">
                <span>•</span> {fieldErrors.name}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="email"
              className="text-xs font-medium text-foreground flex items-center gap-1"
            >
              <span>Correo electrónico</span>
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
              required
              aria-required="true"
              aria-invalid={Boolean(fieldErrors.email)}
              autoComplete="email"
              placeholder="tuemail@ejemplo.com"
              className={cn(
                "mt-1.5 shadow-2xs",
                fieldErrors.email &&
                  "border-destructive focus-visible:ring-destructive",
              )}
            />
            {fieldErrors.email && (
              <p className="mt-1 text-xs text-destructive font-medium flex items-center gap-1">
                <span>•</span> {fieldErrors.email}
              </p>
            )}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="topic"
              className="text-xs font-medium text-foreground flex items-center gap-1"
            >
              <span>Motivo de la consulta</span>
              <span className="text-destructive font-bold" aria-hidden="true">
                *
              </span>
            </label>
            <select
              id="topic"
              name="topic"
              value={topic}
              onChange={(e) => {
                setTopic(e.target.value);
                if (fieldErrors.topic) {
                  setFieldErrors((prev) => ({ ...prev, topic: undefined }));
                }
              }}
              required
              aria-required="true"
              aria-invalid={Boolean(fieldErrors.topic)}
              className={cn(
                "mt-1.5 h-10 w-full rounded-md border border-input bg-background px-3 text-sm shadow-2xs outline-none focus-visible:ring-2 focus-visible:ring-primary",
                fieldErrors.topic &&
                  "border-destructive focus-visible:ring-destructive",
              )}
            >
              <option value="">Selecciona un motivo</option>
              <option value="consulta">Consulta general sobre servicios</option>
              <option value="envio">Seguimiento postal y recepción</option>
              <option value="certificado">
                Verificación o reporte numismático
              </option>
              <option value="otro">Otro requerimiento</option>
            </select>
            {fieldErrors.topic && (
              <p className="mt-1 text-xs text-destructive font-medium flex items-center gap-1">
                <span>•</span> {fieldErrors.topic}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="subject"
              className="text-xs font-medium text-foreground flex items-center gap-1"
            >
              <span>Asunto</span>
              <span className="text-destructive font-bold" aria-hidden="true">
                *
              </span>
            </label>
            <Input
              id="subject"
              name="subject"
              value={subject}
              onChange={(e) => {
                setSubject(e.target.value);
                if (fieldErrors.subject) {
                  setFieldErrors((prev) => ({ ...prev, subject: undefined }));
                }
              }}
              required
              aria-required="true"
              aria-invalid={Boolean(fieldErrors.subject)}
              minLength={3}
              placeholder="Ej. Plazos de entrega en servicio Express"
              className={cn(
                "mt-1.5 shadow-2xs",
                fieldErrors.subject &&
                  "border-destructive focus-visible:ring-destructive",
              )}
            />
            {fieldErrors.subject && (
              <p className="mt-1 text-xs text-destructive font-medium flex items-center gap-1">
                <span>•</span> {fieldErrors.subject}
              </p>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="message"
            className="text-xs font-medium text-foreground flex items-center gap-1"
          >
            <span>Mensaje detallado</span>
            <span className="text-destructive font-bold" aria-hidden="true">
              *
            </span>
          </label>
          <textarea
            id="message"
            name="message"
            rows={5}
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              if (fieldErrors.message) {
                setFieldErrors((prev) => ({ ...prev, message: undefined }));
              }
            }}
            required
            aria-required="true"
            aria-invalid={Boolean(fieldErrors.message)}
            minLength={10}
            placeholder="Detallá tu consulta incluyendo número de orden, tracking o certificado si corresponde…"
            className={cn(
              "mt-1.5 w-full rounded-md border border-input bg-background p-3 text-sm shadow-2xs outline-none focus-visible:ring-2 focus-visible:ring-primary",
              fieldErrors.message &&
                "border-destructive focus-visible:ring-destructive",
            )}
          />
          {fieldErrors.message && (
            <p className="mt-1 text-xs text-destructive font-medium flex items-center gap-1">
              <span>•</span> {fieldErrors.message}
            </p>
          )}
        </div>

        {serverError && (
          <div
            role="alert"
            className="rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-xs font-medium text-destructive flex items-center gap-2"
          >
            <MessageSquare className="h-4 w-4 shrink-0" aria-hidden />
            <span>{serverError}</span>
          </div>
        )}

        <Button
          type="submit"
          disabled={sending}
          className="w-full sm:w-auto cursor-pointer"
        >
          {sending ? (
            "Enviando consulta…"
          ) : (
            <>
              <Send className="h-4 w-4" aria-hidden />
              Enviar Consulta
            </>
          )}
        </Button>
      </form>
    </div>
  );
}
