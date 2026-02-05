import type { Matrix2D, Matrix3D, AttractorType } from "@/components/visualizations";

export type VisualizationMode = "surface" | "matrix" | "attractor";

export interface EquationLine {
  id: string;
  value: string;
  error: string | null;
  isValid: boolean;
  offset: [number, number, number];
}

export type AttractorExample =
  | { name: string; type: "lorenz"; sigma: number; rho: number; beta: number }
  | { name: string; type: "rossler"; a: number; b: number; c: number };

export interface LorenzParams {
  sigma: number;
  rho: number;
  beta: number;
}

export interface RosslerParams {
  a: number;
  b: number;
  c: number;
}

export interface PlaygroundState {
  mode: VisualizationMode;
  equations: EquationLine[];
  matrix: Matrix2D | Matrix3D;
  matrixDimension: 2 | 3;
  attractorType: AttractorType;
  lorenzParams: LorenzParams;
  rosslerParams: RosslerParams;
  showTangentPlane: boolean;
  tangentPoint: [number, number];
}
