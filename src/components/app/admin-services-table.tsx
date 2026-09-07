"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil } from "lucide-react";
import { toast } from "sonner";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import type { Service } from "@/lib/data/types";
import { formatARS } from "@/lib/data/format";

export function AdminServicesTable({ services }: { services: Service[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<Service | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSave(formData: FormData) {
    if (!editing) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editing.id,
          pricePerCard: Number(formData.get("price")),
          minDays: Number(formData.get("minDays")),
          maxDays: Number(formData.get("maxDays")),
          maxInsuredValue: Number(formData.get("maxInsuredValue")),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        const message = data.error ?? "No se pudo actualizar el servicio";
        setError(message);
        toast.error("No se pudo actualizar el servicio");
        return;
      }
      toast.success(`${editing.name} actualizado correctamente`);
      setEditing(null);
      router.refresh();
    } catch {
      toast.error("Error de conexión");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-card">
      <table className="w-full min-w-170 text-sm">
        <thead>
          <tr className="border-b border-border bg-muted/50 text-left">
            <th scope="col" className="px-4 py-3 font-semibold">
              Servicio
            </th>
            <th scope="col" className="px-4 py-3 font-semibold">
              Precio por carta
            </th>
            <th scope="col" className="px-4 py-3 font-semibold">
              Plazo
            </th>
            <th scope="col" className="px-4 py-3 font-semibold">
              Valor máx. asegurado
            </th>
            <th scope="col" className="px-4 py-3 font-semibold">
              Estado
            </th>
            <th scope="col" className="px-4 py-3 text-right font-semibold">
              Acción
            </th>
          </tr>
        </thead>
        <tbody>
          {services.map((s) => (
            <tr key={s.id} className="border-b border-border last:border-0">
              <td className="px-4 py-3 font-medium">{s.name}</td>
              <td className="px-4 py-3 font-heading font-bold tabular-nums">
                {formatARS(s.pricePerCard)}
              </td>
              <td className="px-4 py-3 tabular-nums text-muted-foreground">
                {s.minDays} a {s.maxDays} días hábiles
              </td>
              <td className="px-4 py-3 tabular-nums">
                {formatARS(s.maxInsuredValue)}
              </td>
              <td className="px-4 py-3">
                <span
                  className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${
                    s.isActive
                      ? "bg-emerald/10 text-emerald"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {s.isActive ? "Activo" : "Inactivo"}
                </span>
              </td>
              <td className="px-4 py-3 text-right">
                <button
                  type="button"
                  data-testid={`edit-service-${s.id}`}
                  onClick={() => {
                    setError(null);
                    setEditing(s);
                  }}
                  className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-background px-2.5 text-xs font-semibold transition-colors hover:bg-muted"
                >
                  <Pencil className="h-3 w-3" aria-hidden />
                  Editar
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <Sheet
        open={editing !== null}
        onOpenChange={(v) => (!v ? setEditing(null) : undefined)}
      >
        <SheetContent side="right" className="sm:max-w-sm">
          {editing && (
            <>
              <SheetHeader>
                <SheetTitle>Editar {editing.name}</SheetTitle>
                <SheetDescription>
                  Los cambios impactan de inmediato en la página pública de
                  tarifas.
                </SheetDescription>
              </SheetHeader>

              <form
                className="mt-6 space-y-4"
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSave(new FormData(e.currentTarget));
                }}
              >
                {error && (
                  <p
                    role="alert"
                    className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive"
                  >
                    {error}
                  </p>
                )}
                <div>
                  <label
                    htmlFor="price"
                    className="text-xs font-bold uppercase tracking-wide text-muted-foreground"
                  >
                    Precio por carta (ARS)
                  </label>
                  <input
                    id="price"
                    name="price"
                    type="number"
                    defaultValue={editing.pricePerCard}
                    required
                    className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="minDays"
                      className="text-xs font-bold uppercase tracking-wide text-muted-foreground"
                    >
                      Días mínimos
                    </label>
                    <input
                      id="minDays"
                      name="minDays"
                      type="number"
                      min={1}
                      defaultValue={editing.minDays}
                      required
                      className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="maxDays"
                      className="text-xs font-bold uppercase tracking-wide text-muted-foreground"
                    >
                      Días máximos
                    </label>
                    <input
                      id="maxDays"
                      name="maxDays"
                      type="number"
                      min={1}
                      defaultValue={editing.maxDays}
                      required
                      className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    />
                  </div>
                </div>
                <div>
                  <label
                    htmlFor="maxInsuredValue"
                    className="text-xs font-bold uppercase tracking-wide text-muted-foreground"
                  >
                    Valor máximo asegurado
                  </label>
                  <input
                    id="maxInsuredValue"
                    name="maxInsuredValue"
                    type="number"
                    min={10000}
                    defaultValue={editing.maxInsuredValue}
                    className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  />
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex h-10 w-full items-center justify-center rounded-md bg-primary text-sm font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90 disabled:opacity-50"
                >
                  {saving ? "Guardando…" : "Guardar cambios"}
                </button>
              </form>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
