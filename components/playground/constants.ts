import type { Matrix2D } from "@/components/visualizations";
import type { AttractorExample } from "./types";

export const MAX_EQUATIONS = 8;
export const STORAGE_KEY = "vertex-playground-state";

export const SURFACE_COLORS = [
  "#d4ff00",
  "#00d4ff",
  "#ff6b6b",
  "#a855f7",
  "#00ff88",
  "#ffa500",
  "#ff00d4",
  "#ffff00",
];

export const SURFACE_EXAMPLES = [
  { name: "Sine Surface", equation: "f(x, y) = sin(x) * cos(y)" },
  { name: "Hyperbolic Saddle", equation: "f(x, y) = x^2 - y^2" },
  { name: "Elliptic Paraboloid", equation: "f(x, y) = x^2 + y^2" },
  { name: "Circular Ripple", equation: "f(x, y) = sin(sqrt(x^2 + y^2))" },
  { name: "Gaussian Bell", equation: "f(x, y) = exp(-(x^2 + y^2))" },
  { name: "Cross Waves", equation: "f(x, y) = sin(x) + sin(y)" },
];

export const MATRIX_EXAMPLES: Array<{ name: string; matrix: Matrix2D }> = [
  { name: "Identity", matrix: [[1, 0], [0, 1]] },
  { name: "Rotate 45°", matrix: [[0.707, -0.707], [0.707, 0.707]] },
  { name: "Scale 2x", matrix: [[2, 0], [0, 2]] },
  { name: "Shear", matrix: [[1, 0.5], [0, 1]] },
  { name: "Reflect Y", matrix: [[1, 0], [0, -1]] },
  { name: "Squeeze", matrix: [[2, 0], [0, 0.5]] },
];

export const ATTRACTOR_EXAMPLES: AttractorExample[] = [
  { name: "Lorenz Classic", type: "lorenz", sigma: 10, rho: 28, beta: 2.667 },
  { name: "Lorenz Butterfly", type: "lorenz", sigma: 10, rho: 99.96, beta: 2.667 },
  { name: "Rössler Standard", type: "rossler", a: 0.2, b: 0.2, c: 5.7 },
  { name: "Rössler Spiral", type: "rossler", a: 0.1, b: 0.1, c: 14 },
];
