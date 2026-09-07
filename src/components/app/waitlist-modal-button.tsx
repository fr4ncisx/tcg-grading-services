"use client";

import { useState } from "react";
import { Bell, Check, Loader2, Mail, X } from "lucide-react";
import { toast } from "sonner";

export function WaitlistModalButton({
  serviceName,
  buttonClass,
}: {
  serviceName?: string;
  buttonClass?: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim().includes("@")) {
      toast.error("Por favor ingresá un correo electrónico válido");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/inventory/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json();
      if (res.ok) {
        setSubscribed(true);
        toast.success(
          "¡Te avisaremos apenas se habilite nuevo stock de graded cases!",
        );
      } else {
        toast.error(data.error ?? "No se pudo registrar la solicitud");
      }
    } catch {
      toast.error("Error de conexión al registrarte");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setSubscribed(false);
          setIsOpen(true);
        }}
        className={
          buttonClass ??
          "inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-gold/40 bg-gold/10 px-4 text-xs font-bold uppercase tracking-wider text-gold transition-all hover:bg-gold/20 active:scale-98 cursor-pointer"
        }
      >
        <Bell className="h-4 w-4" aria-hidden />
        <span>Avisarme cuando haya disponibilidad</span>
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
        >
          <div className="relative w-full max-w-md rounded-2xl border border-white/10 bg-[#16191f] p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2 text-gold">
                <Mail className="h-5 w-5" aria-hidden />
                <h3 className="font-heading text-lg font-bold text-foreground">
                  Aviso de Disponibilidad
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {subscribed ? (
              <div className="py-4 text-center space-y-3">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald/10 text-emerald">
                  <Check className="h-6 w-6" />
                </div>
                <h4 className="font-heading text-base font-bold text-foreground">
                  ¡Suscripción confirmada!
                </h4>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Te enviaremos un correo a{" "}
                  <strong className="text-foreground">{email}</strong> en cuanto
                  ingrese el próximo lote de graded cases al Servicio de
                  Certificación oficial.
                </p>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="mt-2 inline-flex h-9 rounded-lg bg-white/10 px-4 text-xs font-bold text-foreground hover:bg-white/15 cursor-pointer"
                >
                  Entendido
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Para asegurar el cumplimiento de nuestros plazos estipulados
                  de entrega, la recepción de nuevas cartas{" "}
                  {serviceName ? `en ${serviceName}` : ""} está pausada
                  temporalmente por capacidad máxima de graded cases.
                </p>

                <div className="rounded-xl border border-white/5 bg-white/5 p-3 text-xs text-muted-foreground">
                  <p>
                    Ingresá tu correo para recibir una notificación prioritaria
                    en cuanto se habiliten nuevos cupos de graduación.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="waitlist-email"
                    className="block text-[11px] font-bold uppercase tracking-wider text-muted-foreground"
                  >
                    Correo Electrónico
                  </label>
                  <input
                    id="waitlist-email"
                    type="email"
                    required
                    placeholder="usuario@ejemplo.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1.5 h-10 w-full rounded-lg border border-white/15 bg-background px-3 text-sm text-foreground outline-none focus:border-gold focus:ring-1 focus:ring-gold"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="flex-1 rounded-lg border border-white/10 py-2.5 text-xs font-bold text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-gold py-2.5 text-xs font-bold text-gold-foreground transition-all hover:bg-gold/90 disabled:opacity-50 cursor-pointer"
                  >
                    {loading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      "Avisarme"
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
