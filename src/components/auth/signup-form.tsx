"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Eye,
  EyeOff,
  AlertCircle,
  ShieldCheck,
  UserCheck,
  Layers,
  Lock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { BirthDatePicker } from "@/components/auth/birth-date-picker";
import { SearchableCombobox } from "@/components/auth/searchable-combobox";
import { InternationalPhoneInput } from "@/components/auth/phone-input";
import { CountrySelect } from "@/components/auth/country-select";
import { COUNTRIES } from "@/lib/data/countries";
import { signupSchema } from "@/lib/auth/schemas";

function calculatePasswordStrength(password: string): {
  score: number;
  label: string;
  color: string;
  barClass: string;
} {
  if (!password) {
    return {
      score: 0,
      label: "",
      color: "text-muted-foreground",
      barClass: "bg-muted",
    };
  }
  let strength = 0;
  if (password.length >= 8) strength++;
  if (/[A-Z]/.test(password) || /[a-z]/.test(password)) strength++;
  if (/\d/.test(password)) strength++;
  if (/[^A-Za-z0-9]/.test(password)) strength++;

  if (strength <= 1) {
    return {
      score: 1,
      label: "Débil (mín. 8 caracteres)",
      color: "text-rose-400",
      barClass: "bg-rose-500 w-1/3",
    };
  }
  if (strength === 2 || strength === 3) {
    return {
      score: 2,
      label: "Aceptable",
      color: "text-amber-400",
      barClass: "bg-amber-400 w-2/3",
    };
  }
  return {
    score: 3,
    label: "Robusta",
    color: "text-emerald",
    barClass: "bg-emerald w-full",
  };
}

export function SignupForm() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [lastName, setLastName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [phone, setPhone] = useState("");
  const [phoneCountryCode, setPhoneCountryCode] = useState("");
  const [dni, setDni] = useState("");

  const [countryCode, setCountryCode] = useState("");
  const [countryQuery, setCountryQuery] = useState("");
  const [province, setProvince] = useState("");
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [street, setStreet] = useState("");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [acceptTerms, setAcceptTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const currentCountry = useMemo(() => {
    return COUNTRIES.find((c) => c.code === countryCode);
  }, [countryCode]);

  const availableProvinces = useMemo(() => {
    if (!countryQuery || countryQuery.trim() === "") return [];
    if (
      !currentCountry ||
      currentCountry.name.toLowerCase() !== countryQuery.toLowerCase()
    )
      return [];
    return currentCountry.provinces ?? [];
  }, [currentCountry, countryQuery]);

  const passwordStrength = calculatePasswordStrength(password);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!countryQuery) {
      setError("Por favor selecciona tu país de residencia");
      return;
    }

    if (!birthDate) {
      setError("Por favor completa tu fecha de nacimiento");
      return;
    }

    let day = 0;
    let month = 0;
    let year = 0;
    if (birthDate.includes("/")) {
      const parts = birthDate.split("/").map(Number);
      day = parts[0];
      month = parts[1];
      year = parts[2];
    } else if (birthDate.includes("-")) {
      const parts = birthDate.split("-").map(Number);
      year = parts[0];
      month = parts[1];
      day = parts[2];
    }

    const today = new Date();
    let age = today.getFullYear() - year;
    const monthDiff = today.getMonth() + 1 - month;
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < day)) {
      age--;
    }

    if (age < 18) {
      setError("Debes ser mayor de 18 años para crear una cuenta");
      return;
    }

    if (!acceptTerms) {
      setError(
        "Debes aceptar los Términos de Servicio y la Política de Privacidad",
      );
      return;
    }

    const payload = {
      name: name.trim(),
      lastName: lastName.trim(),
      birthDate,
      phone: phone.trim(),
      country: countryQuery,
      dni: dni.trim() || undefined,
      region: province.trim() || undefined,
      city: city.trim() || undefined,
      postalCode: postalCode.trim() || undefined,
      street: street.trim() || undefined,
      email: email.trim().toLowerCase(),
      password,
      confirmPassword,
      terms: acceptTerms,
    };

    const validation = signupSchema.safeParse(payload);
    if (!validation.success) {
      setError(
        validation.error.issues[0]?.message ?? "Datos de registro inválidos",
      );
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "No se pudo crear la cuenta");
        setLoading(false);
        return;
      }

      toast.success("¡Cuenta creada exitosamente!");
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Error de conexión con el servidor");
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-4xl mx-auto py-6 sm:py-10">
      <div className="text-center mb-8 space-y-2">
        <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
          Crea tu cuenta
        </h1>
        <p className="text-sm text-muted-foreground max-w-lg mx-auto">
          Completa tus datos para acceder al laboratorio de certificación y
          gestionar tus piezas.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-white/12 bg-card/85 p-6 sm:p-10 shadow-2xl backdrop-blur-2xl space-y-8"
      >
        {error && (
          <div className="flex items-center gap-3 rounded-2xl border border-destructive/40 bg-destructive/10 p-4 text-xs font-semibold text-destructive animate-in fade-in-0">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="space-y-4 border-b border-white/10 pb-6">
          <h2 className="font-heading text-xs font-bold uppercase tracking-wider text-gold flex items-center gap-2">
            <UserCheck className="h-4 w-4" />
            <span>1. Datos Personales</span>
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="name"
                className="text-xs font-semibold text-foreground/90 block"
              >
                Nombre <span className="text-gold font-bold">*</span>
              </label>
              <input
                id="name"
                type="text"
                required
                placeholder="Ej. Juan Carlos"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-11 w-full rounded-2xl border border-white/15 bg-card/80 px-4 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground/60 focus:border-gold/60 focus:ring-1 focus:ring-gold/30"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="lastName"
                className="text-xs font-semibold text-foreground/90 block"
              >
                Apellido <span className="text-gold font-bold">*</span>
              </label>
              <input
                id="lastName"
                type="text"
                required
                placeholder="Ej. Rossi"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="h-11 w-full rounded-2xl border border-white/15 bg-card/80 px-4 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground/60 focus:border-gold/60 focus:ring-1 focus:ring-gold/30"
              />
            </div>
          </div>

          <BirthDatePicker
            value={birthDate}
            onChange={(v) => setBirthDate(v)}
            required
          />
        </div>

        <div className="space-y-4 border-b border-white/10 pb-6">
          <h2 className="font-heading text-xs font-bold uppercase tracking-wider text-gold flex items-center gap-2">
            <Layers className="h-4 w-4" />
            <span>2. Ubicación y Contacto</span>
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <CountrySelect
              label="País de residencia"
              value={countryQuery}
              placeholder="Selecciona tu país..."
              onChange={(nameVal, codeVal) => {
                setCountryQuery(nameVal);
                setCountryCode(codeVal);
                setPhoneCountryCode(codeVal);
                setProvince("");
              }}
              required
            />

            <InternationalPhoneInput
              label="Teléfono de contacto"
              value={phone}
              onChange={setPhone}
              selectedCountryCode={phoneCountryCode}
              onCountryChange={(c) => {
                setPhoneCountryCode(c.code);
                if (!countryQuery) {
                  setCountryQuery(c.name);
                  setCountryCode(c.code);
                }
              }}
              required
            />
          </div>

          {countryQuery.toLowerCase() === "argentina" && (
            <div className="grid gap-4 sm:grid-cols-2 animate-in fade-in-0">
              <div className="space-y-1.5">
                <label
                  htmlFor="dni"
                  className="text-xs font-semibold text-foreground/90 block"
                >
                  DNI / Documento Nacional{" "}
                  <span className="text-gold font-bold">*</span>
                </label>
                <input
                  id="dni"
                  type="text"
                  required
                  inputMode="numeric"
                  placeholder="Ej. 38123456"
                  value={dni}
                  onChange={(e) =>
                    setDni(e.target.value.replace(/\D/g, "").slice(0, 8))
                  }
                  className="h-11 w-full rounded-2xl border border-white/15 bg-card/80 px-4 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground/60 font-mono focus:border-gold/60 focus:ring-1 focus:ring-gold/30"
                />
              </div>

              <SearchableCombobox
                id="signup-province"
                label="Provincia"
                placeholder="Selecciona provincia..."
                items={availableProvinces}
                value={province}
                onChange={setProvince}
                required
              />
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="city"
                className="text-xs font-semibold text-foreground/90 block"
              >
                Localidad / Ciudad
              </label>
              <input
                id="city"
                type="text"
                placeholder="Ej. Rosario"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="h-11 w-full rounded-2xl border border-white/15 bg-card/80 px-4 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground/60 focus:border-gold/60 focus:ring-1 focus:ring-gold/30"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="postalCode"
                className="text-xs font-semibold text-foreground/90 block"
              >
                Código Postal
              </label>
              <input
                id="postalCode"
                type="text"
                placeholder="Ej. 1414"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                className="h-11 w-full rounded-2xl border border-white/15 bg-card/80 px-4 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground/60 font-mono focus:border-gold/60 focus:ring-1 focus:ring-gold/30"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="street"
              className="text-xs font-semibold text-foreground/90 block"
            >
              Dirección de entrega (Calle y Altura)
            </label>
            <input
              id="street"
              type="text"
              placeholder="Ej. Av. Santa Fe 1234, Piso 4B"
              value={street}
              onChange={(e) => setStreet(e.target.value)}
              className="h-11 w-full rounded-2xl border border-white/15 bg-card/80 px-4 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground/60 focus:border-gold/60 focus:ring-1 focus:ring-gold/30"
            />
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="font-heading text-xs font-bold uppercase tracking-wider text-gold flex items-center gap-2">
            <Lock className="h-4 w-4" />
            <span>3. Credenciales de Seguridad</span>
          </h2>

          <div className="space-y-1.5">
            <label
              htmlFor="email"
              className="text-xs font-semibold text-foreground/90 block"
            >
              Correo Electrónico <span className="text-gold font-bold">*</span>
            </label>
            <input
              id="email"
              type="email"
              required
              placeholder="tuemail@ejemplo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-11 w-full rounded-2xl border border-white/15 bg-card/80 px-4 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground/60 focus:border-gold/60 focus:ring-1 focus:ring-gold/30"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="password"
                className="text-xs font-semibold text-foreground/90 block"
              >
                Contraseña <span className="text-gold font-bold">*</span>
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="Mínimo 8 caracteres"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-11 w-full rounded-2xl border border-white/15 bg-card/80 pl-4 pr-11 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground/60 focus:border-gold/60 focus:ring-1 focus:ring-gold/30"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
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

            <div className="space-y-1.5">
              <label
                htmlFor="confirmPassword"
                className="text-xs font-semibold text-foreground/90 block"
              >
                Confirmar Contraseña{" "}
                <span className="text-gold font-bold">*</span>
              </label>
              <div className="relative">
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  placeholder="Repite la contraseña"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="h-11 w-full rounded-2xl border border-white/15 bg-card/80 pl-4 pr-11 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground/60 focus:border-gold/60 focus:ring-1 focus:ring-gold/30"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer p-1"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
          </div>

          {password && (
            <div className="space-y-1.5 pt-1">
              <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${passwordStrength.barClass}`}
                />
              </div>
              <div className="flex justify-between items-center text-[11px]">
                <span className="text-muted-foreground">
                  Requisitos: mín. 8 caracteres, 1 mayúscula, 1 número
                </span>
                <span className={`font-bold ${passwordStrength.color}`}>
                  {passwordStrength.label}
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="pt-2">
          <label className="flex items-start gap-3 text-xs text-muted-foreground cursor-pointer select-none">
            <input
              type="checkbox"
              required
              checked={acceptTerms}
              onChange={(e) => setAcceptTerms(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded-md border-border bg-background text-gold focus:ring-gold/40 cursor-pointer"
            />
            <span>
              Acepto los{" "}
              <Link
                href="/terms"
                target="_blank"
                className="font-bold text-gold hover:underline"
              >
                Términos de Servicio
              </Link>{" "}
              y la{" "}
              <Link
                href="/privacy-policy"
                target="_blank"
                className="font-bold text-gold hover:underline"
              >
                Política de Privacidad
              </Link>{" "}
              de Royal Mint Certification.
            </span>
          </label>
        </div>

        <Button
          type="submit"
          disabled={loading}
          className="h-12 w-full rounded-2xl bg-gold text-sm font-bold text-gold-foreground hover:bg-gold/90 hover:scale-[1.01] transition-all shadow-xl cursor-pointer"
        >
          {loading ? (
            <div className="flex items-center gap-2">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              <span>Creando cuenta...</span>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4" />
              <span>Crear Cuenta</span>
            </div>
          )}
        </Button>

        <div className="text-center pt-2">
          <span className="text-xs text-muted-foreground">
            ¿Ya tienes una cuenta registrada?{" "}
          </span>
          <Link
            href="/login"
            className="text-xs font-bold text-gold hover:underline transition-colors cursor-pointer"
          >
            Inicia sesión aquí
          </Link>
        </div>
      </form>
    </div>
  );
}
