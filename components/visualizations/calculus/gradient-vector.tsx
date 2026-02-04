"use client";

import { useRef, useMemo, useEffect, useCallback } from "react";
import * as THREE from "three";
import { SecureEquationParser } from "@/lib/math/parser";
import { LIMITS } from "@/lib/constants";

export interface GradientVectorProps {
  equation: string;
  gridRange?: [number, number];
  gridCount?: number;
  vectorScale?: number;
  color?: string;
  showSurface?: boolean;
  surfaceOpacity?: number;
  onError?: (error: Error) => void;
}

// h for central difference approximation of partial derivatives
const H = 0.001;

function numericalPartialX(
  evaluate: (x: number, y: number) => number,
  x: number,
  y: number
): number {
  return (evaluate(x + H, y) - evaluate(x - H, y)) / (2 * H);
}

function numericalPartialY(
  evaluate: (x: number, y: number) => number,
  x: number,
  y: number
): number {
  return (evaluate(x, y + H) - evaluate(x, y - H)) / (2 * H);
}

function clampResolution(resolution: number): number {
  return Math.max(
    LIMITS.GRID_RESOLUTION_MIN,
    Math.min(LIMITS.GRID_RESOLUTION_MAX, Math.floor(resolution))
  );
}

interface SurfaceGeometryData {
  positions: Float32Array;
  normals: Float32Array;
  indices: Uint32Array;
}

function generateSurfaceGeometry(
  parser: SecureEquationParser,
  range: [number, number],
  resolution: number
): SurfaceGeometryData | null {
  const clampedRes = clampResolution(resolution);
  const rows = clampedRes;
  const cols = clampedRes;

  const min = range[0];
  const max = range[1];
  const step = (max - min) / (cols - 1);

  const vertexCount = rows * cols;
  const positions = new Float32Array(vertexCount * 3);
  const normals = new Float32Array(vertexCount * 3);

  const vertices: THREE.Vector3[] = [];
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      const x = min + j * step;
      const y = min + i * step;

      let z = parser.evaluate({ x, y });
      if (!Number.isFinite(z)) {
        z = 0;
      }

      const vertex = new THREE.Vector3(x, z, y);
      vertices.push(vertex);

      const idx = (i * cols + j) * 3;
      positions[idx] = vertex.x;
      positions[idx + 1] = vertex.y;
      positions[idx + 2] = vertex.z;
    }
  }

  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      const idx = i * cols + j;
      const current = vertices[idx];

      const right = j < cols - 1 ? vertices[idx + 1] : vertices[idx];
      const up = i < rows - 1 ? vertices[idx + cols] : vertices[idx];

      const v1 = new THREE.Vector3().subVectors(right, current);
      const v2 = new THREE.Vector3().subVectors(up, current);
      const normal = new THREE.Vector3().crossVectors(v1, v2).normalize();

      if (normal.y < 0) {
        normal.negate();
      }

      const nIdx = idx * 3;
      normals[nIdx] = normal.x;
      normals[nIdx + 1] = normal.y;
      normals[nIdx + 2] = normal.z;
    }
  }

  const triangleCount = (rows - 1) * (cols - 1) * 2;
  const indices = new Uint32Array(triangleCount * 3);

  let indexOffset = 0;
  for (let i = 0; i < rows - 1; i++) {
    for (let j = 0; j < cols - 1; j++) {
      const topLeft = i * cols + j;
      const topRight = topLeft + 1;
      const bottomLeft = (i + 1) * cols + j;
      const bottomRight = bottomLeft + 1;

      indices[indexOffset++] = topLeft;
      indices[indexOffset++] = bottomLeft;
      indices[indexOffset++] = topRight;

      indices[indexOffset++] = topRight;
      indices[indexOffset++] = bottomLeft;
      indices[indexOffset++] = bottomRight;
    }
  }

  return { positions, normals, indices };
}

interface GradientArrowData {
  position: THREE.Vector3;
  direction: THREE.Vector3;
  length: number;
}

export function GradientVector({
  equation,
  gridRange = [-2, 2],
  gridCount = 5,
  vectorScale = 1,
  color = "#ff4444",
  showSurface = true,
  surfaceOpacity = 0.3,
  onError,
}: GradientVectorProps) {
  const groupRef = useRef<THREE.Group>(null);
  const surfaceMeshRef = useRef<THREE.Mesh>(null);

  const parser = useMemo(() => {
    return new SecureEquationParser(["x", "y"]);
  }, []);

  const reportError = useCallback(
    (error: Error) => {
      onError?.(error);
    },
    [onError]
  );

  const evaluateAt = useCallback(
    (x: number, y: number): number => {
      const result = parser.evaluate({ x, y });
      return Number.isFinite(result) ? result : 0;
    },
    [parser]
  );

  const gradientData = useMemo(() => {
    const isValid = parser.setExpression(equation);

    if (!isValid) {
      const errorMessage = parser.getLastError() || "Invalid equation";
      reportError(new Error(errorMessage));
      return null;
    }

    const arrows: GradientArrowData[] = [];
    const [min, max] = gridRange;
    const step = (max - min) / (gridCount - 1);

    for (let i = 0; i < gridCount; i++) {
      for (let j = 0; j < gridCount; j++) {
        const x = min + j * step;
        const y = min + i * step;
        const z = evaluateAt(x, y);

        const dfdx = numericalPartialX(evaluateAt, x, y);
        const dfdy = numericalPartialY(evaluateAt, x, y);

        // Gradient ∇f = (∂f/∂x, ∂f/∂y) points in direction of steepest ascent
        const gradMagnitude = Math.sqrt(dfdx * dfdx + dfdy * dfdy);

        if (gradMagnitude > 0.001) {
          const direction = new THREE.Vector3(dfdx, 0, dfdy).normalize();
          const position = new THREE.Vector3(x, z, y);

          arrows.push({
            position,
            direction,
            length: gradMagnitude * vectorScale,
          });
        }
      }
    }

    return arrows;
  }, [equation, gridRange, gridCount, vectorScale, parser, reportError, evaluateAt]);

  const surfaceGeometry = useMemo(() => {
    if (!showSurface || !parser.isReady()) {
      return null;
    }

    const data = generateSurfaceGeometry(parser, gridRange, 32);
    if (!data) {
      return null;
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute("position", new THREE.BufferAttribute(data.positions, 3));
    geom.setAttribute("normal", new THREE.BufferAttribute(data.normals, 3));
    geom.setIndex(new THREE.BufferAttribute(data.indices, 1));

    return geom;
  }, [showSurface, parser, gridRange, equation]);

  useEffect(() => {
    return () => {
      surfaceMeshRef.current?.geometry?.dispose();
      if (surfaceMeshRef.current) {
        if (Array.isArray(surfaceMeshRef.current.material)) {
          surfaceMeshRef.current.material.forEach((mat) => mat.dispose());
        } else {
          surfaceMeshRef.current.material?.dispose();
        }
      }
    };
  }, [surfaceGeometry]);

  if (!gradientData) {
    return null;
  }

  return (
    <group ref={groupRef}>
      {showSurface && surfaceGeometry && (
        <mesh ref={surfaceMeshRef} geometry={surfaceGeometry}>
          <meshBasicMaterial
            color="#d4ff00"
            wireframe
            transparent
            opacity={surfaceOpacity}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {gradientData.map((arrow, index) => (
        <GradientArrow
          key={index}
          position={arrow.position}
          direction={arrow.direction}
          length={arrow.length}
          color={color}
        />
      ))}
    </group>
  );
}

interface GradientArrowProps {
  position: THREE.Vector3;
  direction: THREE.Vector3;
  length: number;
  color: string;
}

function GradientArrow({ position, direction, length, color }: GradientArrowProps) {
  const clampedLength = Math.min(length, 1.5);
  const shaftLength = clampedLength * 0.75;
  const headLength = clampedLength * 0.25;
  const shaftRadius = 0.02;
  const headRadius = 0.05;

  const quaternion = useMemo(() => {
    const q = new THREE.Quaternion();
    const up = new THREE.Vector3(0, 1, 0);
    q.setFromUnitVectors(up, direction);
    return q;
  }, [direction]);

  const shaftPosition = useMemo(() => {
    return position.clone().add(direction.clone().multiplyScalar(shaftLength / 2));
  }, [position, direction, shaftLength]);

  const headPosition = useMemo(() => {
    return position.clone().add(direction.clone().multiplyScalar(shaftLength + headLength / 2));
  }, [position, direction, shaftLength, headLength]);

  return (
    <group>
      <mesh position={shaftPosition} quaternion={quaternion}>
        <cylinderGeometry args={[shaftRadius, shaftRadius, shaftLength, 8]} />
        <meshBasicMaterial color={color} />
      </mesh>

      <mesh position={headPosition} quaternion={quaternion}>
        <coneGeometry args={[headRadius, headLength, 8]} />
        <meshBasicMaterial color={color} />
      </mesh>
    </group>
  );
}
