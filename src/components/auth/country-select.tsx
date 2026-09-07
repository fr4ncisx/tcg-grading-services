"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import { ChevronDown, Globe } from "lucide-react";
import { COUNTRIES, type CountryOption } from "@/lib/data/countries";
import { CountryFlag } from "@/components/ui/country-flag";
import { cn } from "@/lib/utils";

interface CountrySelectProps {
  id?: string;
  name?: string;
  label?: string;
  value: string;
  onChange: (countryName: string, countryCode: string) => void;
  required?: boolean;
  disabled?: boolean;
  error?: string;
  className?: string;
  placeholder?: string;
}

export function CountrySelect({
  id = "country",
  name = "country",
  label = "País de residencia",
  value,
  onChange,
  required = true,
  disabled = false,
  error,
  className,
  placeholder = "Selecciona tu país...",
}: CountrySelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState(value || "");
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const selectedCountry = useMemo(() => {
    if (!value && !searchQuery) return null;
    const target = (value || searchQuery).toLowerCase().trim();
    return (
      COUNTRIES.find(
        (c) =>
          c.name.toLowerCase() === target || c.code.toLowerCase() === target,
      ) ?? null
    );
  }, [value, searchQuery]);

  const filteredCountries = useMemo(() => {
    if (!isOpen) return COUNTRIES;
    const q = searchQuery.toLowerCase().trim();
    if (!q) return COUNTRIES;
    return COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q),
    );
  }, [searchQuery, isOpen]);

  useEffect(() => {
    if (value !== searchQuery) {
      setSearchQuery(value || "");
    }
  }, [value]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function handleSelect(country: CountryOption) {
    setSearchQuery(country.name);
    onChange(country.name, country.code);
    setIsOpen(false);
  }

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const val = e.target.value;
    setSearchQuery(val);
    setIsOpen(true);
    const matched = COUNTRIES.find(
      (c) => c.name.toLowerCase() === val.toLowerCase().trim(),
    );
    if (matched) {
      onChange(matched.name, matched.code);
    } else {
      onChange(val, "");
    }
  }

  return (
    <div ref={containerRef} className={cn("relative space-y-1.5", className)}>
      {label && (
        <label
          htmlFor={id}
          className="text-xs font-bold text-muted-foreground block"
        >
          {label} {required && <span className="text-gold">*</span>}
        </label>
      )}

      <div
        className={cn(
          "flex h-11 w-full items-center gap-2.5 rounded-2xl border bg-card/80 px-3.5 text-sm transition-all focus-within:border-gold/60 focus-within:ring-1 focus-within:ring-gold/30",
          error
            ? "border-destructive ring-1 ring-destructive"
            : "border-white/15 hover:border-white/25",
          disabled && "opacity-50 pointer-events-none",
          isOpen && "border-gold/60 ring-1 ring-gold/30",
        )}
      >
        {selectedCountry ? (
          <CountryFlag
            code={selectedCountry.code}
            name={selectedCountry.name}
            size="md"
          />
        ) : (
          <Globe className="h-4 w-4 text-muted-foreground shrink-0" />
        )}

        <input
          ref={inputRef}
          id={id}
          name={name}
          type="text"
          value={searchQuery}
          onChange={handleInputChange}
          onFocus={() => setIsOpen(true)}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          autoComplete="off"
          className="flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground/60"
        />

        <button
          type="button"
          tabIndex={-1}
          onClick={() => {
            setIsOpen((prev) => !prev);
            inputRef.current?.focus();
          }}
          className="text-muted-foreground hover:text-foreground transition-colors p-1 cursor-pointer"
        >
          <ChevronDown
            className={cn(
              "h-4 w-4 transition-transform duration-200",
              isOpen && "rotate-180 text-gold",
            )}
          />
        </button>
      </div>

      {isOpen && (
        <div className="absolute left-0 top-[calc(100%+4px)] z-50 w-full rounded-2xl border border-white/15 bg-card/95 backdrop-blur-2xl p-1.5 shadow-2xl shadow-black/80 space-y-0.5 animate-in fade-in-0 zoom-in-95">
          <div className="max-h-56 overflow-y-auto space-y-0.5 pr-1 scrollbar-thin scrollbar-thumb-white/10">
            {filteredCountries.length === 0 ? (
              <div className="p-3 text-center text-xs text-muted-foreground">
                No se encontraron países
              </div>
            ) : (
              filteredCountries.map((country) => {
                const isSelected = selectedCountry?.code === country.code;
                return (
                  <button
                    key={country.code}
                    type="button"
                    onClick={() => handleSelect(country)}
                    className={cn(
                      "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs transition-colors cursor-pointer",
                      isSelected
                        ? "bg-gold/15 text-gold font-bold"
                        : "text-foreground hover:bg-white/5 hover:text-white",
                    )}
                  >
                    <CountryFlag
                      code={country.code}
                      name={country.name}
                      size="md"
                    />
                    <span className="truncate flex-1 text-left">
                      {country.name}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}

      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
