"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, Sparkles, Award } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface GoogleAuthModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const DEMO_ACCOUNTS = [
  {
    label: "Usuario Demo",
    roleLabel: "Usuario",
    name: "Valeria",
    lastName: "Montenegro",
    email: "coleccionista@demo.rmc",
    role: "collector",
    badgeClass: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    avatarBg: "bg-blue-500/20 text-blue-300",
  },
  {
    label: "Mesa de Graduación y Evaluación",
    roleLabel: "Evaluador Técnico",
    name: "Mateo",
    lastName: "Silva",
    email: "grader@demo.rmc",
    role: "grader",
    badgeClass: "bg-emerald/10 text-emerald border-emerald/20",
    avatarBg: "bg-emerald/20 text-emerald",
  },
  {
    label: "Administración General",
    roleLabel: "Super Admin",
    name: "Victoria",
    lastName: "Becker",
    email: "admin@demo.rmc",
    role: "admin",
    badgeClass: "bg-gold/10 text-gold border-gold/20",
    avatarBg: "bg-gold/20 text-gold",
  },
  {
    label: "Usuario Nuevo (Sin Onboarding)",
    roleLabel: "Nuevo",
    name: "Sofía",
    lastName: "Rossi",
    email: "sofia.rossi@gmail.com",
    role: "collector",
    badgeClass: "bg-purple-500/10 text-purple-400 border-purple-500/20",
    avatarBg: "bg-purple-500/20 text-purple-300",
  },
];

export function GoogleAuthModal({ open, onOpenChange }: GoogleAuthModalProps) {
  const router = useRouter();
  const [showCustom, setShowCustom] = useState(false);
  const [name, setName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  async function authenticate(payload: {
    email: string;
    name: string;
    lastName?: string;
  }) {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/google", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoading(false);
        return;
      }
      router.push(data.requiresOnboarding ? "/onboarding" : "/dashboard");
      router.refresh();
    } catch {
      setLoading(false);
    }
  }

  function handleCustomContinue() {
    if (!name.trim() || !email.trim()) return;
    void authenticate({ email, name, lastName });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Acceder con Google</DialogTitle>
          <DialogDescription>
            Selecciona una cuenta de prueba para acceder con los diferentes
            roles del laboratorio numismático.
          </DialogDescription>
        </DialogHeader>

        {!showCustom ? (
          <ul className="space-y-2.5">
            {DEMO_ACCOUNTS.map((account) => (
              <li key={account.email}>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() =>
                    void authenticate({
                      email: account.email,
                      name: account.name,
                      lastName: account.lastName,
                    })
                  }
                  className="flex w-full items-center justify-between gap-3 rounded-2xl border border-white/10 bg-card/60 p-3 text-left shadow-sm transition-all duration-200 hover:border-gold/30 hover:bg-white/5 hover:-translate-y-0.5 active:scale-[0.98] disabled:opacity-50 cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-heading text-xs font-bold ${account.avatarBg}`}
                    >
                      {account.name[0]}
                      {account.lastName[0]}
                    </span>
                    <span className="min-w-0 space-y-0.5">
                      <span className="block truncate text-xs font-bold text-foreground">
                        {account.name} {account.lastName}
                      </span>
                      <span className="block truncate text-[11px] text-muted-foreground font-mono">
                        {account.email}
                      </span>
                    </span>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold shrink-0 ${account.badgeClass}`}
                  >
                    {account.role === "admin" ? (
                      <Award className="h-3 w-3" />
                    ) : account.role === "grader" ? (
                      <ShieldCheck className="h-3 w-3" />
                    ) : (
                      <Sparkles className="h-3 w-3" />
                    )}
                    {account.roleLabel}
                  </span>
                </button>
              </li>
            ))}
            <li>
              <button
                type="button"
                onClick={() => setShowCustom(true)}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-white/15 p-2.5 text-center text-xs font-semibold text-muted-foreground transition-colors hover:border-gold/40 hover:text-foreground cursor-pointer"
              >
                <span>+ Usar otra cuenta personalizada</span>
              </button>
            </li>
          </ul>
        ) : (
          <div className="space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="g-name"
                  className="text-xs font-bold text-muted-foreground"
                >
                  Nombre
                </label>
                <Input
                  id="g-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="given-name"
                  className="mt-1"
                />
              </div>
              <div>
                <label
                  htmlFor="g-last"
                  className="text-xs font-bold text-muted-foreground"
                >
                  Apellido
                </label>
                <Input
                  id="g-last"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  autoComplete="family-name"
                  className="mt-1"
                />
              </div>
            </div>
            <div>
              <label
                htmlFor="g-email"
                className="text-xs font-bold text-muted-foreground"
              >
                Correo electrónico de Google
              </label>
              <Input
                id="g-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tunombre@gmail.com"
                autoComplete="email"
                className="mt-1"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="ghost" onClick={() => setShowCustom(false)}>
                Volver
              </Button>
              <Button
                onClick={handleCustomContinue}
                disabled={!name.trim() || !email.trim() || loading}
              >
                Continuar
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
