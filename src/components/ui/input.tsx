import * as React from "react";
import { cn } from "@/lib/utils";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  variant?: "default" | "error";
};

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, variant = "default", ...props }, ref) => {
    return (
      <input
        type={type}
        ref={ref}
        className={cn(
          "flex h-10 w-full rounded-xl border bg-card/80 px-3.5 py-2 text-sm text-foreground [color-scheme:dark] transition-all duration-150 outline-none placeholder:text-muted-foreground/60 focus-visible:border-gold/60 focus-visible:ring-1 focus-visible:ring-gold/30 disabled:cursor-not-allowed disabled:opacity-40",
          variant === "error"
            ? "border-destructive/60 focus-visible:border-destructive focus-visible:ring-destructive/30"
            : "border-white/12 hover:border-white/20",
          className,
        )}
        {...props}
      />
    );
  },
);
Input.displayName = "Input";

export { Input };
