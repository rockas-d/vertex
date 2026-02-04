"use client";

import { cn } from "@/lib/utils";
import { Preset, PresetCategory, CATEGORY_LABELS } from "@/lib/presets";
import { PresetCard } from "./preset-card";

export interface PresetGalleryProps {
  presets: Preset[];
  onSelect: (preset: Preset) => void;
  filterCategory?: PresetCategory | null;
  className?: string;
}

export function PresetGallery({
  presets,
  onSelect,
  filterCategory,
  className,
}: PresetGalleryProps) {
  const filteredPresets = filterCategory
    ? presets.filter((p) => p.category === filterCategory)
    : presets;

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {filteredPresets.length} preset{filteredPresets.length !== 1 ? "s" : ""}
          {filterCategory && ` in ${CATEGORY_LABELS[filterCategory]}`}
        </p>
      </div>

      {filteredPresets.length === 0 ? (
        <p className="text-center text-muted-foreground py-8">
          No presets found
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredPresets.map((preset) => (
            <PresetCard
              key={preset.id}
              preset={preset}
              onClick={() => onSelect(preset)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
