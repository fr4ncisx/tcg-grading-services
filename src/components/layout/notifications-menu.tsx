"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ElementType } from "react";
import {
  Bell,
  Package,
  Award,
  Sliders,
  ShieldAlert,
  MessageSquare,
} from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { getNotificationsForRole } from "@/lib/data/notifications";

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

interface NotificationsMenuProps {
  role?: "admin" | "grader" | "collector";
}

export function NotificationsMenu({ role }: NotificationsMenuProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState(() => getNotificationsForRole(role));
  const unread = items.filter((n) => !n.read).length;

  function markAllRead() {
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
  }

  function handleItemClick(id: string, href?: string) {
    setItems((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
    );
    setOpen(false);
    if (href) router.push(href);
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        aria-label={`Notificaciones (${unread} sin leer)`}
        className="relative inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground outline-none transition-colors hover:bg-white/2 hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
      >
        <Bell className="h-4 w-4" aria-hidden />
        {unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 inline-flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-amber-500 px-1 text-[9px] font-bold text-black tabular-nums">
            {unread}
          </span>
        )}
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="w-88 sm:w-96 p-0 shadow-2xl border-white/8 bg-[#0d0e11] backdrop-blur-xl rounded-xl overflow-hidden"
      >
        <div className="flex items-center justify-between gap-2 border-b border-white/8 px-4 py-3 bg-white/2">
          <div className="flex items-center gap-2">
            <span className="font-heading text-xs font-bold text-foreground uppercase tracking-wider">
              Notificaciones
            </span>
            {unread > 0 && (
              <span className="rounded border border-amber-500/40 bg-amber-500/10 px-1.5 py-0.2 font-mono text-[10px] font-bold text-amber-400 tabular-nums">
                {unread}
              </span>
            )}
          </div>
          {unread > 0 && (
            <button
              type="button"
              onClick={markAllRead}
              className="text-[11px] font-semibold text-gold hover:text-gold/80 transition-colors cursor-pointer"
            >
              Marcar todo leído
            </button>
          )}
        </div>
        <ul className="max-h-84 overflow-y-auto divide-y divide-white/6">
          {items.map((n) => {
            const theme = CATEGORY_THEMES[n.category] || DEFAULT_THEME;
            const Icon = theme.icon;

            return (
              <li key={n.id}>
                <button
                  type="button"
                  onClick={() => handleItemClick(n.id, n.href)}
                  className={`group relative flex w-full items-start gap-3 px-4 py-3 text-left transition-all cursor-pointer ${
                    n.read
                      ? "bg-transparent opacity-75 hover:bg-white/2 hover:opacity-100"
                      : `bg-white/2 hover:bg-white/2 border-l-2 ${theme.accentBorder}`
                  }`}
                >
                  <div
                    className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border ${theme.border} ${theme.bg} ${theme.color}`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </div>
                  <div className="flex-1 min-w-0 space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span
                          className={`text-[9px] font-bold uppercase tracking-wider ${theme.color}`}
                        >
                          {theme.label}
                        </span>
                        <span className="text-zinc-600 text-[9px]">•</span>
                        <span className="text-[10px] font-medium text-muted-foreground/70 tabular-nums">
                          {n.time}
                        </span>
                      </div>
                      {!n.read && (
                        <span className="rounded border border-amber-500/40 bg-amber-500/15 px-1 py-0.2 text-[8px] font-extrabold uppercase text-amber-300 tracking-wider shrink-0">
                          Nuevo
                        </span>
                      )}
                    </div>
                    <span className="block text-xs font-bold text-foreground leading-snug group-hover:text-white transition-colors">
                      {n.title}
                    </span>
                    <span className="block text-[11px] text-muted-foreground leading-relaxed line-clamp-2">
                      {n.desc}
                    </span>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
        <div className="border-t border-white/8 p-2 bg-white/2">
          <Link
            href="/dashboard/notifications"
            onClick={() => setOpen(false)}
            className="block rounded-lg px-3 py-1.5 text-center text-xs font-bold text-gold hover:bg-gold/10 transition-colors"
          >
            Ver todas las notificaciones
          </Link>
        </div>
      </PopoverContent>
    </Popover>
  );
}
