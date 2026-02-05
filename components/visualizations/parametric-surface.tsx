"use client";

import { useRef, useMemo, useEffect, useCallback, useState } from "react";
import * as THREE from "three";
import { SecureEquationParser } from "@/lib/math/parser";
import { LIMITS } from "@/lib/constants";

export interface ParametricSurfaceProps {
  equation: string;
  uRange?: [number, number];
  vRange?: [number, number];
  resolution?: number;
  wireframe?: boolean;
  color?: string;
  opacity?: number;
  onError?: (error: Error) => void;
}

interface SurfaceGeometryData {
  positions: Float32Array;
  normals: Float32Array;
  indices: Uint32Array;
}

function clampResolution(resolution: number): number {
  return Math.max(
    LIMITS.GRID_RESOLUTION_MIN,
    Math.min(LIMITS.GRID_RESOLUTION_MAX, Math.floor(resolution))
  );
}

function computeNormal(
  p0: THREE.Vector3,
  p1: THREE.Vector3,
  p2: THREE.Vector3
): THREE.Vector3 {
  const v1 = new THREE.Vector3().subVectors(p1, p0);
  const v2 = new THREE.Vector3().subVectors(p2, p0);
  return new THREE.Vector3().crossVectors(v1, v2).normalize();
}

function generateSurfaceGeometry(
  parser: SecureEquationParser,
  uRange: [number, number],
  vRange: [number, number],
  resolution: number
): SurfaceGeometryData | null {
  const clampedRes = clampResolution(resolution);
  const rows = clampedRes;
  const cols = clampedRes;

  const uMin = uRange[0];
  const uMax = uRange[1];
  const vMin = vRange[0];
  const vMax = vRange[1];

  const uStep = (uMax - uMin) / (cols - 1);
  const vStep = (vMax - vMin) / (rows - 1);

  const vertexCount = rows * cols;
  const positions = new Float32Array(vertexCount * 3);
  const normals = new Float32Array(vertexCount * 3);

  const vertices: THREE.Vector3[] = [];
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      const u = uMin + j * uStep;
      const v = vMin + i * vStep;

      let z = parser.evaluate({ u, v });

      if (!Number.isFinite(z)) {
        z = 0;
      }

      // Map to 3D: x = u, y = z (height), z = v
      const vertex = new THREE.Vector3(u, z, v);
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

      const normal = computeNormal(current, right, up);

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

export function ParametricSurface({
  equation,
  uRange = [-Math.PI, Math.PI],
  vRange = [-Math.PI, Math.PI],
  resolution = LIMITS.GRID_RESOLUTION_DEFAULT,
  wireframe = true,
  color = "#d4ff00",
  opacity = 0.8,
  onError,
}: ParametricSurfaceProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [lastValidGeometry, setLastValidGeometry] = useState<SurfaceGeometryData | null>(null);

  const parser = useMemo(() => {
    return new SecureEquationParser(["u", "v"]);
  }, []);

  const reportError = useCallback(
    (error: Error) => {
      onError?.(error);
    },
    [onError]
  );

  const computedGeometry = useMemo(() => {
    const isValid = parser.setExpression(equation);

    if (!isValid) {
      const errorMessage = parser.getLastError() || "Invalid equation";
      reportError(new Error(errorMessage));
      return null;
    }

    return generateSurfaceGeometry(parser, uRange, vRange, resolution);
  }, [equation, uRange, vRange, resolution, parser, reportError]);

  const geometryData = computedGeometry || lastValidGeometry;
  
  if (computedGeometry && computedGeometry !== lastValidGeometry) {
    setLastValidGeometry(computedGeometry);
  }

  const geometry = useMemo(() => {
    if (!geometryData) {
      return null;
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute(
      "position",
      new THREE.BufferAttribute(geometryData.positions, 3)
    );
    geom.setAttribute(
      "normal",
      new THREE.BufferAttribute(geometryData.normals, 3)
    );
    geom.setIndex(new THREE.BufferAttribute(geometryData.indices, 1));

    return geom;
  }, [geometryData]);

  useEffect(() => {
    const mesh = meshRef.current;
    return () => {
      if (mesh) {
        mesh.geometry?.dispose();
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach((mat) => mat.dispose());
        } else {
          mesh.material?.dispose();
        }
      }
    };
  }, [geometry]);

  if (!geometry) {
    return null;
  }

  const material = wireframe ? (
    <meshBasicMaterial
      color={color}
      wireframe
      transparent={opacity < 1}
      opacity={opacity}
      side={THREE.DoubleSide}
    />
  ) : (
    <meshStandardMaterial
      color={color}
      transparent={opacity < 1}
      opacity={opacity}
      side={THREE.DoubleSide}
    />
  );

  return (
    <mesh ref={meshRef} geometry={geometry}>
      {material}
    </mesh>
  );
}
