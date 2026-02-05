export {
  BaseVisualization,
  GridFloor,
  AutoRotateController,
  type BaseVisualizationProps,
} from "./base-visualization";
export {
  VisualizationCanvas,
  VisualizationErrorBoundary,
  type VisualizationCanvasProps,
} from "./visualization-canvas";
export { WebGLFallback } from "./webgl-fallback";
export { StarField } from "./star-field";
export {
  ParametricSurface,
  type ParametricSurfaceProps,
} from "./parametric-surface";
export {
  DraggableSurface,
  type DraggableSurfaceProps,
} from "./draggable-surface";
export {
  MatrixTransform,
  isMatrix3D,
  applyMatrix2D,
  applyMatrix3D,
  type MatrixTransformProps,
  type Matrix2D,
  type Matrix3D,
} from "./matrix-transform";
export {
  StrangeAttractor,
  rk4Step,
  lorenzDerivatives,
  rosslerDerivatives,
  ATTRACTOR_LIMITS,
  type StrangeAttractorProps,
  type AttractorType,
  type LorenzParams,
  type RosslerParams,
  type CustomParams,
  type AttractorParams,
} from "./strange-attractor";
export * from "./calculus";
