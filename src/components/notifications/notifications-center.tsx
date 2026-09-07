"use client";

import { useMemo, useState, type ElementType } from "react";
import Link from "next/link";
import {
  Bell,
  CheckCheck,
  ExternalLink,
  Package,
  Award,
  Sliders,
  ShieldAlert,
  MessageSquare,
} from "lucide-react";
import { getNotificationsForRole } from "@/lib/data/notifications";
import type { Session } from "@/lib/auth/session";
import { cn } from "@/lib/utils";

interface CategoryTheme {
  label: string;
  icon: ElementType;
  color: string;
  bg: string;
  border: string;
  accentBorder: string;
}

const CATEGORY_THEMES: Record<string, CategoryTheme> = {
  order: {
    label: "Pedido",
    icon: Package,
    color: "text-sky-400",
    bg: "bg-sky-500/10",
    border: "border-sky-500/30",
    accentBorder: "border-l-sky-500",
  },
  report: {
    label: "Certificación",
    icon: Award,
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/30",
    accentBorder: "border-l-emerald-500",
  },
  system: {
    label: "Sistema",
    icon: Sliders,
    color: "text-purple-400",
    bg: "bg-purple-500/10",
    border: "border-purple-500/30",
    accentBorder: "border-l-purple-500",
  },
  security: {
    label: "Seguridad",
    icon: ShieldAlert,
    color: "text-amber-400",
    bg: "bg-amber-500/10",
    border: "border-amber-500/30",
    accentBorder: "border-l-amber-500",
  },
  support: {
    label: "Soporte",
    icon: MessageSquare,
    color: "text-cyan-400",
    bg: "bg-cyan-500/10",
    border: "border-cyan-500/30",
    accentBorder: "border-l-cyan-500",
  },
};

const DEFAULT_THEME: CategoryTheme = {
  label: "Aviso",
  icon: Bell,
  color: "text-zinc-400",
  bg: "bg-zinc-500/10",
  border: "border-zinc-500/30",
  accentBorder: "border-l-zinc-500",
};

const PAGE_SIZE = 8;
const TABS = [
  { id: "all", label: "Todas" },
  { id: "unread", label: "Sin leer" },
  { id: "order", label: "Órdenes" },
  { id: "report", label: "Reportes" },
  { id: "support", label: "Soporte" },
  { id: "system", label: "Sistema" },
];

interface NotificationsCenterProps {
  session?: Session;
}

export function NotificationsCenter({ session }: NotificationsCenterProps) {
  const [tab, setTab] = useState("all");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [notifications, setNotifications] = useState(() =>
    getNotificationsForRole(session?.role),
  );

  const unread = notifications.filter((n) => !n.read).length;

  const filtered = useMemo(() => {
    if (tab === "all") return notifications;
    if (tab === "unread") return notifications.filter((n) => !n.read);
    return notifications.filter((n) => n.category === tab);
  }, [notifications, tab]);

  const visible = filtered.slice(0, visibleCount);

  function markAllRead() {
    setNotifications((items) => items.map((item) => ({ ...item, read: true })));
  }

  function handleItemRead(id: string) {
    setNotifications((items) =>
      items.map((item) => (item.id === id ? { ...item, read: true } : item)),
    );
  }

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/8 pb-5">
        <div>
          <div className="inline-flex items-center gap-2 rounded border border-gold/30 bg-gold/10 px-2.5 py-0.5 text-xs font-semibold text-gold mb-2">
            <Bell className="h-3 w-3" />
            <span>Centro de Notificaciones</span>
          </div>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Centro de Notificaciones y Alertas
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
            Historial de eventos operativos, avances de certificación y avisos
            oficiales del sistema.
          </p>
        </div>

        {unread > 0 && (
          <button
            type="button"
            onClick={markAllRead}
            className="inline-flex h-8 items-center gap-2 rounded-lg border border-gold/40 bg-gold/10 px-3.5 text-xs font-bold text-gold hover:bg-gold/20 transition-all cursor-pointer shadow-xs"
          >
            <CheckCheck className="h-3.5 w-3.5" />
            <span>Marcar todo como leído</span>
          </button>
        )}
      </div>

      <nav
        aria-label="Filtrar notificaciones"
        className="flex gap-1.5 overflow-x-auto pb-1 text-xs"
      >
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setTab(t.id);
              setVisibleCount(PAGE_SIZE);
            }}
            className={cn(
              "rounded-lg px-3 py-1.5 font-medium transition-colors cursor-pointer text-xs",
              tab === t.id
                ? "bg-gold text-gold-foreground font-bold shadow-xs"
                : "border border-white/8 bg-white/2 text-muted-foreground hover:text-foreground hover:bg-white/2",
            )}
          >
            {t.label}
            {t.id !== "all" && (
              <span className="ml-1 opacity-75 font-mono">
                (
                {t.id === "unread"
                  ? unread
                  : notifications.filter((n) => n.category === t.id).length}
                )
              </span>
            )}
          </button>
        ))}
      </nav>

      <ul className="space-y-2.5">
        {visible.length === 0 ? (
          <li className="rounded-xl border border-dashed border-white/8 bg-white/2 p-12 text-center text-xs text-muted-foreground">
            No hay notificaciones en esta categoría.
          </li>
        ) : (
          visible.map((n) => {
            const theme = CATEGORY_THEMES[n.category] || DEFAULT_THEME;
            const Icon = theme.icon;

            return (
              <li
                key={n.id}
                className={cn(
                  "rounded-xl border p-4 transition-all",
                  n.read
                    ? "border-white/8 bg-white/2 opacity-75 hover:opacity-100"
                    : cn(
                        "border-white/8 bg-[#0d0e11] shadow-md border-l-2",
                        theme.accentBorder,
                      ),
                )}
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className={cn(
                      "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border",
                      theme.border,
                      theme.bg,
                      theme.color,
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </div>

                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span
                          className={cn(
                            "text-[9px] font-bold uppercase tracking-wider",
                            theme.color,
                          )}
                        >
                          {theme.label}
                        </span>
                        <span className="text-zinc-600 text-xs">•</span>
                        <span className="text-[11px] text-muted-foreground/70 tabular-nums">
                          {n.date} · {n.time}
                        </span>
                      </div>
                      {!n.read && (
                        <span className="rounded border border-amber-500/40 bg-amber-500/15 px-1.5 py-0.2 text-[8px] font-extrabold uppercase text-amber-300 tracking-wider">
                          Nuevo
                        </span>
                      )}
                    </div>

                    <h2 className="font-bold text-foreground text-sm font-sans">
                      {n.title}
                    </h2>

                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {n.desc}
                    </p>
                  </div>

                  {n.href && (
                    <Link
                      href={n.href}
                      onClick={() => handleItemRead(n.id)}
                      className="inline-flex h-7.5 shrink-0 items-center gap-1 rounded-lg border border-white/8 bg-white/2 px-2.5 text-xs font-semibold text-foreground hover:text-gold hover:border-gold/40 transition-colors"
                    >
                      <span>Ver</span>
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                  )}
                </div>
              </li>
            );
          })
        )}
      </ul>

      {visibleCount < filtered.length && (
        <div className="pt-2 text-center">
          <button
            type="button"
            onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
            className="inline-flex h-8.5 items-center rounded-lg border border-white/8 bg-white/2 px-4 text-xs font-semibold text-foreground hover:bg-white/2 transition-colors cursor-pointer"
          >
            Cargar más notificaciones
          </button>
        </div>
      )}
    </div>
  );
}
