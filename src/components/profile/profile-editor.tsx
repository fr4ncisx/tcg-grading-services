"use client";

import { useState, useRef, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Trash2,
  X,
  Check,
  ChevronDown,
  Calendar,
  Download,
  KeyRound,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { InternationalPhoneInput } from "@/components/auth/phone-input";
import { CountrySelect } from "@/components/auth/country-select";
import type { Address, User } from "@/lib/data/types";

type ProfileTab = "personal" | "address" | "security";

interface ProfileEditorProps {
  initialUser: User;
  initialAddress: Address | null;
}

interface ProfileFormState {
  name: string;
  lastName: string;
  phone: string;
  dni: string;
  birthDate: string;
  country: string;
  region: string;
  city: string;
  postalCode: string;
  street: string;
}

const tabs: Array<{ id: ProfileTab; label: string }> = [
  { id: "personal", label: "Datos personales" },
  { id: "address", label: "Domicilio y Envío" },
  { id: "security", label: "Seguridad y contraseña" },
];

function initialFormState(
  user: User,
  address: Address | null,
): ProfileFormState {
  return {
    name: user.name ?? "",
    lastName: user.lastName ?? "",
    phone: (user.phone ?? "").replace(/\D/g, ""),
    dni: user.dni ?? "",
    birthDate: user.birthDate ?? "",
    country: address?.country ?? user.country ?? "Argentina",
    region: address?.region ?? "",
    city: address?.city ?? "",
    postalCode: address?.postalCode ?? "",
    street: address?.street ?? "",
  };
}

export function ProfileEditor({
  initialUser,
  initialAddress,
}: ProfileEditorProps) {
  const [activeTab, setActiveTab] = useState<ProfileTab>("personal");
  const [form, setForm] = useState(() =>
    initialFormState(initialUser, initialAddress),
  );
  const [isSaving, setIsSaving] = useState(false);
  const [isSavedSuccess, setIsSavedSuccess] = useState(false);
  const [lastSavedTime, setLastSavedTime] = useState<string | null>(null);

  function updateField(field: keyof ProfileFormState, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    try {
      const response = await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const body = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;
      if (!response.ok)
        throw new Error(body?.error ?? "No se pudo actualizar el perfil");
      setIsSavedSuccess(true);
      const now = new Date();
      const hours = String(now.getHours()).padStart(2, "0");
      const minutes = String(now.getMinutes()).padStart(2, "0");
      setLastSavedTime(`${hours}:${minutes} hs`);
      toast.success("Perfil actualizado correctamente");
      setTimeout(() => {
        setIsSavedSuccess(false);
      }, 3500);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "No se pudo actualizar el perfil",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className="mt-8 max-w-4xl">
      <div className="border-b border-border">
        <div
          className="flex flex-col gap-1 sm:flex-row sm:gap-6"
          role="tablist"
          aria-label="Secciones del perfil"
        >
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              aria-pressed={activeTab === tab.id}
              aria-label={tab.label}
              className={`border-b-2 px-1 py-3 text-left text-label shadow-2xs transition-colors focus-visible:ring-2 focus-visible:ring-primary ${activeTab === tab.id ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-border bg-card p-5 shadow-sm sm:p-7">
        {activeTab === "security" ? (
          <div className="space-y-10">
            <SecuritySection hasPassword={Boolean(initialUser.passwordHash)} />
            <DataPortabilitySection />
            <AccountDeletionSection />
          </div>
        ) : (
          <form className="space-y-6" onSubmit={saveProfile}>
            <div>
              <h2 className="text-h2 font-semibold">
                {activeTab === "personal"
                  ? "Datos personales"
                  : "Domicilio y envío"}
              </h2>
              <p className="mt-1 text-body text-muted-foreground">
                {activeTab === "personal"
                  ? "Mantené actualizada la información de tu cuenta."
                  : "Usaremos estos datos para recibir y devolver tus cartas."}
              </p>
            </div>

            {activeTab === "personal" ? (
              <div className="grid gap-5 sm:grid-cols-2">
                <Field
                  label="Nombre"
                  id="name"
                  placeholder="Ej. Juan Carlos"
                  value={form.name}
                  onChange={(value) =>
                    updateField(
                      "name",
                      value.replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s'-]/g, ""),
                    )
                  }
                  required
                />
                <Field
                  label="Apellido"
                  id="lastName"
                  placeholder="Ej. Rossi"
                  value={form.lastName}
                  onChange={(value) =>
                    updateField(
                      "lastName",
                      value.replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s'-]/g, ""),
                    )
                  }
                  required
                />
                <Field
                  label="Correo electrónico"
                  id="email"
                  placeholder="tuemail@ejemplo.com"
                  value={initialUser.email}
                  onChange={() => undefined}
                  type="email"
                  disabled
                />
                <InternationalPhoneInput
                  id="phone"
                  name="phone"
                  label="Teléfono"
                  value={form.phone}
                  onChange={(value) =>
                    updateField("phone", value.replace(/\D/g, ""))
                  }
                  required
                />
                <Field
                  label="DNI"
                  id="dni"
                  placeholder="Ej. 38123456"
                  value={form.dni}
                  onChange={(value) =>
                    updateField("dni", value.replace(/\D/g, ""))
                  }
                  inputMode="numeric"
                />
                <Field
                  label="Fecha de nacimiento"
                  id="birthDate"
                  placeholder="AAAA-MM-DD"
                  value={form.birthDate}
                  onChange={(value) => updateField("birthDate", value)}
                  type="date"
                />
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Field
                    label="Calle y número"
                    id="street"
                    placeholder="Ej. Av. Santa Fe 1234, Piso 4B"
                    value={form.street}
                    onChange={(value) => updateField("street", value)}
                    required
                  />
                </div>
                <Field
                  label="Localidad"
                  id="city"
                  placeholder="Ej. Rosario"
                  value={form.city}
                  onChange={(value) => updateField("city", value)}
                  required
                />
                <Field
                  label="Provincia"
                  id="region"
                  placeholder="Ej. Santa Fe"
                  value={form.region}
                  onChange={(value) => updateField("region", value)}
                  required
                />
                <Field
                  label="Código postal"
                  id="postalCode"
                  placeholder="Ej. 1414"
                  value={form.postalCode}
                  onChange={(value) =>
                    updateField(
                      "postalCode",
                      value.replace(/\D/g, "").slice(0, 5),
                    )
                  }
                  inputMode="numeric"
                  required
                />
                <CountrySelect
                  id="country"
                  label="País"
                  value={form.country}
                  onChange={(name) => updateField("country", name)}
                  required
                />
              </div>
            )}

            <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-3 border-t border-border pt-5">
              <div>
                {lastSavedTime && (
                  <p className="text-xs text-muted-foreground/80 font-mono tabular-nums">
                    Última actualización: {lastSavedTime}
                  </p>
                )}
              </div>
              <Button
                type="submit"
                disabled={isSaving}
                className={
                  isSavedSuccess
                    ? "bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition-all shadow-sm"
                    : ""
                }
              >
                {isSaving ? (
                  "Guardando..."
                ) : isSavedSuccess ? (
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="h-4 w-4 text-white" />
                    ¡Cambios guardados!
                  </span>
                ) : activeTab === "personal" ? (
                  "Guardar Cambios"
                ) : (
                  "Guardar Dirección"
                )}
              </Button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}

interface FieldProps {
  label: string;
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  disabled?: boolean;
  required?: boolean;
  inputMode?:
    | "text"
    | "numeric"
    | "tel"
    | "email"
    | "url"
    | "search"
    | "decimal"
    | "none";
}

function Field({
  label,
  id,
  value,
  onChange,
  placeholder,
  type = "text",
  disabled = false,
  required = false,
  inputMode,
}: FieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <label className="space-y-2 block">
      <span className="text-label text-muted-foreground flex items-center gap-1">
        <span>{label}</span>
        {required && (
          <span className="text-destructive font-bold" aria-hidden="true">
            *
          </span>
        )}
      </span>
      <div className="relative">
        <Input
          ref={inputRef}
          id={id}
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          disabled={disabled}
          required={required}
          inputMode={inputMode}
          className={
            type === "date"
              ? "pr-10 cursor-pointer [&::-webkit-calendar-picker-indicator]:hidden"
              : ""
          }
        />
        {type === "date" && (
          <button
            type="button"
            tabIndex={-1}
            onClick={() => inputRef.current?.showPicker?.()}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-gold transition-colors cursor-pointer"
            aria-label="Abrir selector de fecha"
          >
            <Calendar className="h-4 w-4" />
          </button>
        )}
      </div>
    </label>
  );
}

function SecuritySection({ hasPassword }: { hasPassword: boolean }) {
  const [stage, setStage] = useState<"credentials" | "otp">("credentials");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function validateCredentials() {
    if (newPassword.length < 8) {
      setError("La nueva contraseña debe tener al menos 8 caracteres");
      return false;
    }
    if (newPassword !== confirmPassword) {
      setError("Las contraseñas no coinciden");
      return false;
    }
    setError("");
    return true;
  }

  async function confirmPasswordChange(code: string) {
    const verifyResponse = await fetch("/api/auth/otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "verify_password_otp", otpCode: code }),
    });
    if (!verifyResponse.ok) {
      const body = (await verifyResponse.json().catch(() => null)) as {
        error?: string;
      } | null;
      throw new Error(body?.error ?? "Código inválido o expirado");
    }
    const changeResponse = await fetch("/api/auth/change-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
    });
    if (!changeResponse.ok) {
      const body = (await changeResponse.json().catch(() => null)) as {
        error?: string;
      } | null;
      throw new Error(body?.error ?? "No se pudo actualizar la contraseña");
    }
  }

  async function requestOtp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!validateCredentials()) return;
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/auth/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "request_password_otp" }),
      });
      const body = (await response.json().catch(() => null)) as {
        devOtp?: string;
        error?: string;
      } | null;
      if (!response.ok)
        throw new Error(body?.error ?? "No se pudo solicitar el código");
      if (!hasPassword && body?.devOtp) {
        await confirmPasswordChange(body.devOtp);
        toast.success("Contraseña creada");
        return;
      }
      if (body?.devOtp) setOtp(body.devOtp);
      setStage("otp");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "No se pudo actualizar la contraseña",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function confirmOtp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setError("");
    try {
      await confirmPasswordChange(otp);
      toast.success("Contraseña actualizada con éxito");
      setStage("credentials");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setOtp("");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "No se pudo confirmar el código",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function cancelOtp() {
    setStage("credentials");
    setOtp("");
    setError("");
  }

  if (stage === "otp") {
    return (
      <form className="space-y-6" onSubmit={confirmOtp}>
        <div>
          <h2 className="text-h2 font-semibold">
            Confirmar cambio de contraseña
          </h2>
          <p className="mt-1 text-body text-muted-foreground">
            Ingresa el código de verificación para completar la actualización.
          </p>
        </div>
        <Field
          label="Código de verificación"
          id="otpInput"
          value={otp}
          onChange={(value) => setOtp(value.replace(/\D/g, "").slice(0, 6))}
          inputMode="numeric"
          required
        />
        {error ? (
          <p className="text-body text-destructive" role="alert">
            {error}
          </p>
        ) : null}
        <div className="flex flex-wrap justify-end gap-3 border-t border-border pt-5">
          <Button type="button" variant="outline" onClick={cancelOtp}>
            Cancelar
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Confirmando..." : "Confirmar Cambio"}
          </Button>
        </div>
      </form>
    );
  }

  return (
    <form className="space-y-6" onSubmit={requestOtp}>
      <div>
        <h2 className="text-h2 font-semibold">
          {hasPassword ? "Cambiar Contraseña" : "Crear Contraseña de Acceso"}
        </h2>
        <p className="mt-1 text-body text-muted-foreground">
          Usá una contraseña única para proteger el acceso a tu cuenta.
        </p>
      </div>
      {hasPassword ? (
        <Field
          label="Contraseña actual"
          id="currentPassword"
          placeholder="Tu contraseña actual"
          value={currentPassword}
          onChange={setCurrentPassword}
          type="password"
          required
        />
      ) : null}
      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          label="Nueva contraseña"
          id="newPassword"
          placeholder="Mínimo 8 caracteres"
          value={newPassword}
          onChange={setNewPassword}
          type="password"
          required
        />
        <Field
          label="Confirmar contraseña"
          id="confirmPassword"
          placeholder="Repite la nueva contraseña"
          value={confirmPassword}
          onChange={setConfirmPassword}
          type="password"
          required
        />
      </div>
      {error ? (
        <p className="text-body text-destructive" role="alert">
          {error}
        </p>
      ) : null}
      <div className="flex justify-end border-t border-border pt-5">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting
            ? "Procesando..."
            : hasPassword
              ? "Validar y Actualizar Contraseña"
              : "Crear Contraseña"}
        </Button>
      </div>
    </form>
  );
}

function DataPortabilitySection() {
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [requestingOtp, setRequestingOtp] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleRequestOtp() {
    setRequestingOtp(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/export-data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "request_otp" }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(
          data.error ?? "No se pudo solicitar el código de verificación",
        );
        return;
      }
      toast.success(
        data.devOtp
          ? `Código de verificación enviado. DEV: ${data.devOtp}`
          : "Código de verificación enviado a tu correo electrónico",
      );
      setIsOpen(true);
    } catch {
      setError("Error de conexión al solicitar el código");
    } finally {
      setRequestingOtp(false);
    }
  }

  async function handleVerifyAndDownload(e: FormEvent) {
    e.preventDefault();
    if (!otpCode) {
      setError("Debes ingresar el código de verificación");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/export-data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "verify_and_export",
          otpCode: otpCode.trim(),
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "Código inválido o expirado");
        return;
      }
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "royal-data-export.json";
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast.success("Expediente personal descargado exitosamente");
      setIsOpen(false);
      setOtpCode("");
    } catch {
      setError("Error de conexión al descargar el expediente");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="rounded-xl border border-border/80 bg-card/60 overflow-hidden transition-all">
      <button
        type="button"
        onClick={() => setIsExpanded((prev) => !prev)}
        className="w-full flex items-center justify-between p-4 text-left transition-colors hover:bg-white/2 cursor-pointer select-none"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gold/15 text-gold">
            <Download className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-heading text-sm font-bold text-foreground">
              Portabilidad de datos personales
            </h3>
            <p className="text-[11px] text-muted-foreground">
              Descarga estructurada de expediente en formato JSON interoperable
            </p>
          </div>
        </div>
        <ChevronDown
          className={`h-4 w-4 text-muted-foreground transition-transform duration-200 ${
            isExpanded ? "rotate-180 text-foreground" : ""
          }`}
        />
      </button>

      {isExpanded && (
        <div className="p-4 pt-2 border-t border-border/60 space-y-3 animate-in fade-in-0 duration-150">
          <p className="text-xs text-muted-foreground leading-relaxed">
            Conforme al Artículo 20 del Reglamento General de Protección de
            Datos (RGPD) y la Ley 25.326, dispones del derecho a obtener una
            copia íntegra y legible por máquina de tus datos personales,
            direcciones de envío registradas, historial de órdenes y
            certificaciones de cartas. Por motivos de seguridad patrimonial, se
            despacha un código de verificación de 6 dígitos a tu casilla antes
            de emitir la descarga.
          </p>

          <div className="pt-1">
            <button
              type="button"
              onClick={handleRequestOtp}
              disabled={requestingOtp}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-gold/40 bg-gold/10 px-3.5 text-xs font-bold text-gold hover:bg-gold/20 transition-all cursor-pointer shadow-xs disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              <span>
                {requestingOtp
                  ? "Generando código..."
                  : "Solicitar Descarga de Datos"}
              </span>
            </button>
          </div>
        </div>
      )}

      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div className="relative w-full max-w-md rounded-2xl border border-gold/40 bg-[#16191f] p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2 text-gold">
                <KeyRound className="h-5 w-5" />
                <h4 className="font-heading text-base font-bold text-foreground">
                  Validación de Seguridad OTP
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="text-xs text-muted-foreground leading-relaxed">
              Ingresa el código de 6 dígitos enviado a tu correo electrónico
              para autorizar la exportación de tu expediente numismático y
              personal:
            </p>

            <form onSubmit={handleVerifyAndDownload} className="space-y-4">
              <div>
                <label
                  htmlFor="export-otp"
                  className="block text-[11px] font-bold uppercase tracking-wider text-muted-foreground"
                >
                  Código de 6 Dígitos
                </label>
                <input
                  id="export-otp"
                  type="text"
                  required
                  maxLength={6}
                  placeholder="Ej. 849201"
                  value={otpCode}
                  onChange={(e) =>
                    setOtpCode(e.target.value.replace(/\D/g, ""))
                  }
                  className="mt-1.5 h-10 w-full rounded-lg border border-white/15 bg-background px-3 font-mono text-base tracking-widest text-foreground outline-none focus:border-gold focus:ring-1 focus:ring-gold"
                />
              </div>

              {error && (
                <p className="text-xs font-semibold text-destructive">
                  {error}
                </p>
              )}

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
                  disabled={submitting || otpCode.length < 6}
                  className="flex-1 rounded-lg bg-gold px-4 py-2.5 text-xs font-bold text-gold-foreground transition-all hover:bg-gold/90 disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? "Verificando..." : "Descargar Archivo JSON"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}

function AccountDeletionSection() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete(e: FormEvent) {
    e.preventDefault();
    if (!password) {
      setError("Debes ingresar tu contraseña para confirmar.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/delete-account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "No se pudo procesar la solicitud");
        return;
      }
      toast.success(
        "Solicitud de baja confirmada. Dispones de 30 días corridos para reactivar tu cuenta iniciando sesión.",
      );
      setIsOpen(false);
      router.push("/login");
    } catch {
      setError("Error de conexión al procesar la baja");
    } finally {
      setSubmitting(false);
    }
  }

  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <section className="rounded-xl border border-destructive/20 bg-destructive/10 overflow-hidden transition-all">
      <button
        type="button"
        onClick={() => setIsExpanded((prev) => !prev)}
        className="w-full flex items-center justify-between p-4 text-left transition-colors hover:bg-destructive/10 cursor-pointer select-none"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-destructive/15 text-destructive">
            <AlertTriangle className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-heading text-sm font-bold text-foreground">
              Opciones avanzadas y eliminación de cuenta
            </h3>
            <p className="text-[11px] text-muted-foreground">
              Gestión de baja definitiva y protocolo de período de gracia
            </p>
          </div>
        </div>
        <ChevronDown
          className={`h-4 w-4 text-muted-foreground transition-transform duration-200 ${
            isExpanded ? "rotate-180 text-foreground" : ""
          }`}
        />
      </button>

      {isExpanded && (
        <div className="p-4 pt-2 border-t border-destructive/15 space-y-3 animate-in fade-in-0 duration-150">
          <p className="text-xs text-muted-foreground leading-relaxed">
            Al confirmar la solicitud de baja, dispondrás de un período de
            gracia de 30 días corridos para reactivar tu cuenta simplemente
            iniciando sesión. Si transcurren los 30 días sin iniciar sesión, tu
            cuenta y todos tus datos personales serán eliminados y anonimizados
            de forma definitiva e irreversible.
          </p>

          <div className="pt-1">
            <button
              type="button"
              onClick={() => {
                setPassword("");
                setError(null);
                setIsOpen(true);
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 text-xs font-bold text-red-400 hover:bg-red-600 hover:text-white transition-all cursor-pointer shadow-xs"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Solicitar Eliminación de Cuenta</span>
            </button>
          </div>
        </div>
      )}

      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div className="relative w-full max-w-md rounded-2xl border border-destructive/40 bg-[#16191f] p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2 text-destructive">
                <AlertTriangle className="h-5 w-5" />
                <h4 className="font-heading text-base font-bold text-foreground">
                  Confirmar Eliminación de Cuenta
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="text-xs text-muted-foreground leading-relaxed">
              Para validar tu identidad e iniciar el período de gracia de 30
              días corridos, ingresá tu contraseña actual:
            </p>

            <form onSubmit={handleDelete} className="space-y-4">
              <div>
                <label
                  htmlFor="delete-password"
                  className="block text-[11px] font-bold uppercase tracking-wider text-muted-foreground"
                >
                  Contraseña Actual
                </label>
                <input
                  id="delete-password"
                  type="password"
                  required
                  placeholder="Tu contraseña actual"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-lg border border-white/15 bg-background px-3 text-sm text-foreground outline-none focus:border-destructive focus:ring-1 focus:ring-destructive"
                />
              </div>

              {error && (
                <p className="text-xs font-semibold text-destructive">
                  {error}
                </p>
              )}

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
                  disabled={submitting || !password}
                  className="flex-1 rounded-lg bg-destructive px-4 py-2.5 text-xs font-bold text-destructive-foreground transition-all hover:bg-destructive/90 disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? "Procesando…" : "Confirmar Baja (30 Días)"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
