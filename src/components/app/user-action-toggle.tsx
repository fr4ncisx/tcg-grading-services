"use client";

import { useState } from "react";
import { toast } from "sonner";
import { setUserActiveState } from "@/app/(app)/dashboard/admin/actions";

export function UserActionToggle({
  userId,
  isActive,
}: {
  userId: number;
  isActive: boolean;
}) {
  const [pending, setPending] = useState(false);

  async function handleClick() {
    setPending(true);
    const result = await setUserActiveState(userId, !isActive);
    setPending(false);
    if (result.ok) {
      toast.success(result.message ?? "Estado actualizado");
    } else {
      toast.error(result.message ?? "Acceso restringido");
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={pending}
      aria-label={`${isActive ? "Desactivar" : "Activar"} usuario ${userId}`}
      className={`inline-flex h-8 items-center rounded-md border px-2.5 text-xs font-semibold transition-colors disabled:opacity-50 ${
        isActive
          ? "border-destructive/30 bg-destructive/5 text-destructive hover:bg-destructive/10"
          : "border-emerald/30 bg-emerald/5 text-emerald hover:bg-emerald/10"
      }`}
    >
      {pending ? "…" : isActive ? "Desactivar" : "Activar"}
    </button>
  );
}
