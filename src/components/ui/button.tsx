"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "@/lib/utils";

type Variant =
  | "default"
  | "gold"
  | "outline"
  | "ghost"
  | "secondary"
  | "destructive"
  | "link";
type Size = "xs" | "sm" | "md" | "lg" | "icon";

const variants: Record<Variant, string> = {
  default:
    "bg-foreground text-background font-bold shadow-xs hover:opacity-90 active:scale-[0.98]",
  gold: "bg-gold text-gold-foreground font-bold shadow-xs hover:bg-gold/90 active:scale-[0.98]",
  outline:
    "border border-white/12 bg-card/60 text-foreground shadow-xs hover:bg-white/2 hover:border-white/20 active:scale-[0.98]",
  secondary:
    "border border-white/10 bg-secondary text-secondary-foreground shadow-xs hover:bg-white/2 hover:border-white/20 active:scale-[0.98]",
  ghost:
    "text-foreground/90 hover:bg-white/2 hover:text-foreground active:scale-[0.98]",
  destructive:
    "border border-destructive/30 bg-destructive/10 text-destructive shadow-xs hover:bg-destructive/20 active:scale-[0.98]",
  link: "text-gold underline-offset-4 hover:underline",
};

const sizes: Record<Size, string> = {
  xs: "h-7 rounded-lg px-2.5 text-xs font-medium gap-1.5",
  sm: "h-8.5 rounded-xl px-3.5 text-xs font-semibold gap-2",
  md: "h-10 rounded-xl px-4.5 text-sm font-semibold gap-2",
  lg: "h-12 rounded-2xl px-6 text-sm font-bold gap-2.5",
  icon: "h-9 w-9 rounded-xl",
};

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { className, variant = "default", size = "md", asChild = false, ...props },
    ref,
  ) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        data-variant={variant}
        className={cn(
          "inline-flex cursor-pointer items-center justify-center whitespace-nowrap outline-none transition-all duration-150 focus-visible:ring-1 focus-visible:ring-gold/50 focus-visible:border-gold/60 disabled:pointer-events-none disabled:opacity-40 select-none",
          variants[variant],
          sizes[size],
          className,
        )}
        {...props}
      >
        {props.children}
      </Comp>
    );
  },
);
Button.displayName = "Button";
