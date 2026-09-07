"use client";

import { useState } from "react";
import { LogOut } from "lucide-react";
import { toast } from "sonner";

export function LogoutButton({ label }: { label?: string }) {
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    setLoading(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      window.location.assign("/login");
    } catch {
      toast.error("No se pudo cerrar sesión");
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={loading}
      className="inline-flex w-full items-center gap-2 whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium text-destructive outline-none transition-colors hover:bg-destructive/10 focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50"
    >
      <LogOut className="h-4 w-4" aria-hidden />
      {label ?? "Cerrar sesión"}
    </button>
  );
}
