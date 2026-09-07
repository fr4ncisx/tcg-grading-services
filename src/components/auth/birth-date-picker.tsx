"use client";

import { useMemo } from "react";
import { AlertCircle } from "lucide-react";

interface BirthDatePickerProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  error?: string | null;
  required?: boolean;
}

const MONTHS = [
  { value: "01", label: "Enero" },
  { value: "02", label: "Febrero" },
  { value: "03", label: "Marzo" },
  { value: "04", label: "Abril" },
  { value: "05", label: "Mayo" },
  { value: "06", label: "Junio" },
  { value: "07", label: "Julio" },
  { value: "08", label: "Agosto" },
  { value: "09", label: "Septiembre" },
  { value: "10", label: "Octubre" },
  { value: "11", label: "Noviembre" },
  { value: "12", label: "Diciembre" },
];

export function BirthDatePicker({
  id = "birthDate",
  value,
  onChange,
  error,
  required = true,
}: BirthDatePickerProps) {
  const { day, month, year } = useMemo(() => {
    if (!value) return { day: "", month: "", year: "" };
    if (value.includes("/")) {
      const parts = value.split("/");
      return {
        day: parts[0] ? parts[0].padStart(2, "0") : "",
        month: parts[1] ? parts[1].padStart(2, "0") : "",
        year: parts[2] || "",
      };
    }
    if (value.includes("-")) {
      const parts = value.split("-");
      return {
        year: parts[0] || "",
        month: parts[1] ? parts[1].padStart(2, "0") : "",
        day: parts[2] ? parts[2].padStart(2, "0") : "",
      };
    }
    return { day: "", month: "", year: "" };
  }, [value]);

  const currentYear = new Date().getFullYear();
  const minYear = 1920;

  const years = useMemo(() => {
    const arr: number[] = [];
    for (let y = currentYear; y >= minYear; y--) {
      arr.push(y);
    }
    return arr;
  }, [currentYear]);

  const days = useMemo(() => {
    const numDays =
      month && year ? new Date(Number(year), Number(month), 0).getDate() : 31;
    return Array.from({ length: numDays }, (_, i) =>
      String(i + 1).padStart(2, "0"),
    );
  }, [month, year]);

  function handlePartChange(newDay: string, newMonth: string, newYear: string) {
    if (!newDay && !newMonth && !newYear) {
      onChange("");
      return;
    }
    const d = newDay || day || "01";
    const m = newMonth || month || "01";
    const y = newYear || year || String(currentYear);
    onChange(`${d}/${m}/${y}`);
  }

  return (
    <div className="space-y-1.5">
      <label
        htmlFor={`${id}-day`}
        className="text-xs font-semibold text-foreground/90 flex items-center gap-1"
      >
        <span>Fecha de nacimiento</span>
        {required && <span className="text-gold font-bold">*</span>}
      </label>

      <div className="grid grid-cols-3 gap-2.5">
        <select
          id={`${id}-day`}
          value={day}
          onChange={(e) => handlePartChange(e.target.value, month, year)}
          className="h-11 w-full rounded-2xl border border-white/15 bg-card/80 px-3 text-sm font-normal text-foreground outline-none transition-all focus:border-gold/60 focus:ring-1 focus:ring-gold/30 cursor-pointer"
        >
          <option value="" disabled className="bg-card text-muted-foreground">
            Día
          </option>
          {days.map((d) => (
            <option key={d} value={d} className="bg-card text-foreground">
              {d}
            </option>
          ))}
        </select>

        <select
          id={`${id}-month`}
          value={month}
          onChange={(e) => handlePartChange(day, e.target.value, year)}
          className="h-11 w-full rounded-2xl border border-white/15 bg-card/80 px-3 text-sm font-normal text-foreground outline-none transition-all focus:border-gold/60 focus:ring-1 focus:ring-gold/30 cursor-pointer"
        >
          <option value="" disabled className="bg-card text-muted-foreground">
            Mes
          </option>
          {MONTHS.map((m) => (
            <option
              key={m.value}
              value={m.value}
              className="bg-card text-foreground"
            >
              {m.label}
            </option>
          ))}
        </select>

        <select
          id={`${id}-year`}
          value={year}
          onChange={(e) => handlePartChange(day, month, e.target.value)}
          className="h-11 w-full rounded-2xl border border-white/15 bg-card/80 px-3 text-sm font-normal text-foreground outline-none transition-all focus:border-gold/60 focus:ring-1 focus:ring-gold/30 cursor-pointer"
        >
          <option value="" disabled className="bg-card text-muted-foreground">
            Año
          </option>
          {years.map((y) => (
            <option
              key={y}
              value={String(y)}
              className="bg-card text-foreground"
            >
              {y}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <p className="text-[11px] text-destructive flex items-center gap-1 pt-0.5 font-semibold">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
