"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";

export function CopyCouponButton({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      toast.success(`Código ${code} copiado`);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("No se pudo copiar el código");
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      title="Copiar código"
      aria-label={`Copiar código ${code}`}
      className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/10 bg-white/5 text-muted-foreground hover:text-foreground active:scale-95 transition-all cursor-pointer"
    >
      {copied ? (
        <Check className="h-3.5 w-3.5 text-emerald" aria-hidden />
      ) : (
        <Copy className="h-3.5 w-3.5" aria-hidden />
      )}
    </button>
  );
}
