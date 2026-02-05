"use client";

import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { ConvexGeometry } from "three/addons/geometries/ConvexGeometry.js";

const PHI = (1 + Math.sqrt(5)) / 2;

function generateRhombicosidodecahedronVertices(): THREE.Vector3[] {
  const vertices: THREE.Vector3[] = [];
  
  const addEvenPermutations = (x: number, y: number, z: number) => {
    const coords: [number, number, number][] = [
      [x, y, z], [z, x, y], [y, z, x]
    ];
    
    for (const [a, b, c] of coords) {
      for (const sx of [1, -1]) {
        for (const sy of [1, -1]) {
          for (const sz of [1, -1]) {
            vertices.push(new THREE.Vector3(a * sx, b * sy, c * sz));
          }
        }
      }
    }
  };

  const addEvenPermutationsWithZero = (x: number, y: number) => {
    const coords: [number, number, number][] = [
      [x, 0, y], [y, x, 0], [0, y, x]
    ];
    
    for (const [a, b, c] of coords) {
      for (const sx of [1, -1]) {
        for (const sz of [1, -1]) {
          if (b === 0) {
            vertices.push(new THREE.Vector3(a * sx, 0, c * sz));
          } else {
            for (const sy of [1, -1]) {
              vertices.push(new THREE.Vector3(a * sx, b * sy, c * sz));
            }
          }
        }
      }
    }
  };

  const phi2 = PHI * PHI;
  const phi3 = PHI * PHI * PHI;
  
  addEvenPermutations(1, 1, phi3);
  addEvenPermutations(phi2, PHI, 2 * PHI);
  addEvenPermutationsWithZero(2 + PHI, phi2);

  const seen = new Set<string>();
  const unique: THREE.Vector3[] = [];
  
  for (const v of vertices) {
    const key = `${v.x.toFixed(6)},${v.y.toFixed(6)},${v.z.toFixed(6)}`;
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(v);
    }
  }

  return unique;
}

function RhombicosidodecahedronShape({ 
  edgeColor = "#d4ff00", 
  vertexColor = "#ffffff",
  scale = 1 
}: { 
  edgeColor?: string; 
  vertexColor?: string;
  scale?: number;
}) {
  const groupRef = useRef<THREE.Group>(null);

  const { pointsGeometry, edgesGeometry } = useMemo(() => {
    const vertices = generateRhombicosidodecahedronVertices();
    const scaleFactor = 0.18;
    
    const scaledVertices = vertices.map(v => 
      new THREE.Vector3(v.x * scaleFactor, v.y * scaleFactor, v.z * scaleFactor)
    );
    
    const pointsGeo = new THREE.BufferGeometry().setFromPoints(scaledVertices);
    
    const convexGeo = new ConvexGeometry(scaledVertices);
    const edgesGeo = new THREE.EdgesGeometry(convexGeo, 1);
    
    return { pointsGeometry: pointsGeo, edgesGeometry: edgesGeo };
  }, []);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.x = state.clock.elapsedTime * 0.3;
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.2;
    }
  });

  return (
    <group ref={groupRef} scale={scale}>
      <lineSegments geometry={edgesGeometry}>
        <lineBasicMaterial color={edgeColor} transparent opacity={0.9} />
      </lineSegments>
      <points geometry={pointsGeometry}>
        <pointsMaterial color={vertexColor} size={0.06} sizeAttenuation />
      </points>
    </group>
  );
}

interface Logo3DProps {
  size?: number;
  edgeColor?: string;
  vertexColor?: string;
  className?: string;
}

export function Logo3D({ 
  size = 40, 
  edgeColor = "#d4ff00",
  vertexColor = "#ffffff",
  className = ""
}: Logo3DProps) {
  return (
    <div className={className} style={{ width: size, height: size }}>
      <Canvas camera={{ position: [0, 0, 2], fov: 50 }}>
        <RhombicosidodecahedronShape edgeColor={edgeColor} vertexColor={vertexColor} />
      </Canvas>
    </div>
  );
}

export default Logo3D;
