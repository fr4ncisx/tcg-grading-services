import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
  variant?: "navbar" | "stacked";
}

export function Logo({
  className,
  size = "md",
  variant = "navbar",
}: LogoProps) {
  const navbarDimensions = {
    sm: { width: 151, height: 32, className: "h-8 w-auto" },
    md: { width: 180, height: 38, className: "h-9.5 md:h-10 w-auto" },
    lg: { width: 217, height: 46, className: "h-11 md:h-12 w-auto" },
    xl: { width: 255, height: 54, className: "h-13 md:h-14 w-auto" },
  };

  const stackedDimensions = {
    sm: { width: 40, height: 40, className: "h-10 w-10" },
    md: { width: 64, height: 64, className: "h-16 w-16" },
    lg: { width: 96, height: 96, className: "h-24 w-24" },
    xl: { width: 128, height: 128, className: "h-32 w-32" },
  };

  const isStacked = variant === "stacked";
  const current = isStacked
    ? (stackedDimensions[size] ?? stackedDimensions.md)
    : (navbarDimensions[size] ?? navbarDimensions.md);

  const logoSrc = isStacked ? "/LOGO.svg" : "/navbar.svg";

  return (
    <Link
      href="/"
      aria-label="Royal Mint Certification — Inicio"
      className={cn(
        "inline-flex items-center group select-none transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98]",
        className,
      )}
    >
      <div className="relative flex items-center justify-center">
        <Image
          src={logoSrc}
          alt="Royal Mint Certification"
          width={current.width}
          height={current.height}
          priority
          style={{ width: "auto", height: "auto" }}
          className={cn("object-contain drop-shadow-md", current.className)}
        />
      </div>
    </Link>
  );
}
