"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Mail, KeyRound, ArrowLeft, ShieldCheck } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface ForgotPasswordModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ForgotPasswordModal({
  open,
  onOpenChange,
}: ForgotPasswordModalProps) {
  const [step, setStep] = useState<"email" | "otp">("email");
  const [email, setEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleClose() {
    onOpenChange(false);
    setTimeout(() => {
      setStep("email");
      setError(null);
      setDevOtp(null);
      setOtpCode("");
      setNewPassword("");
      setConfirmPassword("");
    }, 200);
  }

  async function handleRequestOtp(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Ingresa un correo electrónico válido");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "request_otp", email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "No se pudo procesar la solicitud");
        setLoading(false);
        return;
      }

      if (data.devOtp) {
        setDevOtp(data.devOtp);
      }
      toast.success("Código de verificación enviado al correo");
      setStep("otp");
    } catch {
      setError("Error de conexión. Intenta nuevamente.");
    } finally {
      setLoading(false);
    }
  }

  async function handleResetPassword(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (otpCode.trim().length !== 6) {
      setError("El código debe contener 6 dígitos");
      return;
    }
    if (newPassword.length < 8) {
      setError("La contraseña debe tener al menos 8 caracteres");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Las contraseñas no coinciden");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "reset_password",
          email,
          otpCode: otpCode.trim(),
          newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Código incorrecto o expirado");
        setLoading(false);
        return;
      }

      toast.success("¡Contraseña restablecida con éxito! Ya puedes ingresar.");
      handleClose();
    } catch {
      setError("Error de conexión al restablecer");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-3xl border border-white/20 bg-card p-6 shadow-2xl backdrop-blur-xl">
        <DialogHeader className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gold/10 text-gold border border-gold/30">
              <KeyRound className="h-5 w-5" />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-gold bg-gold/10 border border-gold/30 px-2.5 py-1 rounded-full flex items-center gap-1">
              <ShieldCheck className="h-3 w-3" />
              Recuperación Segura
            </span>
          </div>
          <DialogTitle className="font-heading text-xl font-bold text-foreground">
            {step === "email"
              ? "Recuperar Contraseña"
              : "Verificar e Ingresar Nueva Contraseña"}
          </DialogTitle>
          <p className="text-xs text-muted-foreground">
            {step === "email"
              ? "Ingresa el correo asociado a tu cuenta para recibir un código de un solo uso."
              : `Ingresa el código de 6 dígitos enviado a ${email} y tu nueva clave.`}
          </p>
        </DialogHeader>

        {error && (
          <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs font-medium text-destructive">
            {error}
          </div>
        )}

        {devOtp && step === "otp" && (
          <div className="rounded-xl border border-gold/40 bg-gold/10 p-3 text-xs space-y-1">
            <p className="font-bold text-gold flex items-center gap-1">
              <span>Código simulado en desarrollo:</span>
              <span className="font-mono text-foreground font-extrabold text-sm ml-1">
                {devOtp}
              </span>
            </p>
          </div>
        )}

        {step === "email" ? (
          <form onSubmit={handleRequestOtp} className="space-y-4 pt-2">
            <div>
              <label
                htmlFor="recovery-email"
                className="text-xs font-bold uppercase tracking-wider text-muted-foreground"
              >
                Correo electrónico
              </label>
              <div className="relative mt-1.5">
                <Input
                  id="recovery-email"
                  type="email"
                  required
                  placeholder="tuemail@ejemplo.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-9"
                  autoFocus
                />
                <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground pointer-events-none" />
              </div>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full h-11 bg-gold text-gold-foreground font-bold hover:bg-gold/90 transition-all cursor-pointer"
            >
              {loading ? "Enviando código…" : "Enviar código de verificación"}
            </Button>
          </form>
        ) : (
          <form onSubmit={handleResetPassword} className="space-y-4 pt-2">
            <div>
              <label
                htmlFor="otp-code"
                className="text-xs font-bold uppercase tracking-wider text-muted-foreground"
              >
                Código de 6 dígitos
              </label>
              <Input
                id="otp-code"
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                placeholder="123456"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                className="mt-1.5 font-mono text-base tracking-widest text-center"
                autoFocus
              />
            </div>

            <div>
              <label
                htmlFor="new-password"
                className="text-xs font-bold uppercase tracking-wider text-muted-foreground"
              >
                Nueva Contraseña
              </label>
              <Input
                id="new-password"
                type="password"
                required
                minLength={8}
                placeholder="Mínimo 8 caracteres"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="mt-1.5"
              />
            </div>

            <div>
              <label
                htmlFor="confirm-new-password"
                className="text-xs font-bold uppercase tracking-wider text-muted-foreground"
              >
                Confirmar Contraseña
              </label>
              <Input
                id="confirm-new-password"
                type="password"
                required
                minLength={8}
                placeholder="Repite la nueva contraseña"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="mt-1.5"
              />
            </div>

            <div className="flex items-center gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setStep("email")}
                className="border-white/20 bg-white/5 hover:bg-white/10 text-foreground cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4 mr-1" />
                Atrás
              </Button>
              <Button
                type="submit"
                disabled={loading}
                className="flex-1 bg-gold text-gold-foreground font-bold hover:bg-gold/90 cursor-pointer"
              >
                {loading ? "Actualizando…" : "Restablecer contraseña"}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
