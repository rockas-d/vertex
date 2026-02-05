"use client";

import { VisualizationType } from "@/lib/presets/types";
import { Visualization } from "@/lib/supabase/types";
import {
  VisualizationCanvas,
  ParametricSurface,
  MatrixTransform,
  StrangeAttractor,
  TangentPlane,
  GradientVector,
  SurfaceNormal,
  Matrix2D,
  Matrix3D,
} from "@/components/visualizations";

const SURFACE_COLORS = [
  "#d4ff00",
  "#00d4ff",
  "#ff6b6b",
  "#a855f7",
  "#00ff88",
  "#ffa500",
  "#ff00d4",
  "#ffff00",
];

interface VisualizationRendererProps {
  visualization: Visualization;
}

export function VisualizationRenderer({
  visualization,
}: VisualizationRendererProps) {
  const type = visualization.visualization_type as VisualizationType;
  const params = visualization.parameters as Record<string, unknown>;
  const settings = visualization.settings as Record<string, unknown>;

  const cameraPosition = (settings?.cameraPosition as [number, number, number]) || [4, 4, 4];
  const showGrid = (settings?.showGrid as boolean) ?? true;
  const autoRotate = (settings?.autoRotate as boolean) ?? true;

  const renderVisualization = () => {
    switch (type) {
      case "parametric-surface": {
        const { equations, positions } = visualization;
        
        if (equations && equations.length > 0) {
          return (
            <>
              {equations.map((eq, index) => {
                const position = positions?.[index] || [0, 0, 0];
                return (
                  <group key={index} position={position as [number, number, number]}>
                    <ParametricSurface
                      equation={eq}
                      wireframe
                      color={SURFACE_COLORS[index % SURFACE_COLORS.length]}
                    />
                  </group>
                );
              })}
            </>
          );
        }
        return (
          <ParametricSurface
            equation={visualization.equation || "sin(u) * cos(v)"}
            wireframe
            color="#d4ff00"
          />
        );
      }

      case "matrix-transform": {
        const matrixData = params?.matrix as number[][] | undefined;
        const defaultMatrix: Matrix2D = [[1, 0], [0, 1]];
        const matrix: Matrix2D | Matrix3D = matrixData?.length === 3 
          ? matrixData as Matrix3D 
          : (matrixData as Matrix2D) || defaultMatrix;
        return (
          <MatrixTransform
            matrix={matrix}
            showGrid={(params?.showTransformGrid as boolean) ?? true}
            animated={(params?.animated as boolean) ?? true}
          />
        );
      }

      case "strange-attractor":
        return (
          <StrangeAttractor
            type={(params?.attractorType as "lorenz" | "rossler" | "custom") || "lorenz"}
            maxPoints={(params?.maxPoints as number) || 5000}
            color={(params?.color as string) || "#d4ff00"}
          />
        );

      case "tangent-plane": {
        const pointU = (params?.u as number) ?? 0.5;
        const pointV = (params?.v as number) ?? 0.5;
        return (
          <TangentPlane
            equation={visualization.equation || "x*x + y*y"}
            point={[pointU, pointV]}
          />
        );
      }

      case "gradient-vector":
        return (
          <GradientVector
            equation={visualization.equation || "x*x + y*y"}
            gridCount={(params?.gridCount as number) || 5}
          />
        );

      case "surface-normal":
        return (
          <SurfaceNormal
            equation={visualization.equation || "sin(x) * cos(y)"}
            gridCount={(params?.gridCount as number) || 5}
          />
        );

      default:
        return (
          <ParametricSurface
            equation={visualization.equation || "sin(u) * cos(v)"}
            wireframe
            color="#d4ff00"
          />
        );
    }
  };

  return (
    <VisualizationCanvas
      cameraPosition={cameraPosition}
      showGrid={showGrid}
      autoRotate={autoRotate}
    >
      {renderVisualization()}
    </VisualizationCanvas>
  );
}
