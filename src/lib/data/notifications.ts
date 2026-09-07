export interface NotificationItem {
  id: string;
  title: string;
  desc: string;
  time: string;
  date: string;
  category: "order" | "report" | "system" | "security" | "support";
  href?: string;
  read: boolean;
}

export const COLLECTOR_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "notif-col-1",
    title: "Paquete recibido en mesa de entrada",
    desc: "El envío de tu orden #100001 ingresó a las instalaciones de certificación de Royal Mint Certification.",
    time: "Hace 5 min",
    date: "2026-08-28 09:10",
    category: "order",
    href: "/dashboard/requests/100001",
    read: false,
  },
  {
    id: "notif-col-2",
    title: "Inspección microscópica en curso",
    desc: "Tu ejemplar Charizard ex #125/197 está siendo analizado bajo magnificación óptica 10x–100x.",
    time: "Hace 2 horas",
    date: "2026-08-28 07:15",
    category: "report",
    href: "/dashboard/reports/2",
    read: true,
  },
  {
    id: "notif-col-3",
    title: "Actualización de Protocolo de Errores de Manufactura",
    desc: "Nuevos códigos de anomalías de imprenta ERR-01 a ERR-08 disponibles en la ficha técnica.",
    time: "Hace 1 día",
    date: "2026-08-27 14:30",
    category: "system",
    href: "/services/scale",
    read: true,
  },
  {
    id: "notif-col-4",
    title: "Certificado Crown Gold emitido",
    desc: "Tu certificado oficial #84910294 para Lionel Messi #ARG20 fue registrado con éxito en Mi Colección.",
    time: "Hace 2 días",
    date: "2026-08-26 18:00",
    category: "report",
    href: "/report/84910294",
    read: true,
  },
  {
    id: "notif-col-5",
    title: "Sellado por ultrasonido y despacho",
    desc: "Tu lote #100010 fue encapsulado y despachado con código de seguimiento postal asignado.",
    time: "Hace 3 días",
    date: "2026-08-25 16:45",
    category: "order",
    href: "/dashboard/requests/100010",
    read: true,
  },
];

export const ADMIN_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "notif-adm-1",
    title: "Nueva orden de mostrador ingresada",
    desc: "Orden #100001 generada vía mesa de entrada. Pendiente de verificación de lote de cartas.",
    time: "Hace 8 min",
    date: "2026-08-28 09:05",
    category: "order",
    href: "/dashboard/admin",
    read: false,
  },
  {
    id: "notif-adm-2",
    title: "Acreditación de pago por transferencia",
    desc: "Comprobante recibido para la orden #100004. Requiere confirmación con doble factor.",
    time: "Hace 45 min",
    date: "2026-08-28 08:30",
    category: "security",
    href: "/dashboard/admin",
    read: false,
  },
  {
    id: "notif-adm-3",
    title: "Certificado oficial #84910294 emitido",
    desc: "El especialista de graduación completó la inspección asignando nota 10 Crown Gold.",
    time: "Hace 3 horas",
    date: "2026-08-28 06:15",
    category: "report",
    href: "/report/84910294",
    read: true,
  },
  {
    id: "notif-adm-4",
    title: "Alerta de inventario de Graded Cases",
    desc: "Nivel de suministro bajo en acrílicos con filtro UV 99%. Quedan 24 unidades en depósito.",
    time: "Hace 1 día",
    date: "2026-08-27 15:20",
    category: "system",
    href: "/dashboard/admin/inventory",
    read: true,
  },
  {
    id: "notif-adm-5",
    title: "Nueva consulta en mesa de entrada",
    desc: "Consulta recibida de usuario solicitando asesoramiento para embalaje y despacho postal.",
    time: "Hace 2 días",
    date: "2026-08-26 12:40",
    category: "support",
    href: "/dashboard/admin/messages",
    read: true,
  },
];

export const GRADER_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "notif-grd-1",
    title: "Nuevo lote asignado a mesa de graduación",
    desc: "La orden #100001 (2 cartas de Pokémon) fue admitida para análisis de 5 subgrados.",
    time: "Hace 15 min",
    date: "2026-08-28 09:00",
    category: "report",
    href: "/dashboard/grader",
    read: false,
  },
  {
    id: "notif-grd-2",
    title: "Protocolo técnico ERR sincronizado",
    desc: "Actualización en criterios de descarte técnico para anomalías de manufactura Crown Amber.",
    time: "Hace 1 día",
    date: "2026-08-27 14:30",
    category: "system",
    href: "/services/scale",
    read: true,
  },
  {
    id: "notif-grd-3",
    title: "Recepción de lote verificada",
    desc: "Paquete de la orden #100003 verificado en mesa de entrada y trasladado a sala limpia.",
    time: "Hace 2 días",
    date: "2026-08-26 11:20",
    category: "order",
    href: "/dashboard/grader",
    read: true,
  },
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] =
  COLLECTOR_NOTIFICATIONS;

export function getNotificationsForRole(role?: string): NotificationItem[] {
  if (role === "admin") return ADMIN_NOTIFICATIONS;
  if (role === "grader") return GRADER_NOTIFICATIONS;
  return COLLECTOR_NOTIFICATIONS;
}
