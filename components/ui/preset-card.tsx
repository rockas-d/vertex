"use client";

import { cn } from "@/lib/utils";
import { Preset, CATEGORY_COLORS, CATEGORY_LABELS } from "@/lib/presets";

export interface PresetCardProps {
  preset: Preset;
  onClick?: () => void;
  className?: string;
}

export function PresetCard({ preset, onClick, className }: PresetCardProps) {
  const categoryColor = CATEGORY_COLORS[preset.category];

  return (
    <button
      onClick={onClick}
      aria-label={`Open ${preset.name} preset - ${preset.description}`}
      className={cn(
        "group relative flex flex-col items-start gap-2 rounded-lg border p-4 text-left transition-all",
        "bg-card hover:bg-accent/10 hover:border-primary/50",
        "focus:outline-none focus:ring-2 focus:ring-primary/50",
        className
      )}
    >
      <div className="flex w-full items-start justify-between gap-2">
        <h3 className="font-medium text-sm group-hover:text-primary transition-colors">
          {preset.name}
        </h3>
        <span
          className="shrink-0 rounded-full px-2 py-0.5 text-xs font-medium"
          style={{
            backgroundColor: `${categoryColor}20`,
            color: categoryColor,
          }}
        >
          {CATEGORY_LABELS[preset.category]}
        </span>
      </div>

      <p className="text-xs text-muted-foreground line-clamp-2">
        {preset.description}
      </p>

      <div className="mt-auto flex items-center gap-2 text-xs text-muted-foreground">
        <span className="rounded bg-muted px-1.5 py-0.5 font-mono">
          {preset.visualizationType}
        </span>
        {preset.parameters.length > 0 && (
          <span>{preset.parameters.length} params</span>
        )}
      </div>
    </button>
  );
}
