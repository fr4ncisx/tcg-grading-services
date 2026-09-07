"use client";

import dynamic from "next/dynamic";
import { Sparkles } from "lucide-react";
import type { Slab3DViewerProps } from "./slab-3d/slab-3d-viewer";

export const Slab3DViewerLazy = dynamic<Slab3DViewerProps>(
  () => import("./slab-3d/slab-3d-viewer").then((mod) => mod.Slab3DViewer),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-135 w-full max-w-90 flex-col items-center justify-center rounded-3xl border border-white/8 bg-zinc-950/60 p-8 backdrop-blur-md shadow-card">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-gold border-t-transparent" />
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gold">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Inicializando Motor 3D PBR...</span>
          </div>
          <p className="text-[11px] text-muted-foreground text-center">
            Cargando refracción óptica y texturas numismáticas
          </p>
        </div>
      </div>
    ),
  },
);
