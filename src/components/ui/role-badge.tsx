import { cn } from "@/lib/utils";

interface RoleBadgeProps {
  role: "admin" | "grader" | "collector";
  className?: string;
}

const roleStyles: Record<
  "admin" | "grader",
  { label: string; classes: string }
> = {
  grader: {
    label: "Especialista",
    classes:
      "border-emerald-500/40 bg-emerald-500/15 text-emerald-300 font-bold shadow-xs",
  },
  admin: {
    label: "Administrador",
    classes: "border-gold/50 bg-gold/20 text-gold font-bold shadow-xs",
  },
};

export function RoleBadge({ role, className }: RoleBadgeProps) {
  if (role === "collector") {
    return null;
  }

  const config = roleStyles[role];
  if (!config) return null;

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-semibold tracking-widest uppercase shadow-2xs",
        config.classes,
        className,
      )}
    >
      {config.label}
    </span>
  );
}
