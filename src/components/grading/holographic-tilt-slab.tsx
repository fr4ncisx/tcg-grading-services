"use client";

import React, { useRef, useState, useCallback } from "react";
import { cn } from "@/lib/utils";

interface HolographicTiltSlabProps {
  children: React.ReactNode;
  className?: string;
  intensity?: number;
  sheenColor?:
    "gold" | "amber" | "emerald" | "sapphire" | "crimson" | "obsidian";
  glareOpacity?: number;
}

export function HolographicTiltSlab({
  children,
  className,
  intensity = 8.5,
  sheenColor = "gold",
  glareOpacity = 0.32,
}: HolographicTiltSlabProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);
  const [glarePosition, setGlarePosition] = useState({
    x: 50,
    y: 50,
    opacity: 0,
  });

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const percentX = (x / rect.width) * 100;
      const percentY = (y / rect.height) * 100;

      const rX = ((y - rect.height / 2) / (rect.height / 2)) * -intensity;
      const rY = ((x - rect.width / 2) / (rect.width / 2)) * intensity;

      setRotateX(rX);
      setRotateY(rY);
      setGlarePosition({ x: percentX, y: percentY, opacity: glareOpacity });
    },
    [intensity, glareOpacity],
  );

  const handlePointerLeave = useCallback(() => {
    setRotateX(0);
    setRotateY(0);
    setGlarePosition((prev) => ({ ...prev, opacity: 0 }));
  }, []);

  const sheenGradients: Record<string, string> = {
    gold: "radial-gradient(circle at var(--gx) var(--gy), rgba(234,179,8,0.45) 0%, rgba(250,204,21,0.15) 30%, transparent 70%)",
    amber:
      "radial-gradient(circle at var(--gx) var(--gy), rgba(249,115,22,0.45) 0%, rgba(251,146,60,0.15) 30%, transparent 70%)",
    emerald:
      "radial-gradient(circle at var(--gx) var(--gy), rgba(16,185,129,0.45) 0%, rgba(52,211,153,0.15) 30%, transparent 70%)",
    sapphire:
      "radial-gradient(circle at var(--gx) var(--gy), rgba(59,130,246,0.45) 0%, rgba(96,165,250,0.15) 30%, transparent 70%)",
    crimson:
      "radial-gradient(circle at var(--gx) var(--gy), rgba(239,68,68,0.45) 0%, rgba(248,113,113,0.15) 30%, transparent 70%)",
    obsidian:
      "radial-gradient(circle at var(--gx) var(--gy), rgba(255,255,255,0.3) 0%, rgba(148,163,184,0.12) 30%, transparent 70%)",
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{ perspective: 1200 }}
      className={cn(
        "relative select-none transition-transform duration-150 ease-out",
        className,
      )}
    >
      <div
        style={{
          transform: `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
          transformStyle: "preserve-3d",
        }}
        className="relative h-full w-full rounded-2xl transition-transform duration-150 ease-out"
      >
        {children}

        <div
          aria-hidden="true"
          style={
            {
              "--gx": `${glarePosition.x}%`,
              "--gy": `${glarePosition.y}%`,
              background: sheenGradients[sheenColor],
              opacity: glarePosition.opacity,
            } as React.CSSProperties
          }
          className="pointer-events-none absolute inset-0 z-30 rounded-2xl transition-opacity duration-300 mix-blend-color-dodge"
        />

        <div
          aria-hidden="true"
          style={{
            background: `radial-gradient(circle at ${glarePosition.x}% ${glarePosition.y}%, rgba(255,255,255,0.25) 0%, transparent 60%)`,
            opacity: glarePosition.opacity,
          }}
          className="pointer-events-none absolute inset-0 z-30 rounded-2xl transition-opacity duration-300 mix-blend-overlay"
        />
      </div>
    </div>
  );
}
