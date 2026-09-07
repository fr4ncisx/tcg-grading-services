"use client";

import { useMemo, useRef, useState, useEffect } from "react";
import { ChevronDown } from "lucide-react";

interface SearchableComboboxProps {
  id: string;
  name?: string;
  label: string;
  placeholder: string;
  items: string[];
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
}

export function SearchableCombobox({
  id,
  name,
  label,
  placeholder,
  items,
  value,
  onChange,
  required,
}: SearchableComboboxProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [open]);

  const filtered = useMemo(() => {
    const query = value.trim().toLowerCase();
    if (!query) return items;
    return items.filter((i) => i.toLowerCase().includes(query));
  }, [items, value]);

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Tab" || event.key === "Escape") {
      setOpen(false);
    }
    if (event.key === "Enter" && open && filtered.length > 0) {
      event.preventDefault();
      onChange(filtered[0]);
      setOpen(false);
    }
  }

  const listboxId = `${id}-listbox`;

  return (
    <div ref={containerRef} className="relative space-y-1.5">
      <label
        htmlFor={id}
        className="text-xs font-medium text-muted-foreground flex items-center gap-1"
      >
        <span>{label}</span>
        {required && <span className="text-gold font-bold">*</span>}
      </label>

      <div className="relative">
        <input
          id={id}
          name={name}
          type="text"
          role="combobox"
          aria-controls={listboxId}
          aria-expanded={open}
          aria-autocomplete="list"
          aria-haspopup="listbox"
          autoComplete="off"
          placeholder={placeholder}
          value={value}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
          }}
          className="h-11 w-full rounded-2xl border border-white/15 bg-card/80 px-3.5 pr-10 text-sm text-foreground outline-none transition-all focus:border-gold/60 focus:ring-1 focus:ring-gold/30 placeholder:text-muted-foreground/60"
        />
        <div className="pointer-events-none absolute right-3.5 top-3.5 text-muted-foreground">
          <ChevronDown className="h-4 w-4" />
        </div>
      </div>

      {open && filtered.length > 0 && (
        <ul
          id={listboxId}
          role="listbox"
          aria-label={label}
          className="absolute z-50 mt-1.5 max-h-56 w-full overflow-y-auto rounded-2xl border border-white/15 bg-card/95 p-1.5 shadow-2xl backdrop-blur-2xl"
        >
          {filtered.map((item) => (
            <li key={item}>
              <button
                type="button"
                role="option"
                aria-selected={item === value}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  onChange(item);
                  setOpen(false);
                }}
                className={`block w-full rounded-md px-3 py-1.5 text-left text-xs transition-colors hover:bg-gold/10 hover:text-gold cursor-pointer ${
                  item === value
                    ? "bg-gold/15 text-gold font-medium"
                    : "text-foreground/90"
                }`}
              >
                {item}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
