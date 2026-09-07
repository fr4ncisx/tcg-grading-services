"use client";

import { useEffect, useRef, useState } from "react";
import { RotateCw, RefreshCw, Sparkles, Layers } from "lucide-react";
import { Slab3DScene } from "./slab-3d-scene";
import type { SlabLabelData } from "./slab-label-texture";
import { Button } from "@/components/ui/button";

export interface Slab3DViewerProps {
  labelData: SlabLabelData;
  frontImageUrl: string;
  backImageUrl?: string;
  className?: string;
}

export function Slab3DViewer({
  labelData,
  frontImageUrl,
  backImageUrl,
  className = "",
}: Slab3DViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<Slab3DScene | null>(null);
  const [isAutoRotate, setIsAutoRotate] = useState(true);

  useEffect(() => {
    if (!containerRef.current) return;

    const scene = new Slab3DScene({
      container: containerRef.current,
      labelData,
      frontImageUrl,
      backImageUrl,
    });
    sceneRef.current = scene;

    return () => {
      scene.destroy();
      sceneRef.current = null;
    };
  }, [labelData, frontImageUrl, backImageUrl]);

  const handleToggleAutoRotate = () => {
    if (!sceneRef.current) return;
    const next = !isAutoRotate;
    setIsAutoRotate(next);
    sceneRef.current.setAutoRotate(next);
  };

  const handleFlipFront = () => {
    if (!sceneRef.current) return;
    setIsAutoRotate(false);
    sceneRef.current.flipToFront();
  };

  const handleFlipBack = () => {
    if (!sceneRef.current) return;
    setIsAutoRotate(false);
    sceneRef.current.flipToBack();
  };

  const handleReset = () => {
    if (!sceneRef.current) return;
    setIsAutoRotate(true);
    sceneRef.current.resetView();
  };

  return (
    <div
      className={`relative flex flex-col items-center justify-center rounded-3xl border border-white/8 bg-zinc-950/60 p-4 backdrop-blur-md shadow-card ${className}`}
    >
      <div className="absolute top-4 left-4 z-10 flex items-center gap-1.5 rounded-xl border border-gold/40 bg-gold/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-gold backdrop-blur-md">
        <Sparkles className="h-3.5 w-3.5" />
        <span>Visor 3D WebGL PBR</span>
      </div>

      <div
        ref={containerRef}
        className="h-115 w-full max-w-90 cursor-grab active:cursor-grabbing touch-none select-none"
        style={{ minHeight: "440px" }}
      />

      <div className="mt-3 flex flex-wrap items-center justify-center gap-2 border-t border-border/40 pt-3 w-full">
        <Button
          variant="outline"
          size="sm"
          onClick={handleFlipFront}
          className="h-8 text-xs gap-1 rounded-xl border-border bg-card/60 hover:bg-card hover:text-gold transition-all"
        >
          <Layers className="h-3.5 w-3.5 text-gold" />
          <span>Anverso</span>
        </Button>

        <Button
          variant="outline"
          size="sm"
          onClick={handleFlipBack}
          className="h-8 text-xs gap-1 rounded-xl border-border bg-card/60 hover:bg-card hover:text-gold transition-all"
        >
          <Layers className="h-3.5 w-3.5 text-gold" />
          <span>Reverso</span>
        </Button>

        <Button
          variant="outline"
          size="sm"
          onClick={handleToggleAutoRotate}
          className={`h-8 text-xs gap-1 rounded-xl border-border transition-all ${
            isAutoRotate
              ? "bg-gold/15 text-gold border-gold/50"
              : "bg-card/60 hover:bg-card"
          }`}
        >
          <RotateCw
            className={`h-3.5 w-3.5 ${isAutoRotate ? "animate-spin" : ""}`}
          />
          <span>{isAutoRotate ? "Pausar Giro" : "Auto-Giro"}</span>
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={handleReset}
          className="h-8 text-xs gap-1 rounded-xl hover:bg-card/60 text-muted-foreground hover:text-foreground"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Restablecer</span>
        </Button>
      </div>

      <p className="mt-2 text-[10px] text-muted-foreground">
        Arrastra con el cursor o dedo para rotar 360° en cualquier dirección.
      </p>
    </div>
  );
}
