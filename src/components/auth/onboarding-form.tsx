"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { BirthDatePicker } from "@/components/auth/birth-date-picker";
import { SearchableCombobox } from "@/components/auth/searchable-combobox";
import { InternationalPhoneInput } from "@/components/auth/phone-input";
import { LogoutButton } from "@/components/app/logout-button";
import { COUNTRIES } from "@/lib/data/countries";
import {
  ARGENTINE_PROVINCES,
  citiesForProvince,
} from "@/lib/data/argentina-locations";

const LOCATION_ITEMS = [
  ...ARGENTINE_PROVINCES,
  ...ARGENTINE_PROVINCES.flatMap((p) =>
    citiesForProvince(p).map((c) => `${c}, ${p}`),
  ),
];

function resolveRegion(localidad: string): string {
  const match = [...LOCATION_ITEMS]
    .filter((item) => item.includes(","))
    .find((item) =>
      item.toLowerCase().startsWith(localidad.trim().toLowerCase()),
    );
  if (match) return match.split(", ")[1];
  if (/caba|ciudad aut/i.test(localidad))
    return "Ciudad Autónoma de Buenos Aires";
  return localidad.trim();
}

interface OnboardingFormProps {
  user: { name: string; lastName: string; email: string };
}

export function OnboardingForm({ user }: OnboardingFormProps) {
  const router = useRouter();
  const [name, setName] = useState(user.name);
  const [lastName, setLastName] = useState(user.lastName);
  const [birthDate, setBirthDate] = useState("");
  const [phone, setPhone] = useState("");
  const [phoneCountryCode, setPhoneCountryCode] = useState("AR");
  const [localidad, setLocalidad] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [birthError, setBirthError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const data = new FormData(event.currentTarget);

    if (!/^\d{2}\/\d{2}\/\d{4}$/.test(birthDate)) {
      setError("Por favor completa todos los campos requeridos");
      setBirthError("Ingresa una fecha de nacimiento válida (DD/MM/AAAA)");
      return;
    }
    setBirthError(null);
    const [day, month, year] = birthDate.split("/").map(Number);
    const today = new Date();
    let age = today.getFullYear() - year;
    const m = today.getMonth() + 1 - month;
    if (m < 0 || (m === 0 && today.getDate() < day)) age--;
    if (age < 18) {
      setError("Debes ser mayor de 18 años para operar en la plataforma");
      return;
    }
    if (!localidad.trim()) {
      setError("Selecciona tu localidad");
      return;
    }

    const selectedPhoneCountry = COUNTRIES.find(
      (c) => c.code === phoneCountryCode,
    );
    const fullPhone = phone.trim()
      ? `${selectedPhoneCountry?.dialCode ?? "+54"} ${phone.trim()}`
      : "";

    setLoading(true);
    try {
      const res = await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          lastName,
          phone: fullPhone,
          dni: data.get("dni"),
          birthDate: `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
          country: "Argentina",
          region: resolveRegion(localidad),
          city: localidad.trim(),
          postalCode: data.get("postalCode"),
          street: data.get("street"),
        }),
      });
      const body = await res.json();
      if (!res.ok) {
        setError(body.error ?? "No se pudo completar el registro");
        setLoading(false);
        toast.error("Revisa los campos del formulario");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Error de conexión. Intenta nuevamente.");
      setLoading(false);
    }
  }

  return (
    <div>
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 rounded-lg bg-muted/40 p-3 text-xs shadow-xs">
          <label>
            <span className="block text-label text-muted-foreground">
              Nombre
            </span>
            <input
              id="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
              aria-required="true"
              autoComplete="given-name"
              className="mt-1 h-9 w-full rounded-md border border-input bg-background px-2 text-sm shadow-2xs outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />
          </label>
          <label>
            <span className="block text-label text-muted-foreground">
              Apellido
            </span>
            <input
              id="lastName"
              value={lastName}
              onChange={(event) => setLastName(event.target.value)}
              required
              aria-required="true"
              autoComplete="family-name"
              className="mt-1 h-9 w-full rounded-md border border-input bg-background px-2 text-sm shadow-2xs outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />
          </label>
          <p className="col-span-1 sm:col-span-2">
            <span className="block text-label text-muted-foreground">
              Correo
            </span>
            <span className=" text-xs tabular-nums">{user.email}</span>
          </p>
        </div>

        <BirthDatePicker
          value={birthDate}
          onChange={setBirthDate}
          error={birthError}
        />

        <InternationalPhoneInput
          id="phone"
          name="phone"
          label="Teléfono de contacto"
          value={phone}
          onChange={setPhone}
          selectedCountryCode={phoneCountryCode}
          onCountryChange={(country) => setPhoneCountryCode(country.code)}
          required
        />

        <div>
          <label
            htmlFor="dni"
            className="text-label font-medium text-foreground"
          >
            DNI / Documento Nacional
          </label>
          <input
            id="dni"
            name="dni"
            inputMode="numeric"
            required
            aria-required="true"
            minLength={7}
            placeholder="Ej. 38123456"
            autoComplete="off"
            className="mt-1.5 h-10 w-full rounded-md border border-input bg-background px-3 text-sm tabular-nums shadow-2xs outline-none focus-visible:ring-2 focus-visible:ring-primary"
          />
        </div>

        <SearchableCombobox
          id="onboarding-localidad"
          label="Localidad"
          placeholder="Selecciona tu localidad..."
          items={LOCATION_ITEMS}
          value={localidad}
          onChange={setLocalidad}
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="postalCode"
              className="text-label font-medium text-foreground"
            >
              Código Postal
            </label>
            <input
              id="postalCode"
              name="postalCode"
              required
              aria-required="true"
              minLength={3}
              placeholder="Ej. 1414"
              autoComplete="postal-code"
              className="mt-1.5 h-10 w-full rounded-md border border-input bg-background px-3 text-sm tabular-nums shadow-2xs outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />
          </div>
          <div>
            <label
              htmlFor="street"
              className="text-label font-medium text-foreground"
            >
              Dirección Postal
            </label>
            <input
              id="street"
              name="street"
              required
              aria-required="true"
              minLength={5}
              placeholder="Ej. Av. Santa Fe 1234, Piso 4B"
              autoComplete="street-address"
              className="mt-1.5 h-10 w-full rounded-md border border-input bg-background px-3 text-sm shadow-2xs outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />
          </div>
        </div>

        <label className="flex items-start gap-2.5 text-xs text-muted-foreground">
          <input
            id="acceptTerms"
            name="acceptTerms"
            type="checkbox"
            required
            className="mt-0.5 accent-[var(--primary)]"
          />
          <span>
            Confirmo que los datos son correctos y acepto las políticas de Royal
            Mint Certification.
          </span>
        </label>

        {error && (
          <p
            role="alert"
            className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive"
          >
            {error}
          </p>
        )}

        <Button
          type="submit"
          className="w-full font-bold gap-2"
          disabled={loading}
        >
          {loading ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              <span>Guardando perfil…</span>
            </>
          ) : (
            "Completar perfil y continuar"
          )}
        </Button>
      </form>

      <div className="mt-5 border-t border-border pt-4">
        <LogoutButton label="Cerrar sesión / cambiar de cuenta" />
      </div>
    </div>
  );
}
