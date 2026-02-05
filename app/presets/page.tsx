"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { Header } from "@/components/layout";
import {
  PRESETS,
  PresetCategory,
  CATEGORY_LABELS,
  CATEGORY_COLORS,
  Preset,
} from "@/lib/presets";
import { cn } from "@/lib/utils";
import { ease } from "@/lib/animations";
import { useLogoColor } from "@/lib/providers/logo-color";

const CATEGORIES: (PresetCategory | null)[] = [
  null,
  "linear-algebra",
  "calculus",
  "chaos",
  "artistic",
];

function PresetCard({ preset, index }: { preset: Preset; index: number }) {
  const router = useRouter();
  const categoryColor = CATEGORY_COLORS[preset.category];

  return (
    <motion.button
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.03, ease: ease.premium }}
      onClick={() => router.push(`/playground?preset=${preset.id}`)}
      className="group relative flex flex-col items-start gap-3 p-5 text-left transition-all border border-white/10 rounded-lg hover:bg-white/[0.02] hover:border-white/20"
    >
      <div className="flex items-center gap-2 mb-1">
        <span
          className="w-2 h-2 rounded-full"
          style={{ backgroundColor: categoryColor }}
        />
        <span className="font-mono text-xs text-muted-foreground uppercase tracking-wider">
          {CATEGORY_LABELS[preset.category]}
        </span>
      </div>

      <h3 className="text-lg font-bold tracking-tight group-hover:text-primary transition-colors">
        {preset.name}
      </h3>

      <p className="text-sm text-muted-foreground line-clamp-2 flex-1">
        {preset.description}
      </p>

      <div className="flex items-center justify-between w-full mt-auto pt-3 border-t border-border/50">
        <span className="font-mono text-xs text-muted-foreground/60">
          {preset.visualizationType}
        </span>
        <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
      </div>
    </motion.button>
  );
}

export default function PresetsPage() {
  const [selectedCategory, setSelectedCategory] =
    useState<PresetCategory | null>(null);
  const { setColor } = useLogoColor();

  const filteredPresets = selectedCategory
    ? PRESETS.filter((p) => p.category === selectedCategory)
    : PRESETS;

  useEffect(() => {
    const color = selectedCategory ? CATEGORY_COLORS[selectedCategory] : null;
    setColor(color);
    return () => setColor(null);
  }, [selectedCategory, setColor]);

  return (
    <>
      <Header />
      <main>
        <section className="h-[60vh] flex items-end pb-16">
          <div className="container-full">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: ease.premium }}
            >
              <h1 className="text-[15vw] sm:text-[10vw] font-black tracking-tighter leading-[0.9] mb-2">
                PRESETS
              </h1>
              <p className="text-base text-muted-foreground whitespace-nowrap">
                Curated visualizations. Click to explore.
              </p>
            </motion.div>
          </div>
        </section>

        <section className="min-h-screen pb-20">
          <div className="container-full">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.2, ease: ease.premium }}
              className="flex flex-wrap gap-6 mb-6"
            >
              {CATEGORIES.map((category) => {
                const isSelected = selectedCategory === category;
                const color = category
                  ? CATEGORY_COLORS[category]
                  : "var(--primary)";

                return (
                  <button
                    key={category ?? "all"}
                    onClick={() => setSelectedCategory(category)}
                    className={cn(
                      "font-mono text-sm tracking-wider transition-all",
                      isSelected
                        ? "text-foreground"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <span className="flex items-center gap-2">
                      {isSelected && (
                        <motion.span
                          layoutId="category-indicator"
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: color }}
                        />
                      )}
                      {category ? CATEGORY_LABELS[category] : "All"}
                    </span>
                  </button>
                );
              })}
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredPresets.map((preset, index) => (
                <PresetCard key={preset.id} preset={preset} index={index} />
              ))}
            </div>

            {filteredPresets.length === 0 && (
              <p className="text-center text-muted-foreground py-16">
                No presets found
              </p>
            )}

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.4, ease: ease.premium }}
              className="font-mono text-xs text-muted-foreground mt-8"
            >
              {filteredPresets.length} preset
              {filteredPresets.length !== 1 ? "s" : ""}
              {selectedCategory && ` in ${CATEGORY_LABELS[selectedCategory]}`}
            </motion.p>
          </div>
        </section>
      </main>
    </>
  );
}
