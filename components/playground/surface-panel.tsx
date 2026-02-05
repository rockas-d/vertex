"use client";

import { Plus, X } from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { EquationEditor } from "@/components/ui/equation-editor";
import { cn } from "@/lib/utils";
import { MAX_EQUATIONS, SURFACE_COLORS, SURFACE_EXAMPLES } from "./constants";
import type { EquationLine } from "./types";

interface SurfacePanelProps {
  equations: EquationLine[];
  showTangentPlane: boolean;
  tangentPoint: [number, number];
  selectedExample: string | null;
  onEquationChange: (id: string, value: string) => void;
  onAddEquation: () => void;
  onRemoveEquation: (id: string) => void;
  onToggleTangentPlane: () => void;
  onTangentPointChange: (point: [number, number]) => void;
  onExampleClick: (equation: string, name: string) => void;
}

export function SurfacePanel({
  equations,
  showTangentPlane,
  tangentPoint,
  selectedExample,
  onEquationChange,
  onAddEquation,
  onRemoveEquation,
  onToggleTangentPlane,
  onTangentPointChange,
  onExampleClick,
}: SurfacePanelProps) {
  return (
    <div className="flex-1 min-h-0 flex flex-col">
      <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-3">
        {equations.map((eq, index) => (
          <div key={eq.id} className="relative flex gap-2 items-start">
            <div
              className="w-3 h-3 rounded-full mt-3 shrink-0 transition-opacity"
              style={{
                backgroundColor: SURFACE_COLORS[index % SURFACE_COLORS.length],
                opacity: eq.isValid ? 1 : 0.3,
              }}
            />
            <div className="flex-1 relative">
              {equations.length > 1 && (
                <button
                  onClick={() => onRemoveEquation(eq.id)}
                  className="absolute -right-1 -top-1 z-10 p-1 rounded-full bg-muted hover:bg-destructive hover:text-destructive-foreground transition-colors"
                  aria-label="Remove equation"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
              <EquationEditor
                value={eq.value}
                onChange={(value) => onEquationChange(eq.id, value)}
                error={eq.error}
                placeholder={index === 0 ? "f(x, y) = x^2 + y^2" : "..."}
              />
            </div>
          </div>
        ))}

        {equations.length < MAX_EQUATIONS ? (
          <button
            onClick={onAddEquation}
            className="w-full flex items-center justify-center gap-2 py-2 text-sm text-muted-foreground hover:text-foreground border border-dashed border-border hover:border-foreground/20 rounded-md transition-colors"
          >
            <Plus className="h-4 w-4" />
            Add line
          </button>
        ) : (
          <p className="text-xs text-center text-muted-foreground/60 py-2">
            Max {MAX_EQUATIONS} equations
          </p>
        )}
      </div>

      <div
        className={cn(
          "p-4 border-t border-border space-y-3",
          !showTangentPlane && "hidden lg:block",
        )}
      >
        <button
          onClick={onToggleTangentPlane}
          className={cn(
            "hidden lg:flex w-full items-center justify-center gap-2 py-2 text-sm rounded-md transition-colors border",
            showTangentPlane
              ? "bg-primary/10 text-primary border-primary"
              : "text-muted-foreground hover:text-foreground border-border hover:border-foreground/20",
          )}
        >
          {showTangentPlane ? "Hide" : "Show"} Tangent Plane
        </button>

        {showTangentPlane && (
          <div className="p-3 bg-muted/50 rounded-md space-y-4">
            <label className="text-xs uppercase tracking-widest text-muted-foreground block">
              Tangent Point (x₀, y₀)
            </label>
            <div className="space-y-4">
              <div>
                <label className="text-sm text-foreground mb-2 block font-mono">
                  x₀ = {tangentPoint[0].toFixed(2)}
                </label>
                <Slider
                  min={-2}
                  max={2}
                  step={0.1}
                  value={[tangentPoint[0]]}
                  onValueChange={([val]) =>
                    onTangentPointChange([val, tangentPoint[1]])
                  }
                />
              </div>
              <div>
                <label className="text-sm text-foreground mb-2 block font-mono">
                  y₀ = {tangentPoint[1].toFixed(2)}
                </label>
                <Slider
                  min={-2}
                  max={2}
                  step={0.1}
                  value={[tangentPoint[1]]}
                  onValueChange={([val]) =>
                    onTangentPointChange([tangentPoint[0], val])
                  }
                />
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="hidden lg:block p-4 border-t border-border">
        <h2 className="text-xs uppercase tracking-widest text-muted-foreground mb-3 text-center">
          Examples
        </h2>
        <div className="grid grid-cols-2 gap-2">
          {SURFACE_EXAMPLES.map(({ name, equation }) => (
            <button
              key={name}
              onClick={() => onExampleClick(equation, name)}
              className={cn(
                "px-2 py-1.5 text-xs transition-colors rounded text-center border",
                selectedExample === name
                  ? "bg-primary text-primary-foreground border-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted border-border hover:border-foreground/20",
              )}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
