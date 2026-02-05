"use client";

import {
  VisualizationCanvas,
  DraggableSurface,
  MatrixTransform,
  StrangeAttractor,
  TangentPlane,
  StarField,
  type Matrix2D,
  type Matrix3D,
  type AttractorType,
} from "@/components/visualizations";
import { SURFACE_COLORS } from "./constants";
import type { EquationLine, VisualizationMode, LorenzParams, RosslerParams } from "./types";

interface VisualizationAreaProps {
  mode: VisualizationMode;
  validEquations: EquationLine[];
  showTangentPlane: boolean;
  tangentPoint: [number, number];
  matrix: Matrix2D | Matrix3D;
  attractorType: AttractorType;
  attractorKey: number;
  lorenzParams: LorenzParams;
  rosslerParams: RosslerParams;
  isDraggingPoint: boolean;
  onSurfacePositionChange: (id: string, position: [number, number, number]) => void;
  onTangentPointChange: (point: [number, number]) => void;
  onDragStart: () => void;
  onDragEnd: () => void;
}

export function VisualizationArea({
  mode,
  validEquations,
  showTangentPlane,
  tangentPoint,
  matrix,
  attractorType,
  attractorKey,
  lorenzParams,
  rosslerParams,
  isDraggingPoint,
  onSurfacePositionChange,
  onTangentPointChange,
  onDragStart,
  onDragEnd,
}: VisualizationAreaProps) {
  const cameraPosition: [number, number, number] = (() => {
    if (mode === "attractor") {
      return attractorType === "rossler" ? [80, 40, 80] : [120, 80, 120];
    }
    if (mode === "matrix") return [5, 5, 5];
    return [4, 4, 4];
  })();

  return (
    <div className="flex-1 relative min-h-[50vh] lg:min-h-0 order-1 lg:order-2 pt-16">
      <VisualizationCanvas
        className="w-full h-full"
        cameraPosition={cameraPosition}
        showGrid={mode !== "attractor"}
        autoRotate={false}
        enableZoom
        enablePan
        enableRotate={!isDraggingPoint}
      >
        {mode === "surface" &&
          validEquations.map((eq, index) => (
            <DraggableSurface
              key={eq.id}
              equation={eq.value}
              wireframe
              color={SURFACE_COLORS[index % SURFACE_COLORS.length]}
              position={eq.offset}
              onPositionChange={(pos) => onSurfacePositionChange(eq.id, pos)}
              onDragStart={onDragStart}
              onDragEnd={onDragEnd}
            />
          ))}
        {mode === "surface" && showTangentPlane && validEquations[0] && (
          <TangentPlane
            equation={validEquations[0].value}
            point={tangentPoint}
            showSurface={false}
            onPointChange={onTangentPointChange}
            onDragStart={onDragStart}
            onDragEnd={onDragEnd}
          />
        )}
        {mode === "matrix" && (
          <MatrixTransform
            matrix={matrix}
            showOriginal
            showTransformed
            showGrid
            animated
          />
        )}
        {mode === "attractor" && (
          <>
            <StarField count={1500} radius={250} size={0.4} />
            <StrangeAttractor
              key={attractorKey}
              type={attractorType}
              params={attractorType === "lorenz" ? lorenzParams : rosslerParams}
              maxPoints={80000}
              pointSize={1}
              color="#d4ff00"
            />
          </>
        )}
      </VisualizationCanvas>
    </div>
  );
}
