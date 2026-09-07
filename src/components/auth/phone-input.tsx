"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import { ChevronDown, Search, Globe } from "lucide-react";
import { COUNTRIES, type CountryOption } from "@/lib/data/countries";
import { CountryFlag } from "@/components/ui/country-flag";

function getPhonePlaceholder(countryCode?: string): string {
  if (!countryCode) return "Ej. 11 2345 6789";
  switch (countryCode.toUpperCase()) {
    case "AR":
      return "Ej. 11 2345 6789";
    case "US":
    case "CA":
      return "Ej. (555) 234 5678";
    case "ES":
      return "Ej. 612 345 678";
    case "MX":
      return "Ej. 55 1234 5678";
    case "CL":
      return "Ej. 9 1234 5678";
    case "CO":
      return "Ej. 300 123 4567";
    case "UY":
      return "Ej. 99 123 456";
    case "BR":
      return "Ej. (11) 91234 5678";
    default:
      return "Ej. 123456789";
  }
}

interface PhoneInputProps {
  id?: string;
  name?: string;
  label?: string;
  value: string;
  onChange: (value: string) => void;
  selectedCountryCode?: string;
  onCountryChange?: (country: CountryOption) => void;
  required?: boolean;
  disabled?: boolean;
  error?: string;
}

export function InternationalPhoneInput({
  id = "phone",
  name = "phone",
  label = "Teléfono de contacto",
  value,
  onChange,
  selectedCountryCode,
  onCountryChange,
  required = true,
  disabled = false,
  error,
}: PhoneInputProps) {
  const [selectedCountry, setSelectedCountry] = useState<CountryOption | null>(
    () => {
      if (!selectedCountryCode) return null;
      return COUNTRIES.find((c) => c.code === selectedCountryCode) ?? null;
    },
  );
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (selectedCountryCode) {
      const found = COUNTRIES.find((c) => c.code === selectedCountryCode);
      if (found) setSelectedCountry(found);
    } else {
      setSelectedCountry(null);
    }
  }, [selectedCountryCode]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && open) {
        setOpen(false);
        phoneInputRef.current?.focus();
      }
    }

    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
      setTimeout(() => searchInputRef.current?.focus(), 50);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const filteredCountries = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return COUNTRIES;
    return COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.dialCode.includes(q) ||
        c.code.toLowerCase().includes(q),
    );
  }, [search]);

  function handleSelectCountry(country: CountryOption) {
    setSelectedCountry(country);
    onCountryChange?.(country);
    setOpen(false);
    setSearch("");
    phoneInputRef.current?.focus();
  }

  const placeholder = getPhonePlaceholder(selectedCountry?.code);
  const dialDigits = selectedCountry?.dialCode.replace(/\D/g, "") ?? "";
  let displayValue = value.replace(/\D/g, "");
  if (
    dialDigits &&
    displayValue.startsWith(dialDigits) &&
    displayValue.length >= dialDigits.length + 6
  ) {
    displayValue = displayValue.slice(dialDigits.length);
  }

  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={id}
          className="text-xs font-semibold text-foreground/90 flex items-center gap-1"
        >
          <span>{label}</span>
          {required && <span className="text-gold font-bold">*</span>}
        </label>
      )}

      <div
        className={`relative flex h-11 w-full items-center rounded-2xl border bg-card/80 transition-all ${
          error
            ? "border-destructive/60 focus-within:border-destructive focus-within:ring-1 focus-within:ring-destructive/30"
            : "border-white/15 hover:border-white/25 focus-within:border-gold/60 focus-within:ring-1 focus-within:ring-gold/30"
        } ${disabled ? "opacity-60 pointer-events-none" : ""}`}
      >
        <div ref={dropdownRef} className="relative h-full shrink-0">
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-expanded={open}
            aria-haspopup="listbox"
            aria-label={`Seleccionar país de prefijo, actual: ${selectedCountry ? selectedCountry.name : "ninguno"}`}
            disabled={disabled}
            className="flex h-full items-center gap-2 border-r border-white/15 px-3.5 text-xs font-medium text-foreground transition-colors hover:bg-muted/50 cursor-pointer select-none rounded-l-2xl focus-visible:outline-none focus-visible:bg-muted/50"
          >
            {selectedCountry ? (
              <>
                <CountryFlag
                  code={selectedCountry.code}
                  name={selectedCountry.name}
                  size="md"
                />
                <span className="font-mono text-xs font-semibold tabular-nums text-foreground/90 ml-0.5">
                  {selectedCountry.dialCode}
                </span>
              </>
            ) : (
              <>
                <Globe className="h-4 w-4 text-muted-foreground shrink-0" />
                <span className="text-xs text-muted-foreground font-medium">
                  Prefijo
                </span>
              </>
            )}
            <ChevronDown
              className={`h-3.5 w-3.5 text-muted-foreground transition-transform duration-200 ${
                open ? "rotate-180 text-gold" : ""
              }`}
            />
          </button>

          {open && (
            <div
              role="listbox"
              aria-label="Lista de países para prefijo telefónico"
              className="absolute left-0 top-full z-50 mt-1.5 w-80 rounded-xl border border-border/90 bg-card p-2 shadow-2xl backdrop-blur-xl animate-in fade-in-0 zoom-in-95 duration-150"
            >
              <div className="relative mb-2">
                <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Buscar país o prefijo..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="h-9 w-full rounded-lg border border-border bg-background px-3 pl-8.5 text-xs text-foreground outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-gold/60"
                />
              </div>

              <ul className="max-h-60 overflow-y-auto space-y-0.5 pr-1 scrollbar-thin">
                {filteredCountries.map((c) => {
                  const isSelected = selectedCountry?.code === c.code;
                  return (
                    <li key={c.code} role="option" aria-selected={isSelected}>
                      <button
                        type="button"
                        onClick={() => handleSelectCountry(c)}
                        className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition-colors cursor-pointer ${
                          isSelected
                            ? "bg-gold/15 text-gold font-bold"
                            : "text-foreground hover:bg-muted/70"
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0 pr-2">
                          <CountryFlag code={c.code} name={c.name} size="md" />
                          <span className="truncate">{c.name}</span>
                        </div>
                        <span className="font-mono text-xs text-muted-foreground font-semibold tabular-nums shrink-0">
                          {c.dialCode}
                        </span>
                      </button>
                    </li>
                  );
                })}

                {filteredCountries.length === 0 && (
                  <li className="px-3 py-4 text-center text-xs text-muted-foreground">
                    No se encontraron resultados para &quot;{search}&quot;
                  </li>
                )}
              </ul>
            </div>
          )}
        </div>

        <input
          ref={phoneInputRef}
          id={id}
          name={name}
          type="tel"
          inputMode="numeric"
          required={required}
          aria-required={required ? "true" : undefined}
          disabled={disabled}
          minLength={6}
          placeholder={placeholder}
          autoComplete="tel-national"
          value={displayValue}
          onChange={(e) => onChange(e.target.value.replace(/\D/g, ""))}
          className="h-full flex-1 min-w-0 bg-transparent px-3 text-xs text-foreground outline-none placeholder:text-muted-foreground/40 tabular-nums font-mono"
        />
      </div>

      {error && (
        <p className="text-[11px] font-semibold text-destructive">{error}</p>
      )}
    </div>
  );
}
