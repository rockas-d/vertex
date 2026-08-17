"use client";

import { useMemo } from "react";
import * as THREE from "three";

interface StarFieldProps {
  count?: number;
  radius?: number;
  size?: number;
  color?: string;
  /** Seed for the star placement. Same seed always yields the same field. */
  seed?: number;
}

/** mulberry32: deterministic PRNG, so star placement stays pure and render-safe. */
function createRandom(seed: number) {
  let state = seed >>> 0;

  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function StarField({
  count = 2000,
  radius = 300,
  size = 0.5,
  color = "#ffffff",
  seed = 1337,
}: StarFieldProps) {
  const geometry = useMemo(() => {
    const random = createRandom(seed);
    const positions = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const theta = random() * Math.PI * 2;
      const phi = Math.acos(2 * random() - 1);
      const r = radius * (0.5 + random() * 0.5);

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geom;
  }, [count, radius, seed]);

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
