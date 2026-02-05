"use client";

import { useRef, useMemo, useEffect, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  isMatrix3D,
  applyMatrix2D,
  applyMatrix3D,
  type Matrix2D,
  type Matrix3D,
} from "@/lib/math/matrices";

export {
  isMatrix3D,
  applyMatrix2D,
  applyMatrix3D,
  type Matrix2D,
  type Matrix3D,
};

export interface MatrixTransformProps {
  matrix: Matrix2D | Matrix3D;
  showOriginal?: boolean;
  showTransformed?: boolean;
  showGrid?: boolean;
  gridSize?: number;
  animated?: boolean;
  animationDuration?: number;
  axisColors?: {
    x?: string;
    y?: string;
    z?: string;
  };
}

const DEFAULT_AXIS_COLORS = {
  x: "#ff4444",
  y: "#44ff44",
  z: "#4444ff",
};

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function lerpVector3(
  from: THREE.Vector3,
  to: THREE.Vector3,
  t: number
): THREE.Vector3 {
  return new THREE.Vector3(
    from.x + (to.x - from.x) * t,
    from.y + (to.y - from.y) * t,
    from.z + (to.z - from.z) * t
  );
}

function generateGridPoints(
  gridSize: number,
  is3D: boolean
): Array<[number, number, number]> {
  const points: Array<[number, number, number]> = [];
  const step = 1;
  const halfSize = Math.floor(gridSize / 2);

  for (let i = -halfSize; i <= halfSize; i++) {
    for (let j = -halfSize; j <= halfSize; j++) {
      if (is3D) {
        for (let k = -halfSize; k <= halfSize; k++) {
          points.push([i * step, j * step, k * step]);
        }
      } else {
        points.push([i * step, j * step, 0]);
      }
    }
  }

  return points;
}

function transformPoint(
  matrix: Matrix2D | Matrix3D,
  point: [number, number, number]
): [number, number, number] {
  if (isMatrix3D(matrix)) {
    return applyMatrix3D(matrix, point);
  } else {
    const result2D = applyMatrix2D(matrix, [point[0], point[1]]);
    return [result2D[0], result2D[1], 0];
  }
}

interface BasisArrowProps {
  direction: THREE.Vector3;
  color: string;
  origin?: THREE.Vector3;
}

function BasisArrow({
  direction,
  color,
  origin = new THREE.Vector3(0, 0, 0),
}: BasisArrowProps) {
  const length = direction.length();
  const normalizedDirection = direction.clone().normalize();

  if (length < 0.001) {
    return null;
  }

  return (
    <arrowHelper
      args={[
        normalizedDirection,
        origin,
        length,
        new THREE.Color(color).getHex(),
        length * 0.2,
        length * 0.1,
      ]}
    />
  );
}

interface GridPointProps {
  position: THREE.Vector3;
  color: string;
  size?: number;
}

function GridPoint({ position, color, size = 0.05 }: GridPointProps) {
  return (
    <mesh position={position}>
      <sphereGeometry args={[size, 8, 8]} />
      <meshBasicMaterial color={color} transparent opacity={0.8} />
    </mesh>
  );
}

interface ConnectingLineProps {
  from: THREE.Vector3;
  to: THREE.Vector3;
  color?: string;
  opacity?: number;
}

function ConnectingLine({
  from,
  to,
  color = "#ffffff",
  opacity = 0.2,
}: ConnectingLineProps) {
  const lineRef = useRef<THREE.Line>(null);

  const geometry = useMemo(() => {
    const geom = new THREE.BufferGeometry().setFromPoints([from, to]);
    return geom;
  }, [from, to]);

  const material = useMemo(() => {
    return new THREE.LineBasicMaterial({
      color,
      transparent: true,
      opacity,
    });
  }, [color, opacity]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  return <primitive ref={lineRef} object={new THREE.Line(geometry, material)} />;
}

interface AnimationState {
  progress: number;
  startTime: number | null;
  previousMatrix: Matrix2D | Matrix3D | null;
  currentMatrix: Matrix2D | Matrix3D;
}

export function MatrixTransform({
  matrix,
  showOriginal = true,
  showTransformed = true,
  showGrid = true,
  gridSize = 5,
  animated = true,
  animationDuration = 1000,
  axisColors,
}: MatrixTransformProps) {
  const groupRef = useRef<THREE.Group>(null);

  const colors = useMemo(
    () => ({
      x: axisColors?.x || DEFAULT_AXIS_COLORS.x,
      y: axisColors?.y || DEFAULT_AXIS_COLORS.y,
      z: axisColors?.z || DEFAULT_AXIS_COLORS.z,
    }),
    [axisColors]
  );

  const [prevMatrix, setPrevMatrix] = useState(matrix);
  const [animState, setAnimState] = useState<AnimationState>({
    progress: 1,
    startTime: null,
    previousMatrix: null,
    currentMatrix: matrix,
  });

  const matrixChanged = JSON.stringify(matrix) !== JSON.stringify(prevMatrix);
  if (matrixChanged) {
    setPrevMatrix(matrix);
    if (animated) {
      setAnimState({
        progress: 0,
        startTime: null,
        previousMatrix: prevMatrix,
        currentMatrix: matrix,
      });
    } else {
      setAnimState({
        progress: 1,
        startTime: null,
        previousMatrix: null,
        currentMatrix: matrix,
      });
    }
  }

  useFrame((state) => {
    if (animState.progress < 1 && animated) {
      const startTime = animState.startTime ?? state.clock.elapsedTime * 1000;

      if (animState.startTime === null) {
        setAnimState((prev) => ({ ...prev, startTime }));
      }

      const elapsed = state.clock.elapsedTime * 1000 - startTime;
      const progress = Math.min(elapsed / animationDuration, 1);
      const easedProgress = easeOutCubic(progress);

      setAnimState((prev) => ({
        ...prev,
        progress: easedProgress,
      }));
    }
  });

  const is3D = isMatrix3D(matrix);

  const basisVectors = useMemo(() => {
    const original = {
      x: new THREE.Vector3(1, 0, 0),
      y: new THREE.Vector3(0, 1, 0),
      z: new THREE.Vector3(0, 0, 1),
    };

    const getTransformed = (m: Matrix2D | Matrix3D) => {
      const tx = transformPoint(m, [1, 0, 0]);
      const ty = transformPoint(m, [0, 1, 0]);
      const tz = transformPoint(m, [0, 0, 1]);

      return {
        x: new THREE.Vector3(tx[0], tx[1], tx[2]),
        y: new THREE.Vector3(ty[0], ty[1], ty[2]),
        z: new THREE.Vector3(tz[0], tz[1], tz[2]),
      };
    };

    const currentTransformed = getTransformed(animState.currentMatrix);

    if (animState.progress < 1 && animState.previousMatrix && animated) {
      const prevTransformed = getTransformed(animState.previousMatrix);
      return {
        original,
        transformed: {
          x: lerpVector3(
            prevTransformed.x,
            currentTransformed.x,
            animState.progress
          ),
          y: lerpVector3(
            prevTransformed.y,
            currentTransformed.y,
            animState.progress
          ),
          z: lerpVector3(
            prevTransformed.z,
            currentTransformed.z,
            animState.progress
          ),
        },
      };
    }

    return {
      original,
      transformed: currentTransformed,
    };
  }, [animState, animated]);

  const gridPoints = useMemo(() => {
    if (!showGrid) return [];
    return generateGridPoints(gridSize, is3D);
  }, [showGrid, gridSize, is3D]);

  const transformedGridPoints = useMemo(() => {
    if (!showGrid) return [];

    const getTransformedPoints = (m: Matrix2D | Matrix3D) =>
      gridPoints.map((p) => {
        const t = transformPoint(m, p);
        return new THREE.Vector3(t[0], t[1], t[2]);
      });

    const currentPoints = getTransformedPoints(animState.currentMatrix);

    if (animState.progress < 1 && animState.previousMatrix && animated) {
      const prevPoints = getTransformedPoints(animState.previousMatrix);
      return currentPoints.map((current, i) =>
        lerpVector3(prevPoints[i], current, animState.progress)
      );
    }

    return currentPoints;
  }, [gridPoints, animState, showGrid, animated]);

  useEffect(() => {
    const group = groupRef.current;
    return () => {
      if (group) {
        group.traverse((object) => {
          if (object instanceof THREE.Mesh) {
            object.geometry?.dispose();
            if (Array.isArray(object.material)) {
              object.material.forEach((mat) => mat.dispose());
            } else {
              object.material?.dispose();
            }
          }
        });
      }
    };
  }, []);

  return (
    <group ref={groupRef}>
      {showOriginal && (
        <group>
          <BasisArrow direction={basisVectors.original.x} color={colors.x} />
          <BasisArrow direction={basisVectors.original.y} color={colors.y} />
          {is3D && (
            <BasisArrow direction={basisVectors.original.z} color={colors.z} />
          )}
        </group>
      )}

      {showTransformed && (
        <group>
          <BasisArrow direction={basisVectors.transformed.x} color={colors.x} />
          <BasisArrow direction={basisVectors.transformed.y} color={colors.y} />
          {is3D && (
            <BasisArrow
              direction={basisVectors.transformed.z}
              color={colors.z}
            />
          )}
        </group>
      )}

      {showGrid && (
        <group>
          {showOriginal &&
            gridPoints.map((point, i) => (
              <GridPoint
                key={`orig-${i}`}
                position={new THREE.Vector3(point[0], point[1], point[2])}
                color="#888888"
                size={0.03}
              />
            ))}

          {showTransformed &&
            transformedGridPoints.map((point, i) => (
              <GridPoint
                key={`trans-${i}`}
                position={point}
                color="#d4ff00"
                size={0.05}
              />
            ))}

          {showOriginal &&
            showTransformed &&
            gridPoints.map((origPoint, i) => (
              <ConnectingLine
                key={`line-${i}`}
                from={
                  new THREE.Vector3(origPoint[0], origPoint[1], origPoint[2])
                }
                to={transformedGridPoints[i]}
                color="#ffffff"
                opacity={0.1}
              />
            ))}
        </group>
      )}
    </group>
  );
}
