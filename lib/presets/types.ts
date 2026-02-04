export type VisualizationType =
  | "parametric-surface"
  | "matrix-transform"
  | "strange-attractor"
  | "tangent-plane"
  | "gradient-vector"
  | "surface-normal";

export type PresetCategory =
  | "linear-algebra"
  | "calculus"
  | "chaos"
  | "artistic";

export interface PresetParameter {
  name: string;
  value: number;
  min: number;
  max: number;
  step?: number;
}

export interface Preset {
  id: string;
  name: string;
  description: string;
  category: PresetCategory;
  visualizationType: VisualizationType;
  equation?: string;
  matrix?: number[][];
  attractorType?: "lorenz" | "rossler";
  parameters: PresetParameter[];
  cameraPosition?: [number, number, number];
}

export const CATEGORY_COLORS: Record<PresetCategory, string> = {
  "linear-algebra": "#3b82f6",
  calculus: "#22c55e",
  chaos: "#a855f7",
  artistic: "#f97316",
};

export const CATEGORY_LABELS: Record<PresetCategory, string> = {
  "linear-algebra": "Linear Algebra",
  calculus: "Calculus",
  chaos: "Chaos Theory",
  artistic: "Artistic",
};
