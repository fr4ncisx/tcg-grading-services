import { services } from "./mocks";
export function averageTurnaround(): number {
  const active = services.filter((s) => s.isActive);
  if (active.length === 0) return 0;
  const sum = active.reduce((acc, s) => acc + s.minDays + s.maxDays, 0) / 2;
  return Math.round(sum / active.length);
}
export function servicesCount(): number {
  return services.length;
}
