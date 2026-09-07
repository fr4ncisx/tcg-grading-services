import Link from "next/link";
import { requireAdmin } from "@/lib/auth/dal";
import {
  getAvailableGradedCaseStock,
  getContactThreads,
  getDynamicServices,
  getErrorReports,
  getPendingTransferOrders,
} from "@/lib/data/store";
import { users, requests } from "@/lib/data/mocks";
import { formatARS } from "@/lib/data/format";
import { AdminServicesTable } from "@/components/app/admin-services-table";
import { UserActionToggle } from "@/components/app/user-action-toggle";
import { AdminKanban } from "@/components/app/admin-kanban";
import {
  ArrowRightLeft,
  Award,
  Boxes,
  MessageSquare,
  PlusCircle,
  Sparkles,
  Tag,
  TrendingUp,
  Users,
} from "lucide-react";

export const metadata = {
  title: "Panel de Control y Producción",
};

export default async function AdminPage() {
  await requireAdmin();
  const [services, pendingTransfers, availableStock, allThreads, allReports] =
    await Promise.all([
      getDynamicServices(),
      getPendingTransferOrders(),
      getAvailableGradedCaseStock(),
      getContactThreads(),
      getErrorReports(),
    ]);

  const pendingMessagesCount = allThreads.filter(
    (t) => t.status === "pending",
  ).length;
  const openReportsCount = allReports.filter((r) => r.status === "open").length;
  const totalPendingSupport = pendingMessagesCount + openReportsCount;

  const totalRevenue = requests.reduce((acc, r) => acc + r.total, 0);
  const avgTicket = requests.length
    ? Math.round(totalRevenue / requests.length)
    : 0;

  const graders = users
    .filter((u) => u.role === "grader" || u.role === "admin")
    .map((u) => ({ id: u.id, name: `${u.name} ${u.lastName}` }));

  return (
    <div className="space-y-10 pb-12">
      <div className="border-b border-border/80 pb-6 space-y-2">
        <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gold">
          <Award className="h-3.5 w-3.5" />
          <span>Mesa Directiva y Supervisión Operativa</span>
        </div>
        <h1 className="font-heading text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
          Panel de Administración
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground ">
          Supervisión operativa, flujo de certificación en tiempo real, control
          de stock y verificación de pagos.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <Link
          href="/dashboard/admin/transfers"
          className="flex items-center justify-between p-4 rounded-xl border border-white/10 bg-card hover:border-gold/40 hover:bg-card/90 transition-all cursor-pointer group"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-500/10 text-sky-400 group-hover:bg-sky-500/20">
              <ArrowRightLeft className="h-5 w-5" />
            </div>
            <div>
              <span className="text-xs font-bold text-foreground block">
                Transferencias
              </span>
              <span className="text-[11px] text-muted-foreground">
                Plazo 48hs hábiles
              </span>
            </div>
          </div>
          <span className="rounded-md bg-sky-500/15 border border-sky-500/30 px-2 py-0.5 font-mono text-xs font-bold text-sky-300">
            {pendingTransfers.length}
          </span>
        </Link>

        <Link
          href="/dashboard/admin/inventory"
          className="flex items-center justify-between p-4 rounded-xl border border-white/10 bg-card hover:border-gold/40 hover:bg-card/90 transition-all cursor-pointer group"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/10 text-amber-400 group-hover:bg-amber-500/20">
              <Boxes className="h-5 w-5" />
            </div>
            <div>
              <span className="text-xs font-bold text-foreground block">
                Graded Cases
              </span>
              <span className="text-[11px] text-muted-foreground">
                Stock y Reservas
              </span>
            </div>
          </div>
          <span className="rounded-md bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 font-mono text-xs font-bold text-amber-300">
            {availableStock}
          </span>
        </Link>

        <Link
          href="/dashboard/admin/messages"
          className="flex items-center justify-between p-4 rounded-xl border border-white/10 bg-card hover:border-gold/40 hover:bg-card/90 transition-all cursor-pointer group"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-500/10 text-purple-400 group-hover:bg-purple-500/20">
              <MessageSquare className="h-5 w-5" />
            </div>
            <div>
              <span className="text-xs font-bold text-foreground block">
                Mensajes y Errores
              </span>
              <span className="text-[11px] text-muted-foreground">
                Soporte y Fallos
              </span>
            </div>
          </div>
          <span
            className={`rounded-md px-2 py-0.5 font-mono text-xs font-bold border ${
              totalPendingSupport > 0
                ? "bg-amber-500/15 border-amber-500/30 text-amber-300"
                : "bg-muted text-muted-foreground border-border"
            }`}
          >
            {totalPendingSupport}
          </span>
        </Link>

        <Link
          href="/dashboard/admin/discounts"
          className="flex items-center justify-between p-4 rounded-xl border border-white/10 bg-card hover:border-gold/40 hover:bg-card/90 transition-all cursor-pointer group"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400 group-hover:bg-emerald-500/20">
              <Tag className="h-5 w-5" />
            </div>
            <div>
              <span className="text-xs font-bold text-foreground block">
                Cupones y Fidelidad
              </span>
              <span className="text-[11px] text-muted-foreground">
                Promociones y Descuentos
              </span>
            </div>
          </div>
          <span className="text-xs text-muted-foreground font-mono">Ver →</span>
        </Link>

        <Link
          href="/dashboard/admin/new"
          className="flex items-center justify-between p-4 rounded-xl border border-gold/30 bg-gold/5 hover:border-gold hover:bg-gold/10 transition-all cursor-pointer group"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gold/15 text-gold group-hover:bg-gold/25">
              <PlusCircle className="h-5 w-5" />
            </div>
            <div>
              <span className="text-xs font-bold text-gold block">
                Carga Asistida
              </span>
              <span className="text-[11px] text-muted-foreground">
                WhatsApp / Redes
              </span>
            </div>
          </div>
          <span className="text-xs text-gold font-bold">+</span>
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-border/80 bg-background/80 p-5 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Facturación Total (ARS)</span>
            <TrendingUp className="h-4 w-4 text-emerald" />
          </div>
          <p className="font-heading text-2xl sm:text-3xl font-bold text-foreground tabular-nums">
            {formatARS(totalRevenue)}
          </p>
          <p className="text-[10px] text-muted-foreground ">
            100% cobros procesados
          </p>
        </div>

        <div className="rounded-2xl border border-border/80 bg-background/80 p-5 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Ticket Promedio</span>
            <Sparkles className="h-4 w-4 text-gold" />
          </div>
          <p className="font-heading text-2xl sm:text-3xl font-bold text-gold tabular-nums">
            {formatARS(avgTicket)}
          </p>
          <p className="text-[10px] text-muted-foreground ">
            Por orden emitida
          </p>
        </div>

        <div className="rounded-2xl border border-border/80 bg-background/80 p-5 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Órdenes en Laboratorio</span>
            <Award className="h-4 w-4 text-blue-400" />
          </div>
          <p className="font-heading text-2xl sm:text-3xl font-bold text-foreground tabular-nums">
            {requests.length}
          </p>
          <p className="text-[10px] text-muted-foreground ">
            Histórico consolidado
          </p>
        </div>

        <div className="rounded-2xl border border-border/80 bg-background/80 p-5 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Usuarios Activos</span>
            <Users className="h-4 w-4 text-purple-400" />
          </div>
          <p className="font-heading text-2xl sm:text-3xl font-bold text-foreground tabular-nums">
            {users.length}
          </p>
          <p className="text-[10px] text-muted-foreground ">
            Usuarios y Especialistas
          </p>
        </div>
      </div>

      <section className="space-y-4">
        <h2 className="font-heading text-lg font-bold text-foreground">
          Mesa de Control de Producción (Cola por Estados)
        </h2>
        <AdminKanban requests={requests} graders={graders} />
      </section>

      <section className="space-y-4 rounded-3xl border border-border/80 bg-background/80 p-6 shadow-sm">
        <div>
          <h2 className="font-heading text-lg font-bold text-foreground">
            Gestión de Tarifas y Plazos de Servicios
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Modifica en tiempo real los precios, rangos de días hábiles de
            laboratorio y límites de cobertura que impactan en toda la
            plataforma.
          </p>
        </div>
        <div className="pt-2">
          <AdminServicesTable services={services} />
        </div>
      </section>

      <section className="space-y-4 rounded-3xl border border-border/80 bg-background/80 p-6 shadow-sm">
        <div>
          <h2 className="font-heading text-lg font-bold text-foreground">
            Gestión de Usuarios y Roles RBAC
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Control de cuentas, roles de especialista y estado de habilitación.
          </p>
        </div>
        <div className="overflow-x-auto rounded-2xl border border-border/60">
          <table className="w-full text-xs ">
            <thead>
              <tr className="border-b border-border/60 bg-card/80 text-left text-muted-foreground uppercase font-bold">
                <th className="px-4 py-3">Nombre</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Rol</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3">Registro</th>
                <th className="px-4 py-3">Inversión (LTV)</th>
                <th className="px-4 py-3">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-card/40 transition-colors">
                  <td className="px-4 py-3 font-bold text-foreground">
                    {u.name} {u.lastName}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{u.email}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-md border border-border bg-card px-2 py-0.5 font-bold uppercase text-[10px]">
                      {u.role}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {u.isActive === false ? (
                      <span className="text-destructive font-bold">
                        Inactivo
                      </span>
                    ) : (
                      <span className="text-emerald font-bold">Activo</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {u.registeredAt}
                  </td>
                  <td className="px-4 py-3 font-bold text-foreground">
                    {formatARS(u.id === 1 ? totalRevenue : 0)}
                  </td>
                  <td className="px-4 py-3">
                    {u.role !== "admin" ? (
                      <UserActionToggle
                        userId={u.id}
                        isActive={u.isActive !== false}
                      />
                    ) : (
                      "-"
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
