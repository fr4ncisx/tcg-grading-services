"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { requests, gradingReports, certificates } from "@/lib/data/mocks";
import { cards } from "@/lib/data/catalog";

export function CommandPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
    }
    function onCustomOpen() {
      setOpen(true);
    }
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("open-command-palette", onCustomOpen);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("open-command-palette", onCustomOpen);
    };
  }, []);

  const orders = useMemo(
    () =>
      requests.map((r) => ({
        value: `${r.trackingNumber} ${r.id}`,
        label: `Orden #${r.trackingNumber.replace("#", "")}`,
        href: `/dashboard/requests/${r.id}`,
      })),
    [],
  );

  const reports = useMemo(
    () =>
      gradingReports.map((rep) => ({
        value: `Reporte ${rep.id} ${rep.gradeName}`,
        label: `Reporte ${cards.find((c) => c.id === rep.cardId)?.name ?? rep.id}`,
        href: `/dashboard/reports/${rep.id}`,
      })),
    [],
  );

  const certs = useMemo(
    () =>
      certificates.map((c) => ({
        value:
          `Certificado ${c.number} ${c.isActive ? "activo" : "inactivo"}`.replace(
            " activo",
            "",
          ),
        label: `Certificado ${c.number}`,
        href: `/report/${c.number}`,
      })),
    [],
  );

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <Command shouldFilter>
        <CommandInput placeholder="Buscar órdenes, reportes y certificados..." />
        <CommandList>
          <CommandEmpty>Sin resultados.</CommandEmpty>
          <CommandGroup heading="Órdenes">
            {orders.map((o) => (
              <CommandItem
                key={o.href}
                value={o.value}
                onSelect={() => {
                  setOpen(false);
                  router.push(o.href);
                }}
              >
                {o.label}
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandGroup heading="Reportes">
            {reports.map((r) => (
              <CommandItem
                key={r.href}
                value={r.value}
                onSelect={() => {
                  setOpen(false);
                  router.push(r.href);
                }}
              >
                {r.label}
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandGroup heading="Certificados">
            {certs.map((c) => (
              <CommandItem
                key={c.href}
                value={c.value}
                onSelect={() => {
                  setOpen(false);
                  router.push(c.href);
                }}
              >
                {c.label}
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </Command>
    </CommandDialog>
  );
}
