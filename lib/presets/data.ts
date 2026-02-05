import { Preset } from "./types";

const cos45 = Math.cos(Math.PI / 4);
const sin45 = Math.sin(Math.PI / 4);

export const PRESETS: Preset[] = [
  {
    id: "identity-matrix",
    name: "Identity Matrix",
    description: "The identity transformation - vectors remain unchanged",
    category: "linear-algebra",
    visualizationType: "matrix-transform",
    matrix: [
      [1, 0],
      [0, 1],
    ],
    parameters: [],
  },
  {
    id: "rotation-45",
    name: "Rotation 45°",
    description: "Rotate vectors by 45 degrees counter-clockwise",
    category: "linear-algebra",
    visualizationType: "matrix-transform",
    matrix: [
      [cos45, -sin45],
      [sin45, cos45],
    ],
    parameters: [
      { name: "angle", value: 45, min: 0, max: 360, step: 15 },
    ],
  },
  {
    id: "shear-transform",
    name: "Shear Transform",
    description: "Shear transformation that skews space horizontally",
    category: "linear-algebra",
    visualizationType: "matrix-transform",
    matrix: [
      [1, 0.5],
      [0, 1],
    ],
    parameters: [
      { name: "shear", value: 0.5, min: -2, max: 2, step: 0.1 },
    ],
  },
  {
    id: "scale-transform",
    name: "Scale Transform",
    description: "Non-uniform scaling - stretch and compress",
    category: "linear-algebra",
    visualizationType: "matrix-transform",
    matrix: [
      [2, 0],
      [0, 0.5],
    ],
    parameters: [
      { name: "scaleX", value: 2, min: 0.1, max: 3, step: 0.1 },
      { name: "scaleY", value: 0.5, min: 0.1, max: 3, step: 0.1 },
    ],
  },
  {
    id: "reflection",
    name: "Reflection",
    description: "Reflect across the x-axis",
    category: "linear-algebra",
    visualizationType: "matrix-transform",
    matrix: [
      [1, 0],
      [0, -1],
    ],
    parameters: [],
  },
  {
    id: "saddle-surface",
    name: "Saddle Surface",
    description: "A hyperbolic paraboloid - curves up in one direction, down in another",
    category: "calculus",
    visualizationType: "parametric-surface",
    equation: "f(x, y) = x^2 - y^2",
    parameters: [
      { name: "scale", value: 1, min: 0.1, max: 3, step: 0.1 },
    ],
    cameraPosition: [4, 4, 4],
  },
  {
    id: "paraboloid",
    name: "Paraboloid",
    description: "A parabolic bowl shape - z = x² + y²",
    category: "calculus",
    visualizationType: "parametric-surface",
    equation: "f(x, y) = x^2 + y^2",
    parameters: [
      { name: "scale", value: 1, min: 0.1, max: 3, step: 0.1 },
    ],
    cameraPosition: [4, 4, 4],
  },
  {
    id: "wave-surface",
    name: "Wave Surface",
    description: "Sinusoidal waves in two dimensions",
    category: "calculus",
    visualizationType: "parametric-surface",
    equation: "f(x, y) = sin(x) * cos(y)",
    parameters: [
      { name: "frequency", value: 1, min: 0.5, max: 4, step: 0.1 },
    ],
    cameraPosition: [5, 5, 5],
  },
  {
    id: "ripple",
    name: "Ripple",
    description: "Circular ripples emanating from the origin",
    category: "calculus",
    visualizationType: "parametric-surface",
    equation: "f(x, y) = sin(sqrt(x^2 + y^2) * 3) / (sqrt(x^2 + y^2) + 0.1)",
    parameters: [
      { name: "frequency", value: 3, min: 1, max: 10, step: 0.5 },
    ],
    cameraPosition: [5, 5, 5],
  },
  {
    id: "gaussian",
    name: "Gaussian",
    description: "A 3D Gaussian bell curve",
    category: "calculus",
    visualizationType: "parametric-surface",
    equation: "f(x, y) = exp(-(x^2 + y^2))",
    parameters: [
      { name: "sigma", value: 1, min: 0.1, max: 3, step: 0.1 },
    ],
    cameraPosition: [4, 4, 4],
  },
  {
    id: "lorenz-attractor",
    name: "Lorenz Attractor",
    description: "The famous butterfly-shaped strange attractor",
    category: "chaos",
    visualizationType: "strange-attractor",
    attractorType: "lorenz",
    parameters: [
      { name: "sigma", value: 10, min: 0, max: 30, step: 0.5 },
      { name: "rho", value: 28, min: 0, max: 50, step: 0.5 },
      { name: "beta", value: 2.667, min: 0, max: 10, step: 0.1 },
    ],
    cameraPosition: [0, 0, 80],
  },
  {
    id: "rossler-attractor",
    name: "Rössler Attractor",
    description: "A simpler chaotic attractor with a single spiral",
    category: "chaos",
    visualizationType: "strange-attractor",
    attractorType: "rossler",
    parameters: [
      { name: "a", value: 0.2, min: 0, max: 1, step: 0.01 },
      { name: "b", value: 0.2, min: 0, max: 1, step: 0.01 },
      { name: "c", value: 5.7, min: 0, max: 20, step: 0.1 },
    ],
    cameraPosition: [0, 0, 50],
  },
  {
    id: "lorenz-variant",
    name: "Lorenz Variant",
    description: "Modified Lorenz parameters for different chaotic behavior",
    category: "chaos",
    visualizationType: "strange-attractor",
    attractorType: "lorenz",
    parameters: [
      { name: "sigma", value: 14, min: 0, max: 30, step: 0.5 },
      { name: "rho", value: 35, min: 0, max: 50, step: 0.5 },
      { name: "beta", value: 3, min: 0, max: 10, step: 0.1 },
    ],
    cameraPosition: [0, 0, 80],
  },
  {
    id: "torus",
    name: "Torus",
    description: "A donut-shaped surface",
    category: "artistic",
    visualizationType: "parametric-surface",
    equation: "f(x, y) = (2 + cos(y)) * cos(x)",
    parameters: [
      { name: "majorRadius", value: 2, min: 1, max: 4, step: 0.1 },
      { name: "minorRadius", value: 1, min: 0.1, max: 2, step: 0.1 },
    ],
    cameraPosition: [6, 6, 6],
  },
  {
    id: "mobius-strip",
    name: "Möbius Strip",
    description: "A surface with only one side and one edge",
    category: "artistic",
    visualizationType: "parametric-surface",
    equation: "f(x, y) = (1 + y/4 * cos(x/2)) * cos(x)",
    parameters: [
      { name: "width", value: 1, min: 0.1, max: 2, step: 0.1 },
    ],
    cameraPosition: [4, 4, 4],
  },
];

export function getPresetById(id: string): Preset | undefined {
  return PRESETS.find((p) => p.id === id);
}

export function getPresetsByCategory(category: string): Preset[] {
  return PRESETS.filter((p) => p.category === category);
}
