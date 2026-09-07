"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  FileText,
  ShieldCheck,
  Sparkles,
  Layers,
  PlusCircle,
  Bell,
  User,
  Search,
  Scale,
} from "lucide-react";
import {
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandSeparator,
} from "@/components/ui/command";

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || e.key === "/") {
        if (
          (e.target instanceof HTMLElement && e.target.isContentEditable) ||
          e.target instanceof HTMLInputElement ||
          e.target instanceof HTMLTextAreaElement ||
          e.target instanceof HTMLSelectElement
        ) {
          return;
        }

        e.preventDefault();
        setOpen((open) => !open);
      }
    };

    const handleOpen = () => setOpen(true);
    window.addEventListener("open-command-palette", handleOpen);
    document.addEventListener("keydown", down);
    return () => {
      window.removeEventListener("open-command-palette", handleOpen);
      document.removeEventListener("keydown", down);
    };
  }, []);

  const runCommand = useCallback((command: () => unknown) => {
    setOpen(false);
    command();
  }, []);

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder="Buscar páginas, acciones, órdenes o certificados... (Esc para salir)" />
      <CommandList className="max-h-90 p-2">
        <CommandEmpty className="py-6 text-center text-xs text-muted-foreground">
          No se encontraron resultados.
        </CommandEmpty>

        <CommandGroup heading="Acciones Rápidas">
          <CommandItem
            onSelect={() => runCommand(() => router.push("/dashboard/new"))}
            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-foreground hover:bg-gold/10 hover:text-gold cursor-pointer"
          >
            <PlusCircle className="h-4 w-4 text-gold" />
            <span>Crear Nueva Solicitud de Certificación</span>
          </CommandItem>
          <CommandItem
            onSelect={() => runCommand(() => router.push("/dashboard/grader"))}
            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-foreground hover:bg-gold/10 hover:text-gold cursor-pointer"
          >
            <Scale className="h-4 w-4 text-gold" />
            <span>Mesa de Graduación y Certificación</span>
          </CommandItem>
          <CommandItem
            onSelect={() => runCommand(() => router.push("/verify"))}
            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-foreground hover:bg-gold/10 hover:text-gold cursor-pointer"
          >
            <Search className="h-4 w-4 text-gold" />
            <span>Verificador Público de Certificados</span>
          </CommandItem>
        </CommandGroup>

        <CommandSeparator className="my-1.5 bg-white/10" />

        <CommandGroup heading="Navegación Principal">
          <CommandItem
            onSelect={() => runCommand(() => router.push("/dashboard"))}
            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-foreground hover:bg-white/2 cursor-pointer"
          >
            <Layers className="h-4 w-4 text-muted-foreground" />
            <span>Panel Principal</span>
          </CommandItem>
          <CommandItem
            onSelect={() =>
              runCommand(() => router.push("/dashboard/requests"))
            }
            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-foreground hover:bg-white/2 cursor-pointer"
          >
            <FileText className="h-4 w-4 text-muted-foreground" />
            <span>Mis Solicitudes y Tracking</span>
          </CommandItem>
          <CommandItem
            onSelect={() => runCommand(() => router.push("/dashboard/reports"))}
            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-foreground hover:bg-white/2 cursor-pointer"
          >
            <ShieldCheck className="h-4 w-4 text-emerald" />
            <span>Certificados y Reportes Emitidos</span>
          </CommandItem>
          <CommandItem
            onSelect={() =>
              runCommand(() => router.push("/dashboard/collection"))
            }
            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-foreground hover:bg-white/2 cursor-pointer"
          >
            <Sparkles className="h-4 w-4 text-gold" />
            <span>Mi Colección y Valor de Mercado</span>
          </CommandItem>
          <CommandItem
            onSelect={() =>
              runCommand(() => router.push("/dashboard/notifications"))
            }
            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-foreground hover:bg-white/2 cursor-pointer"
          >
            <Bell className="h-4 w-4 text-muted-foreground" />
            <span>Centro de Notificaciones</span>
          </CommandItem>
          <CommandItem
            onSelect={() => runCommand(() => router.push("/dashboard/profile"))}
            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-foreground hover:bg-white/2 cursor-pointer"
          >
            <User className="h-4 w-4 text-muted-foreground" />
            <span>Mi Perfil y Domicilios</span>
          </CommandItem>
        </CommandGroup>

        <CommandSeparator className="my-1.5 bg-white/10" />

        <CommandGroup heading="Institucional y Criterios">
          <CommandItem
            onSelect={() => runCommand(() => router.push("/services/scale"))}
            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-foreground hover:bg-white/2 cursor-pointer"
          >
            <Scale className="h-4 w-4 text-muted-foreground" />
            <span>Escala Oficial de Grados 1-10 y Errores de Manufactura</span>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
