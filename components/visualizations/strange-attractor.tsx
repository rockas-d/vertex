"use client";

import { useRef, useMemo, useCallback, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { SecureEquationParser } from "@/lib/math/parser";
import {
  rk4Step,
  lorenzDerivatives,
  rosslerDerivatives,
  ATTRACTOR_LIMITS,
  DEFAULT_LORENZ_PARAMS,
  DEFAULT_ROSSLER_PARAMS,
  DEFAULT_INITIAL_POINTS,
  type AttractorType,
  type LorenzParams,
  type RosslerParams,
  type CustomParams,
  type AttractorParams,
  type DerivativeFunction,
} from "@/lib/math/attractors";

export {
  rk4Step,
  lorenzDerivatives,
  rosslerDerivatives,
  ATTRACTOR_LIMITS,
  type AttractorType,
  type LorenzParams,
  type RosslerParams,
  type CustomParams,
  type AttractorParams,
};
const DEFAULT_COLOR = "#d4ff00";
const DEFAULT_POINT_SIZE = 2;
const STEPS_PER_FRAME = 5;

function createCircleTexture(): THREE.Texture {
  const size = 32;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  
  const center = size / 2;
  const radius = size / 2 - 1;
  
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(center, center, radius, 0, Math.PI * 2);
  ctx.fill();
  
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

export interface StrangeAttractorProps {
  type: AttractorType;
  params?: Partial<AttractorParams[AttractorType]>;
  maxPoints?: number;
  dt?: number;
  playing?: boolean;
  color?: string;
  pointSize?: number;
  initialPoint?: [number, number, number];
  onError?: (error: Error) => void;
}

function createCustomDerivatives(
  dxExpr: string,
  dyExpr: string,
  dzExpr: string,
  onError?: (error: Error) => void
): DerivativeFunction | null {
  const parserDx = new SecureEquationParser(["x", "y", "z"]);
  const parserDy = new SecureEquationParser(["x", "y", "z"]);
  const parserDz = new SecureEquationParser(["x", "y", "z"]);

  const validDx = parserDx.setExpression(dxExpr);
  const validDy = parserDy.setExpression(dyExpr);
  const validDz = parserDz.setExpression(dzExpr);

  if (!validDx) {
    onError?.(new Error(`Invalid dx expression: ${parserDx.getLastError()}`));
    return null;
  }
  if (!validDy) {
    onError?.(new Error(`Invalid dy expression: ${parserDy.getLastError()}`));
    return null;
  }
  if (!validDz) {
    onError?.(new Error(`Invalid dz expression: ${parserDz.getLastError()}`));
    return null;
  }

  return (x: number, y: number, z: number): [number, number, number] => {
    const scope = { x, y, z };
    const dx = parserDx.evaluate(scope);
    const dy = parserDy.evaluate(scope);
    const dz = parserDz.evaluate(scope);

    return [
      Number.isFinite(dx) ? dx : 0,
      Number.isFinite(dy) ? dy : 0,
      Number.isFinite(dz) ? dz : 0,
    ];
  };
}

function clampMaxPoints(maxPoints: number): number {
  return Math.max(1, Math.min(ATTRACTOR_LIMITS.MAX_POINTS_LIMIT, Math.floor(maxPoints)));
}

export function StrangeAttractor({
  type,
  params,
  maxPoints = ATTRACTOR_LIMITS.DEFAULT_MAX_POINTS,
  dt = ATTRACTOR_LIMITS.DEFAULT_DT,
  playing = true,
  color = DEFAULT_COLOR,
  pointSize = DEFAULT_POINT_SIZE,
  initialPoint,
  onError,
}: StrangeAttractorProps) {
  const pointsRef = useRef<THREE.Points>(null);
  const clampedMaxPoints = clampMaxPoints(maxPoints);

  const stateRef = useRef<{
    position: [number, number, number];
    trailIndex: number;
    trailLength: number;
  }>({
    position: initialPoint ?? DEFAULT_INITIAL_POINTS[type],
    trailIndex: 0,
    trailLength: 0,
  });

  const derivatives = useMemo((): DerivativeFunction | null => {
    switch (type) {
      case "lorenz": {
        const lorenzParams: LorenzParams = {
          ...DEFAULT_LORENZ_PARAMS,
          ...(params as Partial<LorenzParams>),
        };
        return lorenzDerivatives(lorenzParams);
      }
      case "rossler": {
        const rosslerParams: RosslerParams = {
          ...DEFAULT_ROSSLER_PARAMS,
          ...(params as Partial<RosslerParams>),
        };
        return rosslerDerivatives(rosslerParams);
      }
      case "custom": {
        const customParams = params as Partial<CustomParams>;
        if (!customParams?.dx || !customParams?.dy || !customParams?.dz) {
          onError?.(
            new Error("Custom attractor requires dx, dy, and dz expressions")
          );
          return null;
        }
        return createCustomDerivatives(
          customParams.dx,
          customParams.dy,
          customParams.dz,
          onError
        );
      }
      default:
        return null;
    }
  }, [type, params, onError]);

  useEffect(() => {
    stateRef.current = {
      position: initialPoint ?? DEFAULT_INITIAL_POINTS[type],
      trailIndex: 0,
      trailLength: 0,
    };

    if (pointsRef.current) {
      const positions = pointsRef.current.geometry.getAttribute("position") as THREE.BufferAttribute;
      const colors = pointsRef.current.geometry.getAttribute("color") as THREE.BufferAttribute;
      
      for (let i = 0; i < clampedMaxPoints; i++) {
        positions.setXYZ(i, 0, 0, 0);
        colors.setXYZ(i, 0, 0, 0);
      }
      positions.needsUpdate = true;
      colors.needsUpdate = true;
    }
  }, [type, initialPoint, clampedMaxPoints]);

  const geometry = useMemo(() => {
    const geom = new THREE.BufferGeometry();
    const positions = new Float32Array(clampedMaxPoints * 3);
    const colors = new Float32Array(clampedMaxPoints * 3);

    geom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geom.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    geom.setDrawRange(0, 0);

    return geom;
  }, [clampedMaxPoints]);

  const parsedColor = useMemo(() => new THREE.Color(color), [color]);
  
  const circleTexture = useMemo(() => {
    if (typeof document === "undefined") return null;
    return createCircleTexture();
  }, []);

  const reportError = useCallback(
    (error: Error) => {
      onError?.(error);
    },
    [onError]
  );

  useFrame(() => {
    if (!playing || !derivatives || !pointsRef.current) {
      return;
    }

    const state = stateRef.current;
    const positions = pointsRef.current.geometry.getAttribute("position") as THREE.BufferAttribute;
    const colors = pointsRef.current.geometry.getAttribute("color") as THREE.BufferAttribute;

    for (let step = 0; step < STEPS_PER_FRAME; step++) {
      try {
        const [newX, newY, newZ] = rk4Step(
          state.position[0],
          state.position[1],
          state.position[2],
          dt,
          derivatives
        );

        if (!Number.isFinite(newX) || !Number.isFinite(newY) || !Number.isFinite(newZ)) {
          reportError(new Error("Attractor diverged to infinity"));
          return;
        }

        state.position = [newX, newY, newZ];

        const idx = state.trailIndex;
        positions.setXYZ(idx, newX, newY, newZ);
        colors.setXYZ(idx, parsedColor.r, parsedColor.g, parsedColor.b);

        state.trailIndex = (state.trailIndex + 1) % clampedMaxPoints;
        state.trailLength = Math.min(state.trailLength + 1, clampedMaxPoints);
      } catch (error) {
        reportError(
          error instanceof Error ? error : new Error("Integration error")
        );
        return;
      }
    }

    positions.needsUpdate = true;
    colors.needsUpdate = true;
    pointsRef.current.geometry.setDrawRange(0, state.trailLength);
  });

  useEffect(() => {
    return () => {
      geometry.dispose();
      circleTexture?.dispose();
    };
  }, [geometry, circleTexture]);

  if (!derivatives) {
    return null;
  }

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        size={pointSize}
        vertexColors
        transparent
        opacity={1}
        sizeAttenuation
        depthWrite={false}
        map={circleTexture}
        alphaTest={0.5}
      />
    </points>
  );
}
