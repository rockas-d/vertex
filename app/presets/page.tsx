"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Header, Footer } from "@/components/layout";
import { PresetGallery } from "@/components/ui/preset-gallery";
import { Button } from "@/components/ui/button";
import { PRESETS, PresetCategory, CATEGORY_LABELS, Preset } from "@/lib/presets";
import { cn } from "@/lib/utils";

const CATEGORIES: (PresetCategory | null)[] = [
  null,
  "linear-algebra",
  "calculus",
  "chaos",
  "artistic",
];

export default function PresetsPage() {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState<PresetCategory | null>(null);

  const handleSelectPreset = (preset: Preset) => {
    router.push(`/playground?preset=${preset.id}`);
  };

  return (
    <>
      <Header />
      <main className="min-h-screen pt-16">
        <div className="container-full section-padding">
          <h1 className="display-large mb-4">Presets</h1>
          <p className="body-lg text-muted-foreground mb-8">
            Curated educational visualizations. Click to explore.
          </p>

          <div className="flex flex-wrap gap-2 mb-8">
            {CATEGORIES.map((category) => (
              <Button
                key={category ?? "all"}
                variant={selectedCategory === category ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(category)}
                className={cn(
                  selectedCategory === category && "bg-primary text-primary-foreground"
                )}
              >
                {category ? CATEGORY_LABELS[category] : "All"}
              </Button>
            ))}
          </div>

          <PresetGallery
            presets={PRESETS}
            onSelect={handleSelectPreset}
            filterCategory={selectedCategory}
          />
        </div>
      </main>
      <Footer />
    </>
  );
}
