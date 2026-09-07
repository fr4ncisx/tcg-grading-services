"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Layers,
  FileText,
  ShieldCheck,
  Box,
  Bell,
  LifeBuoy,
  Plus,
  Sliders,
  Scale,
  MessageSquare,
} from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { RoleBadge } from "@/components/ui/role-badge";
import type { Session } from "@/lib/auth/session";
import { cn } from "@/lib/utils";

interface LinearSidebarProps {
  session: Session;
  stats: { enProceso: number; auditadas: number };
}

export function LinearSidebar({ session, stats }: LinearSidebarProps) {
  const pathname = usePathname();

  const navItems = [
    {
      href: "/dashboard",
      label: "Panel Principal",
      icon: Layers,
      exact: true,
    },
    {
      href: "/dashboard/requests",
      label: "Mis Solicitudes",
      icon: FileText,
      badge: stats.enProceso > 0 ? stats.enProceso : undefined,
      badgeColor: "text-amber-200 bg-amber-500/20 border-amber-400/40",
    },
    {
      href: "/dashboard/reports",
      label: "Certificados",
      icon: ShieldCheck,
      badge: stats.auditadas > 0 ? stats.auditadas : undefined,
      badgeColor: "text-emerald-200 bg-emerald-500/20 border-emerald-400/40",
    },
    {
      href: "/dashboard/collection",
      label: "Mi Colección",
      icon: Box,
    },
    {
      href: "/dashboard/notifications",
      label: "Notificaciones",
      icon: Bell,
    },
    {
      href: "/dashboard/support",
      label: "Soporte",
      icon: LifeBuoy,
    },
  ];

  return (
    <aside className="w-64 shrink-0 border-r border-white/8 bg-[#0d0e11] flex flex-col justify-between h-full select-none">
      <div className="p-3.5 space-y-3.5 overflow-y-auto">
        <div className="flex items-center justify-start pb-3 border-b border-white/8">
          <Logo size="sm" />
        </div>

        <div className="flex items-center gap-2.5 p-2.5 rounded-lg bg-white/2 border border-white/8">
          <div className="h-7 w-7 rounded-md bg-gold/15 border border-gold/30 flex items-center justify-center font-bold text-gold text-xs shrink-0">
            {session.name.charAt(0)}
            {session.lastName?.charAt(0) || ""}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-foreground truncate">
              {session.name} {session.lastName}
            </p>
            {(session.role === "admin" || session.role === "grader") && (
              <RoleBadge role={session.role} />
            )}
          </div>
        </div>

        <Link
          href={
            session.role === "admin"
              ? "/dashboard/admin/new"
              : session.role === "grader"
                ? "/dashboard/grader"
                : "/dashboard/new"
          }
          className="flex items-center justify-between w-full py-2 px-3 rounded-lg bg-gold/10 border border-gold/30 text-gold hover:bg-gold/20 hover:border-gold/50 transition-all text-xs font-bold shadow-xs cursor-pointer"
        >
          <div className="flex items-center gap-2">
            {session.role === "grader" ? (
              <Scale className="h-4 w-4 shrink-0" />
            ) : (
              <Plus className="h-4 w-4 shrink-0" />
            )}
            <div className="flex flex-col text-left">
              <span>
                {session.role === "admin"
                  ? "Cargar Pedido de Cliente"
                  : session.role === "grader"
                    ? "Evaluar Piezas"
                    : "Nueva Solicitud"}
              </span>
              {session.role === "admin" && (
                <span className="text-[9px] text-gold/80 font-medium leading-none mt-0.5">
                  Mesa de Entrada y Mostrador
                </span>
              )}
              {session.role === "grader" && (
                <span className="text-[9px] text-gold/80 font-medium leading-none mt-0.5">
                  Mesa de Graduación
                </span>
              )}
            </div>
          </div>
          <kbd className="text-[10px] font-mono bg-gold/20 px-1.5 py-0.5 rounded text-gold shrink-0">
            {session.role === "grader" ? "G" : "N"}
          </kbd>
        </Link>

        <div className="space-y-1">
          <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground/70">
            Espacio de Trabajo
          </p>
          <nav className="space-y-0.5">
            {navItems.map((item) => {
              const isActive = item.exact
                ? pathname === item.href
                : pathname.startsWith(item.href);
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs font-medium transition-all group cursor-pointer",
                    isActive
                      ? "bg-white/2 text-foreground font-semibold border border-white/8"
                      : "text-muted-foreground hover:bg-white/2 hover:text-foreground",
                  )}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={cn(
                        "h-4 w-4 shrink-0 transition-colors",
                        isActive
                          ? "text-gold"
                          : "text-muted-foreground group-hover:text-foreground",
                      )}
                    />
                    <span className="truncate">{item.label}</span>
                  </div>

                  {item.badge !== undefined && (
                    <span
                      className={cn(
                        "min-w-5.5 h-5 px-1.5 rounded-md flex items-center justify-center font-mono text-xs font-bold tabular-nums border shadow-2xs",
                        item.badgeColor,
                      )}
                    >
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {(session.role === "admin" || session.role === "grader") && (
          <div className="space-y-1 pt-2 border-t border-white/8">
            <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground/70">
              Graduación & Control
            </p>
            <nav className="space-y-0.5">
              <Link
                href="/dashboard/grader"
                className={cn(
                  "flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-all cursor-pointer",
                  pathname.startsWith("/dashboard/grader")
                    ? "bg-white/2 text-foreground font-semibold border border-white/8"
                    : "text-muted-foreground hover:bg-white/2 hover:text-foreground",
                )}
              >
                <Scale className="h-4 w-4 text-gold shrink-0" />
                <span>Mesa de Graduación</span>
              </Link>

              {session.role === "admin" && (
                <Link
                  href="/dashboard/admin"
                  className={cn(
                    "flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-all cursor-pointer",
                    pathname.startsWith("/dashboard/admin")
                      ? "bg-white/2 text-foreground font-semibold border border-white/8"
                      : "text-muted-foreground hover:bg-white/2 hover:text-foreground",
                  )}
                >
                  <Sliders className="h-4 w-4 text-gold shrink-0" />
                  <span>Administración</span>
                </Link>
              )}
            </nav>
          </div>
        )}
      </div>

      <div className="p-3 border-t border-white/8 bg-white/2">
        <div className="rounded-lg border border-white/8 bg-gradient-to-b from-white/5 to-transparent p-3 space-y-2">
          <div className="flex items-center gap-2 text-gold">
            <MessageSquare className="h-3.5 w-3.5" />
            <span className="font-heading text-xs font-bold text-foreground">
              Mesa de Asistencia Técnica
            </span>
          </div>
          <p className="text-[11px] text-zinc-400 leading-snug">
            Canal directo para consultas técnicas y de graduación, recepción y
            seguimiento postal.
          </p>
          <Link
            href="/dashboard/support"
            className="block w-full py-1.5 px-2.5 rounded-md border border-gold/30 bg-gold/10 hover:bg-gold/20 text-gold text-xs font-bold transition-all text-center cursor-pointer"
          >
            Contactar Asistencia
          </Link>
        </div>
      </div>
    </aside>
  );
}
