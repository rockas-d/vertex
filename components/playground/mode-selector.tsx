"use client";

import { Waves, Grid3X3, Orbit } from "lucide-react";
import { cn } from "@/lib/utils";
import type { VisualizationMode } from "./types";

interface ModeSelectorProps {
  mode: VisualizationMode;
  onModeChange: (mode: VisualizationMode) => void;
  compact?: boolean;
}

const modes = [
  { id: "surface" as const, icon: Waves, label: "Surface" },
  { id: "matrix" as const, icon: Grid3X3, label: "Matrix" },
  { id: "attractor" as const, icon: Orbit, label: "Attractor" },
];

export function ModeSelector({ mode, onModeChange, compact }: ModeSelectorProps) {
  if (compact) {
    return (
      <div className="flex gap-1">
        {modes.map(({ id, icon: Icon }) => (
          <button
            key={id}
            onClick={() => onModeChange(id)}
            className={cn(
              "p-2 rounded transition-colors",
              mode === id
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:text-foreground",
            )}
          >
            <Icon className="h-4 w-4" />
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className="p-4 border-b border-border">
      <div className="flex gap-2">
        {modes.map(({ id, icon: Icon, label }) => (
          <button
            key={id}
            onClick={() => onModeChange(id)}
            className={cn(
              "flex-1 py-2 text-xs font-medium rounded transition-colors flex items-center justify-center gap-1.5",
              mode === id
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:text-foreground",
            )}
          >
            <Icon className="h-3 w-3" />
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
