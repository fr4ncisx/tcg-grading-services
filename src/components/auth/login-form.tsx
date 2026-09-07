"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Eye, EyeOff, ShieldCheck, KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GoogleAuthModal } from "@/components/auth/google-auth-modal";
import { ForgotPasswordModal } from "@/components/auth/forgot-password-modal";
import { safeDestination } from "@/lib/auth/safe-destination";

import { Logo } from "@/components/layout/logo";

interface LoginFormProps {
  initialNext?: string | null;
}

export function LoginForm({ initialNext }: LoginFormProps) {
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(() =>
    searchParams.get("error") === "disabled"
      ? "Tu cuenta ha sido desactivada por un administrador"
      : null,
  );
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [googleOpen, setGoogleOpen] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);

  const [resolvedNext] = useState<string | null>(
    () => searchParams.get("next") ?? initialNext ?? null,
  );

  function fillDemoCredentials(demoEmail: string, demoPass: string) {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError(null);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Correo electrónico inválido");
      return;
    }
    if (!password) {
      setError("La contraseña es obligatoria");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Credenciales incorrectas");
        setLoading(false);
        return;
      }
      const next = safeDestination(resolvedNext);
      window.location.assign(next);
    } catch {
      setError("Error de conexión con el servidor");
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md rounded-3xl border border-white/12 bg-card/85 p-6 sm:p-8 shadow-2xl backdrop-blur-2xl space-y-6">
      <div className="text-center space-y-2">
        <Logo size="lg" className="mb-4 justify-center" />
        <h1 className="font-heading text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
          Ingreso a Plataforma
        </h1>
        <p className="text-xs text-muted-foreground max-w-sm mx-auto">
          Ingresa con tu correo y contraseña para gestionar tus solicitudes y
          piezas certificadas.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {error && (
          <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs font-semibold text-destructive">
            {error}
          </div>
        )}

        <div className="space-y-1.5 text-left">
          <label
            htmlFor="email"
            className="text-xs font-semibold text-foreground/90 block"
          >
            Correo Electrónico
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="tuemail@ejemplo.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="h-11 w-full rounded-2xl border border-white/15 bg-card/80 px-4 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground/60 focus:border-gold/60 focus:ring-1 focus:ring-gold/30"
          />
        </div>

        <div className="space-y-1.5 text-left">
          <div className="flex items-center justify-between">
            <label
              htmlFor="password"
              className="text-xs font-semibold text-foreground/90 block"
            >
              Contraseña
            </label>
            <button
              type="button"
              onClick={() => setForgotOpen(true)}
              className="text-xs font-semibold text-gold hover:underline transition-colors cursor-pointer"
            >
              ¿Olvidaste tu clave?
            </button>
          </div>
          <div className="relative">
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-11 w-full rounded-2xl border border-white/15 bg-card/80 pl-4 pr-11 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground/60 focus:border-gold/60 focus:ring-1 focus:ring-gold/30"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer p-1"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        <Button
          type="submit"
          className="h-11 w-full rounded-2xl bg-gold text-xs font-bold text-gold-foreground hover:bg-gold/90 transition-all shadow-md cursor-pointer"
          disabled={loading}
        >
          {loading ? (
            <div className="flex items-center gap-2">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              <span>Validando credenciales...</span>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4" />
              <span>Iniciar Sesión</span>
            </div>
          )}
        </Button>
      </form>

      <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        <span className="h-px flex-1 bg-white/10" />
        <span>o</span>
        <span className="h-px flex-1 bg-white/10" />
      </div>

      <Button
        variant="outline"
        className="h-11 w-full rounded-2xl border-white/15 bg-white/2 hover:bg-white/2 text-xs font-semibold text-foreground transition-all cursor-pointer"
        onClick={() => setGoogleOpen(true)}
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          aria-hidden
          className="shrink-0 mr-2"
        >
          <path
            fill="#4285F4"
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1Z"
          />
          <path
            fill="#34A853"
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z"
          />
          <path
            fill="#FBBC05"
            d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84Z"
          />
          <path
            fill="#EA4335"
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52Z"
          />
        </svg>
        Continuar con Google
      </Button>

      <div className="pt-2 border-t border-white/10 space-y-2 text-left">
        <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
          <KeyRound className="h-3 w-3 text-gold" />
          <span>Acceso Rápido Demo:</span>
        </p>
        <div className="grid grid-cols-3 gap-1.5">
          <button
            type="button"
            onClick={() =>
              fillDemoCredentials("coleccionista@demo.rmc", "demo-collector")
            }
            className="px-2 py-1.5 rounded-xl border border-white/10 bg-white/2 hover:bg-white/2 hover:border-gold/30 text-[11px] font-medium text-foreground transition-all cursor-pointer text-center"
          >
            Usuario
          </button>
          <button
            type="button"
            onClick={() =>
              fillDemoCredentials("grader@demo.rmc", "demo-grader")
            }
            className="px-2 py-1.5 rounded-xl border border-white/10 bg-white/2 hover:bg-white/2 hover:border-gold/30 text-[11px] font-medium text-foreground transition-all cursor-pointer text-center"
          >
            Especialista
          </button>
          <button
            type="button"
            onClick={() => fillDemoCredentials("admin@demo.rmc", "demo-admin")}
            className="px-2 py-1.5 rounded-xl border border-white/10 bg-white/2 hover:bg-white/2 hover:border-gold/30 text-[11px] font-medium text-foreground transition-all cursor-pointer text-center"
          >
            Admin
          </button>
        </div>
      </div>

      <div className="pt-2 border-t border-white/10 text-center">
        <p className="text-xs text-muted-foreground">
          ¿No tienes una cuenta?{" "}
          <Link
            href="/signup"
            className="font-bold text-gold hover:underline transition-colors cursor-pointer"
          >
            Crea tu cuenta
          </Link>
        </p>
      </div>

      <GoogleAuthModal open={googleOpen} onOpenChange={setGoogleOpen} />
      <ForgotPasswordModal open={forgotOpen} onOpenChange={setForgotOpen} />
    </div>
  );
}

export function notifyLoginBlocked() {
  toast.error("Acceso restringido");
}
