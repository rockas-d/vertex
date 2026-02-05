"use client";

import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { ConvexGeometry } from "three/addons/geometries/ConvexGeometry.js";
import { scrollState } from "@/lib/providers/smooth-scroll";

const PHI = (1 + Math.sqrt(5)) / 2;

const SHAPE_COLORS = [
  "#d4ff00",
  "#a855f7",
  "#00d4ff",
  "#ff6b6b",
  "#ff00d4",
  "#00ff88",
  "#ffa500",
  "#ff00d4",
  "#ff6b6b",
  "#00d4ff",
  "#ffcc00",
  "#ff6b6b",
  "#6366f1",
];

const SHAPE_WEIGHTS = [0.6, 1.0333, 1.0333, 1.0333, 1.0333, 1.0333, 1.5, 0.9555, 1.4559, 0.9555, 0.9555, 0.9555, 0.9554];
const TOTAL_WEIGHT = SHAPE_WEIGHTS.reduce((a, b) => a + b, 0);
const CUMULATIVE_WEIGHTS: number[] = [];
let cumulative = 0;
for (const w of SHAPE_WEIGHTS) {
  CUMULATIVE_WEIGHTS.push(cumulative);
  cumulative += w;
}

function progressToColorIndex(progress: number): number {
  const scaledProgress = progress * TOTAL_WEIGHT;
  let index = 0;
  for (let i = 0; i < SHAPE_WEIGHTS.length; i++) {
    if (scaledProgress < CUMULATIVE_WEIGHTS[i] + SHAPE_WEIGHTS[i]) {
      index = i;
      break;
    }
    index = i;
  }
  return Math.min(index, SHAPE_COLORS.length - 1);
}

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
  scale = 1,
  syncWithScroll = false,
  overrideColor
}: { 
  edgeColor?: string; 
  vertexColor?: string;
  scale?: number;
  syncWithScroll?: boolean;
  overrideColor?: string | null;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const edgeMaterialRef = useRef<THREE.LineBasicMaterial>(null);
  const currentColor = useRef(new THREE.Color(edgeColor));
  const targetColor = useRef(new THREE.Color(edgeColor));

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

  useFrame((state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.x = state.clock.elapsedTime * 0.3;
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.2;
    }

    if (edgeMaterialRef.current) {
      if (overrideColor) {
        targetColor.current.set(overrideColor);
      } else if (syncWithScroll) {
        const colorIndex = progressToColorIndex(scrollState.progress);
        targetColor.current.set(SHAPE_COLORS[colorIndex]);
      } else {
        targetColor.current.set(edgeColor);
      }
      currentColor.current.lerp(targetColor.current, 1 - Math.exp(-8 * delta));
      edgeMaterialRef.current.color.copy(currentColor.current);
    }
  });

  return (
    <group ref={groupRef} scale={scale}>
      <lineSegments geometry={edgesGeometry}>
        <lineBasicMaterial ref={edgeMaterialRef} color={edgeColor} transparent opacity={0.9} />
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
  syncWithScroll?: boolean;
  overrideColor?: string | null;
}

export function Logo3D({ 
  size = 40, 
  edgeColor = "#d4ff00",
  vertexColor = "#ffffff",
  className = "",
  syncWithScroll = false,
  overrideColor
}: Logo3DProps) {
  return (
    <div className={className} style={{ width: size, height: size }}>
      <Canvas camera={{ position: [0, 0, 2], fov: 50 }}>
        <RhombicosidodecahedronShape 
          edgeColor={edgeColor} 
          vertexColor={vertexColor} 
          syncWithScroll={syncWithScroll}
          overrideColor={overrideColor}
        />
      </Canvas>
    </div>
  );
}

export default Logo3D;
