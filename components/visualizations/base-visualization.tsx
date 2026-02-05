"use client";

import { useRef, useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";

export interface BaseVisualizationProps {
  children: React.ReactNode;
  showGrid?: boolean;
  showAxes?: boolean;
  autoRotate?: boolean;
  autoRotateSpeed?: number;
  enableZoom?: boolean;
  enablePan?: boolean;
  enableRotate?: boolean;
}

function GridFloor() {
  return (
    <gridHelper
      args={[60, 60, "#333333", "#1a1a1a"]}
      position={[0, -2, 0]}
      rotation={[0, 0, 0]}
    />
  );
}

function CleanupHandler() {
  const { gl, scene } = useThree();

  useEffect(() => {
    return () => {
      // Three.js requires explicit disposal to prevent memory leaks
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry?.dispose();
          if (Array.isArray(object.material)) {
            object.material.forEach((mat) => mat.dispose());
          } else {
            object.material?.dispose();
          }
        }
      });
      gl.dispose();
    };
  }, [gl, scene]);

  return null;
}

export function AutoRotateController({
  target,
  speed = 0.5,
}: {
  target: React.RefObject<THREE.Group | null>;
  speed?: number;
}) {
  useFrame((state) => {
    if (target.current) {
      /* eslint-disable-next-line react-hooks/immutability -- R3F pattern: ref mutation in useFrame */
      target.current.rotation.y = state.clock.elapsedTime * speed;
    }
  });

  return null;
}

export function BaseVisualization({
  children,
  showGrid = true,
  showAxes = false,
  autoRotate = false,
  autoRotateSpeed = 0.5,
  enableZoom = true,
  enablePan = true,
  enableRotate = true,
}: BaseVisualizationProps) {
  const groupRef = useRef<THREE.Group>(null);

  return (
    <>
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} intensity={1} />
      {showGrid && <GridFloor />}
      {showAxes && <axesHelper args={[5]} />}
      <group ref={groupRef}>{children}</group>
      <OrbitControls
        enableZoom={enableZoom}
        enablePan={enablePan}
        enableRotate={enableRotate}
        autoRotate={autoRotate}
        autoRotateSpeed={autoRotateSpeed}
      />
      <CleanupHandler />
    </>
  );
}

export { GridFloor };
