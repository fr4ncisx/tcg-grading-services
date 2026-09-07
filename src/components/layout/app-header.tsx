"use client";

import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { NotificationsMenu } from "@/components/layout/notifications-menu";
import { CartButton } from "@/components/cart/cart-button";
import { RoleBadge } from "@/components/ui/role-badge";
import { CommandPalette } from "@/components/app/command-palette";
import type { Session } from "@/lib/auth/session";

interface AppHeaderProps {
  session: Session;
  stats: { enProceso: number; auditadas: number };
}

export function AppHeader({ session, stats }: AppHeaderProps) {
  function triggerCommandPalette() {
    window.dispatchEvent(new CustomEvent("open-command-palette"));
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Logo />
        </div>

        <button
          type="button"
          onClick={triggerCommandPalette}
          className="hidden md:flex items-center gap-2 rounded-xl border border-border/80 bg-card/80 px-3 py-1.5 text-xs text-muted-foreground hover:border-gold/40 hover:text-foreground transition-all cursor-pointer shadow-xs"
        >
          <Search className="h-3.5 w-3.5 text-gold" />
          <span>Búsqueda rápida...</span>
          <kbd className="pointer-events-none rounded bg-muted px-1.5 py-0.5 text-[10px] font-bold text-muted-foreground border border-border">
            ⌘K
          </kbd>
        </button>

        <div className="flex items-center gap-2 sm:gap-3">
          <dl className="hidden items-center gap-4 text-xs lg:flex ">
            <div className="text-right">
              <dt className="text-[10px] text-muted-foreground">En Proceso</dt>
              <dd className="font-heading font-bold tabular-nums text-gold">
                {stats.enProceso}
              </dd>
            </div>
            <div className="text-right">
              <dt className="text-[10px] text-muted-foreground">
                Certificados
              </dt>
              <dd className="font-heading font-bold tabular-nums text-foreground">
                {stats.auditadas}
              </dd>
            </div>
          </dl>

          {session.role === "collector" && <CartButton />}
          <NotificationsMenu />
          {(session.role === "admin" || session.role === "grader") && (
            <Link
              href="/dashboard/profile"
              aria-label="Mi perfil"
              className="hidden sm:block"
            >
              <RoleBadge role={session.role} />
            </Link>
          )}

          <Link
            href="/dashboard/new"
            className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-xl border border-gold/70 bg-white/2 px-4 text-xs font-semibold text-white shadow-md shadow-elevated backdrop-blur-md transition-all hover:border-gold hover:bg-gold/15 hover:shadow-gold/20 hover:-translate-y-0.5 active:scale-[0.98]"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
            <span>Nueva solicitud</span>
          </Link>
        </div>
      </div>
      <CommandPalette />
    </header>
  );
}
