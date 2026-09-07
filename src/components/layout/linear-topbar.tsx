"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  ChevronRight,
  ChevronDown,
  Search,
  User,
  MapPin,
  Shield,
  LifeBuoy,
} from "lucide-react";
import { NotificationsMenu } from "@/components/layout/notifications-menu";
import { CartButton } from "@/components/cart/cart-button";
import { RoleBadge } from "@/components/ui/role-badge";
import { LogoutButton } from "@/components/app/logout-button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import type { Session } from "@/lib/auth/session";

interface LinearTopbarProps {
  session: Session;
}

const ROUTE_LABELS: Record<string, string> = {
  dashboard: "Panel",
  requests: "Solicitudes",
  reports: "Certificados",
  collection: "Mi Colección",
  notifications: "Notificaciones",
  new: "Nueva Solicitud",
  profile: "Perfil",
  grader: "Mesa de Graduación",
  admin: "Administración",
  support: "Mesa de Ayuda",
};

export function LinearTopbar({ session }: LinearTopbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [profileOpen, setProfileOpen] = useState(false);
  const segments = pathname.split("/").filter(Boolean);

  function triggerCommandPalette() {
    window.dispatchEvent(new CustomEvent("open-command-palette"));
  }

  function handleNavigate(href: string) {
    setProfileOpen(false);
    router.push(href);
  }

  return (
    <header className="h-13 border-b border-white/8 bg-background/90 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30 select-none gap-3">
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-1.5 text-xs shrink-0"
      >
        <Link
          href="/dashboard"
          className="text-muted-foreground hover:text-foreground transition-colors font-medium"
        >
          Royal Mint
        </Link>
        {segments.map((seg, idx) => {
          const href = "/" + segments.slice(0, idx + 1).join("/");
          const isLast = idx === segments.length - 1;
          const label = ROUTE_LABELS[seg] || seg;

          return (
            <div key={href} className="flex items-center gap-1.5">
              <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/50" />
              {isLast ? (
                <span className="font-semibold text-foreground">{label}</span>
              ) : (
                <Link
                  href={href}
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  {label}
                </Link>
              )}
            </div>
          );
        })}
      </nav>

      <div className="flex-1 max-w-md mx-2 hidden md:block">
        <button
          type="button"
          onClick={triggerCommandPalette}
          className="group flex items-center justify-between w-full h-8.5 px-3 rounded-lg bg-white/2 hover:bg-white/2 border border-white/8 hover:border-white/8 text-xs text-muted-foreground transition-all cursor-pointer shadow-inner"
        >
          <div className="flex items-center gap-2 min-w-0">
            <Search className="h-3.5 w-3.5 text-zinc-400 group-hover:text-gold transition-colors shrink-0" />
            <span className="truncate text-zinc-400 group-hover:text-zinc-200 text-xs">
              Buscar órdenes, certificados o cartas...
            </span>
          </div>
          <kbd className="text-[10px] font-mono bg-white/10 px-1.5 py-0.5 rounded text-zinc-300 border border-white/10 shrink-0 ml-2">
            ⌘K
          </kbd>
        </button>
      </div>

      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {session.role === "collector" && <CartButton />}
        <NotificationsMenu role={session.role} />

        <Popover open={profileOpen} onOpenChange={setProfileOpen}>
          <PopoverTrigger asChild>
            <button
              type="button"
              className="flex items-center gap-2 px-2 py-1 rounded-lg bg-white/2 hover:bg-white/2 border border-white/8 hover:border-white/8 transition-all cursor-pointer text-left select-none"
            >
              <div className="h-6.5 w-6.5 rounded-md bg-gold/15 border border-gold/30 flex items-center justify-center font-bold text-gold text-xs shrink-0">
                {session.name.charAt(0)}
                {session.lastName?.charAt(0) || ""}
              </div>
              <div className="hidden lg:flex flex-col min-w-0 text-left">
                <span className="text-xs font-semibold text-foreground leading-tight truncate max-w-27.5">
                  {session.name}
                </span>
                {session.role === "admin" && (
                  <span className="text-[9px] font-mono uppercase tracking-wider text-gold font-bold">
                    Administrador
                  </span>
                )}
                {session.role === "grader" && (
                  <span className="text-[9px] font-mono uppercase tracking-wider text-emerald-400 font-bold">
                    Especialista
                  </span>
                )}
              </div>
              <ChevronDown className="h-3.5 w-3.5 text-muted-foreground hidden sm:block ml-0.5" />
            </button>
          </PopoverTrigger>

          <PopoverContent
            align="end"
            className="w-64 p-2 shadow-2xl border-white/8 bg-[#0d0e11] backdrop-blur-xl rounded-xl"
          >
            <div className="px-3 py-2.5 border-b border-white/8">
              <p className="text-xs font-bold text-foreground">
                {session.name} {session.lastName}
              </p>
              <p className="text-[11px] text-muted-foreground truncate">
                {session.email}
              </p>
              {(session.role === "admin" || session.role === "grader") && (
                <div className="mt-1.5">
                  <RoleBadge role={session.role} />
                </div>
              )}
            </div>

            <div className="py-1 space-y-0.5 text-xs">
              <button
                type="button"
                onClick={() => handleNavigate("/dashboard/profile")}
                className="flex items-center gap-2.5 w-full px-3 py-2 rounded-lg text-zinc-300 hover:text-white hover:bg-white/2 transition-colors cursor-pointer text-left"
              >
                <User className="h-3.5 w-3.5 text-zinc-400" />
                <span>Mi Perfil</span>
              </button>

              <button
                type="button"
                onClick={() => handleNavigate("/dashboard/profile")}
                className="flex items-center gap-2.5 w-full px-3 py-2 rounded-lg text-zinc-300 hover:text-white hover:bg-white/2 transition-colors cursor-pointer text-left"
              >
                <MapPin className="h-3.5 w-3.5 text-zinc-400" />
                <span>Direcciones Postales</span>
              </button>

              <button
                type="button"
                onClick={() => handleNavigate("/dashboard/profile")}
                className="flex items-center gap-2.5 w-full px-3 py-2 rounded-lg text-zinc-300 hover:text-white hover:bg-white/2 transition-colors cursor-pointer text-left"
              >
                <Shield className="h-3.5 w-3.5 text-zinc-400" />
                <span>Seguridad y Doble Factor</span>
              </button>

              <button
                type="button"
                onClick={() => handleNavigate("/dashboard/support")}
                className="flex items-center gap-2.5 w-full px-3 py-2 rounded-lg text-zinc-300 hover:text-white hover:bg-white/2 transition-colors cursor-pointer text-left"
              >
                <LifeBuoy className="h-3.5 w-3.5 text-zinc-400" />
                <span>Mesa de Ayuda</span>
              </button>
            </div>

            <div className="pt-1 border-t border-white/8">
              <LogoutButton />
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </header>
  );
}
