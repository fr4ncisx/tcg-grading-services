"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  Menu,
  X,
  Microscope,
  Sparkles,
  Award,
  ShieldCheck,
  ArrowRight,
  Home,
  Tag,
  CheckCircle2,
  Users,
  Mail,
  LogIn,
  UserPlus,
} from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

const servicesItems = [
  {
    href: "/services",
    title: "5 Pilares de Inspección",
    description: "Óptica microscópica 100x, luz UV y subgrados analíticos",
    icon: Microscope,
  },
  {
    href: "/services/process",
    title: "Proceso de Certificación",
    description: "4 etapas de evaluación técnica y encapsulado ",
    icon: Sparkles,
  },
  {
    href: "/services/scale",
    title: "Escala Oficial y Errores de Imprenta",
    description: "Sistema numismático 1–10 y catálogo de anomalías",
    icon: Award,
  },
  {
    href: "/services/packaging",
    title: "Guía de Embalaje Seguro",
    description: "Protocolo oficial de acondicionamiento postal para envíos",
    icon: ShieldCheck,
  },
];

export function ServicesMenu() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        className={cn(
          "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium text-muted-foreground outline-none transition-colors duration-150 hover:bg-white/5 hover:text-foreground focus-visible:ring-2 focus-visible:ring-gold/50",
          open && "bg-white/5 text-foreground",
        )}
        aria-expanded={open}
      >
        <span>Servicios</span>
        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 text-muted-foreground transition-transform duration-200",
            open && "rotate-180 text-gold",
          )}
          aria-hidden="true"
        />
      </PopoverTrigger>
      <PopoverContent
        align="start"
        sideOffset={10}
        className="w-90 rounded-2xl border border-white/8 bg-background/95 p-3 shadow-2xl shadow-black/90 backdrop-blur-2xl"
      >
        <div className="space-y-1">
          {servicesItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="group flex items-start gap-3 rounded-xl p-2.5 transition-colors duration-150 hover:bg-white/2"
              >
                <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center text-gold transition-colors duration-150 group-hover:text-amber-300">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className={cn(
                        "text-xs font-bold transition-colors duration-150",
                        isActive
                          ? "text-gold"
                          : "text-foreground group-hover:text-gold",
                      )}
                    >
                      {item.title}
                    </span>
                    <ArrowRight className="h-3 w-3 text-muted-foreground opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-hover:text-gold" />
                  </div>
                  <p className="text-[11px] text-muted-foreground transition-colors duration-150 group-hover:text-foreground/80 leading-relaxed mt-0.5 line-clamp-1">
                    {item.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>

        <div className="mt-2.5 pt-2.5 border-t border-white/8 flex items-center justify-between px-2 text-xs">
          <span className="text-[11px] text-muted-foreground">
            ¿Necesitas cotizar?
          </span>
          <Link
            href="/pricing"
            onClick={() => setOpen(false)}
            className="inline-flex items-center gap-1 font-bold text-gold hover:underline transition-colors"
          >
            <span>Ver tarifas de servicios</span>
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </PopoverContent>
    </Popover>
  );
}

export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [open]);

  const navLinks = [
    { href: "/", label: "Inicio", icon: Home },
    { href: "/pricing", label: "Precios y Tarifas", icon: Tag },
    { href: "/verify", label: "Verificar Certificado", icon: CheckCircle2 },
    { href: "/population", label: "Reporte de Población", icon: Users },
    { href: "/contact", label: "Mesa de Entrada y Contacto", icon: Mail },
  ];

  return (
    <>
      <button
        type="button"
        aria-label={open ? "Cerrar menú" : "Abrir menú"}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/2 text-muted-foreground transition-colors duration-200 hover:bg-white/10 hover:text-foreground active:scale-90 md:hidden"
      >
        {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {open && (
        <>
          <div
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md md:hidden animate-in fade-in duration-200"
          />

          <div className="fixed inset-y-0 right-0 z-50 flex w-full max-w-sm flex-col justify-between border-l border-white/10 bg-background/95 p-6 shadow-2xl backdrop-blur-2xl md:hidden animate-in slide-in-from-right duration-200">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <span className="text-xs font-bold uppercase tracking-widest text-gold">
                Menú de Navegación
              </span>
              <button
                type="button"
                aria-label="Cerrar menú"
                onClick={() => setOpen(false)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-muted-foreground hover:text-foreground active:scale-90"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-4 space-y-6">
              <div className="space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground px-2">
                  Servicios de Certificación
                </span>
                <div className="space-y-1">
                  {servicesItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname === item.href;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setOpen(false)}
                        className={cn(
                          "flex items-center gap-3 rounded-xl p-3 text-sm font-medium transition-colors active:scale-[0.98]",
                          isActive
                            ? "bg-white/5 text-gold"
                            : "text-foreground hover:text-gold",
                        )}
                      >
                        <Icon className="h-5 w-5 shrink-0 text-gold" />
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-bold text-foreground">
                            {item.title}
                          </div>
                          <div className="text-[10px] text-muted-foreground line-clamp-1">
                            {item.description}
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground px-2">
                  Plataforma
                </span>
                <div className="space-y-1">
                  {navLinks.map((l) => {
                    const Icon = l.icon;
                    const isActive = pathname === l.href;
                    return (
                      <Link
                        key={l.href}
                        href={l.href}
                        onClick={() => setOpen(false)}
                        className={cn(
                          "flex items-center gap-3 rounded-xl p-3 text-sm font-medium transition-colors active:scale-[0.98]",
                          isActive
                            ? "bg-white/5 text-gold"
                            : "text-muted-foreground hover:text-foreground",
                        )}
                      >
                        <Icon className="h-4 w-4 text-muted-foreground" />
                        <span>{l.label}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="border-t border-white/10 pt-4 space-y-2.5">
              <Link
                href="/signup"
                onClick={() => setOpen(false)}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-gold/70 bg-white/2 text-sm font-semibold text-white shadow-lg shadow-elevated transition-all active:scale-[0.97] active:bg-gold/20"
              >
                <UserPlus className="h-4 w-4 text-gold" />
                <span>Crear cuenta</span>
              </Link>
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/2 text-sm font-medium text-muted-foreground transition-all hover:text-foreground active:scale-[0.97] active:bg-white/10"
              >
                <LogIn className="h-4 w-4" />
                <span>Iniciar sesión</span>
              </Link>
            </div>
          </div>
        </>
      )}
    </>
  );
}
