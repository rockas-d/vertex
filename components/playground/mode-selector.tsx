"use client";

import { Waves, Grid3X3, Orbit } from "lucide-react";
import { cn } from "@/lib/utils";
import type { VisualizationMode } from "./types";

interface ModeSelectorProps {
  mode: VisualizationMode;
  onModeChange: (mode: VisualizationMode) => void;
}

export function ModeSelector({ mode, onModeChange }: ModeSelectorProps) {
  return (
    <div className="p-4 border-b border-border">
      <div className="flex gap-2">
        <button
          onClick={() => onModeChange("surface")}
          className={cn(
            "flex-1 py-2 text-xs font-medium rounded transition-colors flex items-center justify-center gap-1.5",
            mode === "surface"
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-muted-foreground hover:text-foreground",
          )}
        >
          <Waves className="h-3 w-3" />
          Surface
        </button>
        <button
          onClick={() => onModeChange("matrix")}
          className={cn(
            "flex-1 py-2 text-xs font-medium rounded transition-colors flex items-center justify-center gap-1.5",
            mode === "matrix"
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-muted-foreground hover:text-foreground",
          )}
        >
          <Grid3X3 className="h-3 w-3" />
          Matrix
        </button>
        <button
          onClick={() => onModeChange("attractor")}
          className={cn(
            "flex-1 py-2 text-xs font-medium rounded transition-colors flex items-center justify-center gap-1.5",
            mode === "attractor"
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-muted-foreground hover:text-foreground",
          )}
        >
          <Orbit className="h-3 w-3" />
          Attractor
        </button>
      </div>
    </div>
  );
}
