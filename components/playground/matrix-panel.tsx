"use client";

import { cn } from "@/lib/utils";
import { MATRIX_EXAMPLES } from "./constants";
import type { Matrix2D, Matrix3D } from "@/components/visualizations";

interface MatrixPanelProps {
  matrix: Matrix2D | Matrix3D;
  matrixDimension: 2 | 3;
  selectedExample: string | null;
  onMatrixChange: (row: number, col: number, value: string) => void;
  onDimensionChange: (dim: 2 | 3) => void;
  onExampleClick: (matrix: Matrix2D, name: string) => void;
}

export function MatrixPanel({
  matrix,
  matrixDimension,
  selectedExample,
  onMatrixChange,
  onDimensionChange,
  onExampleClick,
}: MatrixPanelProps) {
  return (
    <div className="flex-1 min-h-0 flex flex-col">
      <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-4">
        <div>
          <label className="text-[10px] uppercase tracking-widest text-muted-foreground mb-2 block">
            Dimension
          </label>
          <div className="flex gap-2">
            <button
              onClick={() => onDimensionChange(2)}
              className={cn(
                "flex-1 py-1.5 text-xs rounded border transition-colors",
                matrixDimension === 2
                  ? "bg-primary text-primary-foreground border-primary"
                  : "border-border text-muted-foreground hover:text-foreground",
              )}
            >
              2×2
            </button>
            <button
              onClick={() => onDimensionChange(3)}
              className={cn(
                "flex-1 py-1.5 text-xs rounded border transition-colors",
                matrixDimension === 3
                  ? "bg-primary text-primary-foreground border-primary"
                  : "border-border text-muted-foreground hover:text-foreground",
              )}
            >
              3×3
            </button>
          </div>
        </div>

        <div>
          <label className="text-[10px] uppercase tracking-widest text-muted-foreground mb-2 block">
            Matrix
          </label>
          <div
            className="grid gap-2"
            style={{ gridTemplateColumns: `repeat(${matrixDimension}, 1fr)` }}
          >
            {Array.from({ length: matrixDimension }).map((_, row) =>
              Array.from({ length: matrixDimension }).map((_, col) => (
                <input
                  key={`${row}-${col}`}
                  type="number"
                  step="0.1"
                  value={matrix[row]?.[col] ?? 0}
                  onChange={(e) => onMatrixChange(row, col, e.target.value)}
                  className="w-full px-2 py-2 text-center text-sm font-mono bg-muted border border-border rounded focus:outline-none focus:border-primary"
                />
              )),
            )}
          </div>
        </div>
      </div>

      <div className="hidden lg:block p-4 border-t border-border">
        <h2 className="text-xs uppercase tracking-widest text-muted-foreground mb-3 text-center">
          Examples
        </h2>
        <div className="grid grid-cols-2 gap-2">
          {MATRIX_EXAMPLES.map(({ name, matrix: m }) => (
            <button
              key={name}
              onClick={() => onExampleClick(m, name)}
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
