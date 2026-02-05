"use client";

import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import { ATTRACTOR_EXAMPLES } from "./constants";
import type { AttractorType } from "@/components/visualizations";
import type { AttractorExample, LorenzParams, RosslerParams } from "./types";

interface AttractorPanelProps {
  attractorType: AttractorType;
  lorenzParams: LorenzParams;
  rosslerParams: RosslerParams;
  selectedExample: string | null;
  onTypeChange: (type: AttractorType) => void;
  onLorenzChange: (param: "sigma" | "rho" | "beta", value: number) => void;
  onRosslerChange: (param: "a" | "b" | "c", value: number) => void;
  onExampleClick: (example: AttractorExample) => void;
}

export function AttractorPanel({
  attractorType,
  lorenzParams,
  rosslerParams,
  selectedExample,
  onTypeChange,
  onLorenzChange,
  onRosslerChange,
  onExampleClick,
}: AttractorPanelProps) {
  return (
    <div className="flex-1 min-h-0 flex flex-col">
      <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-4">
        <div>
          <label className="text-xs uppercase tracking-widest text-muted-foreground mb-2 block">
            Attractor Type
          </label>
          <div className="flex gap-2">
            <button
              onClick={() => onTypeChange("lorenz")}
              className={cn(
                "flex-1 py-1.5 text-xs rounded border transition-colors",
                attractorType === "lorenz"
                  ? "bg-primary text-primary-foreground border-primary"
                  : "border-border text-muted-foreground hover:text-foreground",
              )}
            >
              Lorenz
            </button>
            <button
              onClick={() => onTypeChange("rossler")}
              className={cn(
                "flex-1 py-1.5 text-xs rounded border transition-colors",
                attractorType === "rossler"
                  ? "bg-primary text-primary-foreground border-primary"
                  : "border-border text-muted-foreground hover:text-foreground",
              )}
            >
              Rössler
            </button>
          </div>
        </div>

        {attractorType === "lorenz" && (
          <>
            <div>
              <label className="text-xs uppercase tracking-widest text-muted-foreground mb-2 block">
                σ (Sigma) = {lorenzParams.sigma.toFixed(2)}
              </label>
              <Slider
                min={0}
                max={30}
                step={0.5}
                value={[lorenzParams.sigma]}
                onValueChange={([val]) => onLorenzChange("sigma", val)}
              />
            </div>
            <div>
              <label className="text-xs uppercase tracking-widest text-muted-foreground mb-2 block">
                ρ (Rho) = {lorenzParams.rho.toFixed(2)}
              </label>
              <Slider
                min={0}
                max={100}
                step={0.5}
                value={[lorenzParams.rho]}
                onValueChange={([val]) => onLorenzChange("rho", val)}
              />
            </div>
            <div>
              <label className="text-xs uppercase tracking-widest text-muted-foreground mb-2 block">
                β (Beta) = {lorenzParams.beta.toFixed(3)}
              </label>
              <Slider
                min={0}
                max={10}
                step={0.1}
                value={[lorenzParams.beta]}
                onValueChange={([val]) => onLorenzChange("beta", val)}
              />
            </div>
          </>
        )}

        {attractorType === "rossler" && (
          <>
            <div>
              <label className="text-xs uppercase tracking-widest text-muted-foreground mb-2 block">
                a = {rosslerParams.a.toFixed(2)}
              </label>
              <Slider
                min={0}
                max={1}
                step={0.01}
                value={[rosslerParams.a]}
                onValueChange={([val]) => onRosslerChange("a", val)}
              />
            </div>
            <div>
              <label className="text-xs uppercase tracking-widest text-muted-foreground mb-2 block">
                b = {rosslerParams.b.toFixed(2)}
              </label>
              <Slider
                min={0}
                max={1}
                step={0.01}
                value={[rosslerParams.b]}
                onValueChange={([val]) => onRosslerChange("b", val)}
              />
            </div>
            <div>
              <label className="text-xs uppercase tracking-widest text-muted-foreground mb-2 block">
                c = {rosslerParams.c.toFixed(2)}
              </label>
              <Slider
                min={1}
                max={20}
                step={0.1}
                value={[rosslerParams.c]}
                onValueChange={([val]) => onRosslerChange("c", val)}
              />
            </div>
          </>
        )}
      </div>

      <div className="hidden lg:block p-4 border-t border-border">
        <h2 className="text-xs uppercase tracking-widest text-muted-foreground mb-3 text-center">
          Examples
        </h2>
        <div className="grid grid-cols-2 gap-2">
          {ATTRACTOR_EXAMPLES.map((example) => (
            <button
              key={example.name}
              onClick={() => onExampleClick(example)}
              className={cn(
                "px-2 py-1.5 text-xs transition-colors rounded text-center border",
                selectedExample === example.name
                  ? "bg-primary text-primary-foreground border-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted border-border hover:border-foreground/20",
              )}
            >
              {example.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
