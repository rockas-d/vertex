"use client";

import { useRef, useMemo, useState } from "react";
import { Canvas, useFrame, useThree, ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";

function Torus() {
  const meshRef = useRef<THREE.Mesh>(null);
  const originalPositions = useRef<Float32Array | null>(null);
  const { pointer } = useThree();
  
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const rotationOffset = useRef({ x: 0, y: 0 });
  const timeOffset = useRef({ x: 0, y: 0 });

  const geometry = useMemo(() => {
    const geo = new THREE.TorusGeometry(1.0, 0.4, 32, 100);
    return geo;
  }, []);

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerUp = (e: ThreeEvent<PointerEvent>) => {
    setIsDragging(false);
    (e.target as HTMLElement).releasePointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (!isDragging) return;
    const deltaX = e.clientX - dragStart.x;
    const deltaY = e.clientY - dragStart.y;
    rotationOffset.current.x += deltaY * 0.01;
    rotationOffset.current.y += deltaX * 0.01;
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  useFrame((state) => {
    if (!meshRef.current) return;

    const positions = meshRef.current.geometry.attributes.position;
    
    if (!originalPositions.current) {
      originalPositions.current = new Float32Array(positions.array);
    }

    const time = state.clock.elapsedTime;
    const mouseInfluence = 0.5;
    
    for (let i = 0; i < positions.count; i++) {
      const origX = originalPositions.current[i * 3];
      const origY = originalPositions.current[i * 3 + 1];
      const origZ = originalPositions.current[i * 3 + 2];

      const distX = origX - pointer.x * 3;
      const distY = origY - pointer.y * 3;
      const dist = Math.sqrt(distX * distX + distY * distY);
      const warp = Math.exp(-dist * 0.4) * mouseInfluence;

      positions.array[i * 3] = origX + Math.sin(time + origY * 2) * 0.02 + distX * warp * 0.5;
      positions.array[i * 3 + 1] = origY + Math.cos(time + origX * 2) * 0.02 + distY * warp * 0.5;
      positions.array[i * 3 + 2] = origZ + Math.sin(time * 0.5 + origX + origY) * 0.02 + warp * 0.4;
    }

    positions.needsUpdate = true;
    
    if (isDragging) {
      timeOffset.current.x = time * 0.15;
      timeOffset.current.y = time * 0.1;
    }
    
    meshRef.current.rotation.x = rotationOffset.current.x + (time * 0.15 - timeOffset.current.x);
    meshRef.current.rotation.y = rotationOffset.current.y + (time * 0.1 - timeOffset.current.y);
  });

  return (
    <mesh 
      ref={meshRef} 
      geometry={geometry}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerUp}
    >
      <meshBasicMaterial color="#d4ff00" wireframe transparent opacity={0.8} />
    </mesh>
  );
}

function GridPlane() {
  return (
    <gridHelper
      args={[20, 20, "#222222", "#1a1a1a"]}
      position={[0, -2.5, 0]}
    />
  );
}

function Scene() {
  return (
    <>
      <color attach="background" args={["#111111"]} />
      <fog attach="fog" args={["#111111", 4, 12]} />
      <Torus />
      <GridPlane />
    </>
  );
}

export default function LoginScene() {
  return (
    <div className="absolute inset-0">
      <Canvas camera={{ position: [0, 0, 5], fov: 50 }}>
        <Scene />
      </Canvas>
    </div>
  );
}
