"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import {
  ShieldCheck,
  Mail,
  CheckCircle2,
  Lock,
  RefreshCw,
  X,
} from "lucide-react";
import { formatARS } from "@/lib/data/format";

interface ConfirmPaymentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  requestId: string;
  trackingNumber: string;
  clientName?: string;
  total: number;
  onSuccess: () => void;
}

export function ConfirmPaymentModal({
  open,
  onOpenChange,
  requestId,
  trackingNumber,
  clientName,
  total,
  onSuccess,
}: ConfirmPaymentModalProps) {
  const [step, setStep] = useState<"request" | "verify">("request");
  const [loading, setLoading] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [reference, setReference] = useState("");
  const [devOtp, setDevOtp] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setStep("request");
      setOtpCode("");
      setReference("");
      setDevOtp(null);
    }
  }, [open, requestId]);

  if (!open) return null;

  async function handleRequestOtp() {
    setLoading(true);
    try {
      const response = await fetch("/api/admin/orders/confirm-payment-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "request_otp",
          requestId,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "No se pudo despachar el código OTP");
      }
      if (data.devOtp) {
        setDevOtp(data.devOtp);
      }
      setStep("verify");
      toast.success("Código de verificación enviado a tu correo");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Error al solicitar código",
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp() {
    if (otpCode.trim().length !== 6) {
      toast.error("El código debe tener exactamente 6 dígitos");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/admin/orders/confirm-payment-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "verify_and_confirm",
          requestId,
          otpCode: otpCode.trim(),
          reference: reference.trim() || undefined,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Código inválido o expirado");
      }
      toast.success("Pago por transferencia confirmado correctamente");
      onSuccess();
      onOpenChange(false);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Error al confirmar pago",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-md rounded-3xl border border-white/12 bg-card p-6 sm:p-7 shadow-2xl space-y-5 text-left">
        <div className="flex items-center justify-between border-b border-white/8 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold/15 border border-gold/30 text-gold">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-foreground font-heading">
                Confirmar Transferencia Bancaria
              </h3>
              <p className="text-[11px] text-muted-foreground">
                Verificación de seguridad con doble factor
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="h-8 w-8 rounded-lg text-muted-foreground hover:text-foreground hover:bg-white/2 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="rounded-2xl border border-white/8 bg-white/2 p-3.5 space-y-2 text-xs">
          <div className="flex justify-between">
            <span className="text-muted-foreground">
              Número de Seguimiento:
            </span>
            <code className="font-mono font-bold text-gold">
              {trackingNumber}
            </code>
          </div>
          {clientName && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">Cliente:</span>
              <span className="font-bold text-foreground">{clientName}</span>
            </div>
          )}
          <div className="flex justify-between pt-1 border-t border-white/8">
            <span className="text-muted-foreground font-medium">
              Monto a Confirmar:
            </span>
            <span className="font-mono font-bold text-emerald-400">
              {formatARS(total)}
            </span>
          </div>
        </div>

        {step === "request" ? (
          <div className="space-y-4">
            <p className="text-xs text-muted-foreground leading-relaxed">
              Por protocolo de seguridad patrimonial, para validar manualmente
              el cobro de esta orden enviaremos un código de un solo uso (OTP) a
              tu dirección de correo electrónico registrada como Administrador.
            </p>

            <button
              type="button"
              disabled={loading}
              onClick={handleRequestOtp}
              className="w-full inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gold px-5 text-xs font-bold text-gold-foreground hover:bg-gold/90 transition-all cursor-pointer disabled:opacity-50"
            >
              <Mail className="h-4 w-4" />
              <span>
                {loading ? "Enviando Código..." : "Enviar Código a mi Correo"}
              </span>
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-muted-foreground flex items-center justify-between">
                <span>Código de Seguridad (6 dígitos) *</span>
                {devOtp && (
                  <button
                    type="button"
                    onClick={() => setOtpCode(devOtp)}
                    className="text-[10px] text-amber-400 hover:underline cursor-pointer"
                  >
                    Usar código de prueba ({devOtp})
                  </button>
                )}
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  maxLength={6}
                  autoFocus
                  placeholder="000000"
                  value={otpCode}
                  onChange={(e) =>
                    setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  className="w-full h-11 pl-10 pr-4 rounded-xl border border-white/10 bg-background text-foreground text-center font-mono tracking-widest text-lg font-bold focus:outline-none focus:border-gold/60 focus:ring-1 focus:ring-gold/50"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-muted-foreground">
                Comprobante o Referencia Bancaria (Opcional)
              </label>
              <input
                type="text"
                placeholder="Ej. OP-448192 o Nro. de Transferencia"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-white/10 bg-background text-foreground text-xs focus:outline-none focus:border-gold/60"
              />
            </div>

            <div className="pt-2 flex items-center gap-2.5">
              <button
                type="button"
                disabled={loading}
                onClick={handleRequestOtp}
                className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/2 px-4 text-xs font-bold text-muted-foreground hover:text-foreground transition-all cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Reenviar</span>
              </button>
              <button
                type="button"
                disabled={loading || otpCode.length !== 6}
                onClick={handleVerifyOtp}
                className="flex-1 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 text-xs font-black text-slate-950 hover:bg-emerald-400 transition-all cursor-pointer disabled:opacity-40"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>
                  {loading ? "Verificando..." : "Validar y Marcar Pagado"}
                </span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
