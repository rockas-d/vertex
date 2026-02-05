"use client";

import { useRef, useMemo, useEffect, useCallback, useState } from "react";
import { ThreeEvent, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { SecureEquationParser } from "@/lib/math/parser";
import { LIMITS } from "@/lib/constants";

export interface TangentPlaneProps {
  equation: string;
  point: [number, number];
  planeSize?: number;
  showSurface?: boolean;
  surfaceResolution?: number;
  surfaceOpacity?: number;
  planeColor?: string;
  surfaceColor?: string;
  onError?: (error: Error) => void;
  onPointChange?: (point: [number, number]) => void;
  onDragStart?: () => void;
  onDragEnd?: () => void;
}

const H = 0.001; // Small h for numerical derivatives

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

interface DraggablePointProps {
  position: THREE.Vector3;
  onDrag?: (x: number, y: number) => void;
  onDragStart?: () => void;
  onDragEnd?: () => void;
}

function DraggablePoint({ position, onDrag, onDragStart, onDragEnd }: DraggablePointProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const { camera, raycaster, gl } = useThree();
  const dragPlane = useRef(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0));
  const intersection = useRef(new THREE.Vector3());

  const handlePointerDown = useCallback((e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setIsDragging(true);
    onDragStart?.();
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    dragPlane.current.setFromNormalAndCoplanarPoint(
      new THREE.Vector3(0, 1, 0),
      position
    );
  }, [position, onDragStart]);

  const handlePointerUp = useCallback((e: ThreeEvent<PointerEvent>) => {
    setIsDragging(false);
    onDragEnd?.();
    (e.target as HTMLElement).releasePointerCapture(e.pointerId);
  }, [onDragEnd]);

  const handlePointerMove = useCallback((e: ThreeEvent<PointerEvent>) => {
    if (!isDragging || !onDrag) return;
    
    const rect = gl.domElement.getBoundingClientRect();
    const mouse = new THREE.Vector2(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1
    );
    
    raycaster.setFromCamera(mouse, camera);
    if (raycaster.ray.intersectPlane(dragPlane.current, intersection.current)) {
      const x = Math.max(-3, Math.min(3, intersection.current.x));
      const y = Math.max(-3, Math.min(3, intersection.current.z));
      onDrag(x, y);
    }
  }, [isDragging, onDrag, camera, raycaster, gl]);

  const handlePointerOut = useCallback(() => {
    setIsHovered(false);
    if (isDragging) {
      setIsDragging(false);
      onDragEnd?.();
    }
  }, [isDragging, onDragEnd]);

  return (
    <mesh
      position={position}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerMove={handlePointerMove}
      onPointerOver={() => setIsHovered(true)}
      onPointerOut={handlePointerOut}
    >
      <sphereGeometry args={[isDragging ? 0.12 : isHovered ? 0.1 : 0.08, 16, 16]} />
      <meshBasicMaterial color={isDragging ? "#00ffff" : isHovered ? "#ffff00" : "#ffffff"} />
    </mesh>
  );
}

export function TangentPlane({
  equation,
  point,
  planeSize = 2,
  showSurface = true,
  surfaceResolution = 32,
  surfaceOpacity = 0.5,
  planeColor = "#00ffff",
  surfaceColor = "#d4ff00",
  onError,
  onPointChange,
  onDragStart,
  onDragEnd,
}: TangentPlaneProps) {
  const surfaceMeshRef = useRef<THREE.Mesh>(null);
  const planeMeshRef = useRef<THREE.Mesh>(null);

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

  const tangentData = useMemo(() => {
    const isValid = parser.setExpression(equation);

    if (!isValid) {
      const errorMessage = parser.getLastError() || "Invalid equation";
      reportError(new Error(errorMessage));
      return null;
    }

    const [x0, y0] = point;
    const z0 = evaluateAt(x0, y0);

    const dfdx = numericalPartialX(evaluateAt, x0, y0);
    const dfdy = numericalPartialY(evaluateAt, x0, y0);

    // Normal vector to tangent plane: N = (-∂f/∂x, 1, -∂f/∂y)
    const normal = new THREE.Vector3(-dfdx, 1, -dfdy).normalize();

    const tangentPoint = new THREE.Vector3(x0, z0, y0);

    return {
      tangentPoint,
      normal,
      dfdx,
      dfdy,
    };
  }, [equation, point, parser, reportError, evaluateAt]);

  const surfaceGeometry = useMemo(() => {
    if (!showSurface || !parser.isReady()) {
      return null;
    }

    const range: [number, number] = [-3, 3];
    const data = generateSurfaceGeometry(parser, range, surfaceResolution);

    if (!data) {
      return null;
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute("position", new THREE.BufferAttribute(data.positions, 3));
    geom.setAttribute("normal", new THREE.BufferAttribute(data.normals, 3));
    geom.setIndex(new THREE.BufferAttribute(data.indices, 1));

    return geom;
  }, [showSurface, parser, surfaceResolution]);

  const planeGeometry = useMemo(() => {
    return new THREE.PlaneGeometry(planeSize, planeSize);
  }, [planeSize]);

  const planeRotation = useMemo(() => {
    if (!tangentData) {
      return new THREE.Euler(0, 0, 0);
    }

    const { normal } = tangentData;
    const quaternion = new THREE.Quaternion();
    
    const defaultNormal = new THREE.Vector3(0, 0, 1);
    quaternion.setFromUnitVectors(defaultNormal, normal);

    const euler = new THREE.Euler().setFromQuaternion(quaternion);
    return euler;
  }, [tangentData]);

  useEffect(() => {
    const surfaceMesh = surfaceMeshRef.current;
    const planeMesh = planeMeshRef.current;
    
    return () => {
      surfaceMesh?.geometry?.dispose();
      planeMesh?.geometry?.dispose();

      const disposeMaterial = (mesh: THREE.Mesh | null) => {
        if (!mesh) return;
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach((mat) => mat.dispose());
        } else {
          mesh.material?.dispose();
        }
      };

      disposeMaterial(surfaceMesh);
      disposeMaterial(planeMesh);
    };
  }, [surfaceGeometry]);

  if (!tangentData) {
    return null;
  }

  return (
    <group>
      {showSurface && surfaceGeometry && (
        <mesh ref={surfaceMeshRef} geometry={surfaceGeometry}>
          <meshBasicMaterial
            color={surfaceColor}
            wireframe
            transparent
            opacity={surfaceOpacity}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      <mesh
        ref={planeMeshRef}
        geometry={planeGeometry}
        position={tangentData.tangentPoint}
        rotation={planeRotation}
      >
        <meshBasicMaterial
          color={planeColor}
          transparent
          opacity={0.6}
          side={THREE.DoubleSide}
        />
      </mesh>

      <DraggablePoint
        position={tangentData.tangentPoint}
        onDrag={onPointChange ? (x, y) => onPointChange([x, y]) : undefined}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
      />
    </group>
  );
}
