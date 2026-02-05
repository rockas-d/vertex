"use client";

import { useMemo } from "react";
import * as THREE from "three";

interface StarFieldProps {
  count?: number;
  radius?: number;
  size?: number;
  color?: string;
}

export function StarField({
  count = 2000,
  radius = 300,
  size = 0.5,
  color = "#ffffff",
}: StarFieldProps) {
  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3);
    
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = radius * (0.5 + Math.random() * 0.5);
      
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);
    }
    
    const geom = new THREE.BufferGeometry();
    geom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geom;
  }, [count, radius]);

  return (
    <points geometry={geometry}>
      <pointsMaterial
        size={size}
        color={color}
        transparent
        opacity={0.6}
        sizeAttenuation={false}
      />
    </points>
  );
}
