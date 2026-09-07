"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "todas", label: "Todas" },
  { id: "pendientes", label: "Pendientes" },
  { id: "entregadas", label: "Entregadas" },
];

export function RequestsFilterToolbar({
  counts,
}: {
  counts: Record<string, number>;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const current = searchParams.get("tab") ?? "todas";

  return (
    <nav
      aria-label="Filtrar solicitudes"
      className="flex gap-1 overflow-x-auto border-b border-border"
    >
      {TABS.map((tab) => (
        <Link
          key={tab.id}
          href={`${pathname}?tab=${tab.id}`}
          replace
          scroll={false}
          aria-current={current === tab.id ? "page" : undefined}
          className={cn(
            "whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary",
            current === tab.id
              ? "border-primary font-semibold text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground",
          )}
        >
          {tab.label} ({counts[tab.id] ?? 0})
        </Link>
      ))}
    </nav>
  );
}
