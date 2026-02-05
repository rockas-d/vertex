"use client";

import { useRef, useMemo } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { scrollState } from "@/lib/providers/smooth-scroll";

const CROSSFADE = 0.15;
const CROSSFADE_FAST = 0.08;
const FOOTER_SCROLL_START = 0.92;
const FOOTER_SCROLL_SPEED = 3;
const FOOTER_SCROLL_SPEED_MOBILE = 10;

interface ShapeConfig {
  id: string;
  position: [number, number, number];
  mobilePosition: [number, number, number];
  weight?: number;
}

const SHAPES: ShapeConfig[] = [
  {
    id: "torusKnot",
    position: [0, 0, 0],
    mobilePosition: [0, 0, 0],
    weight: 0.6,
  },
  {
    id: "icosahedron",
    position: [0, 0, 0],
    mobilePosition: [0, 0, 0],
    weight: 1.0333,
  },
  {
    id: "parametric",
    position: [1.8, 0.6, 0],
    mobilePosition: [0, -0.8, 0],
    weight: 1.0333,
  },
  {
    id: "matrix",
    position: [-1.5, -0.5, 0],
    mobilePosition: [0, -0.8, 0],
    weight: 1.0333,
  },
  {
    id: "attractor",
    position: [-1, 0, 0],
    mobilePosition: [0, -0.8, 0],
    weight: 1.0333,
  },
  {
    id: "tangent",
    position: [1.5, 0, 0],
    mobilePosition: [0, -0.8, 0],
    weight: 1.0333,
  },
  {
    id: "mobius",
    position: [1.2, -0.3, 0],
    mobilePosition: [0, -0.8, 0],
    weight: 1.5,
  },
  {
    id: "octahedron",
    position: [0, 0, 0],
    mobilePosition: [0, 0, 0],
    weight: 0.9555,
  },
  {
    id: "attractorAlt",
    position: [-1.5, -0.8, 0],
    mobilePosition: [0, -0.8, 0],
    weight: 1.4559,
  },
  {
    id: "mobiusAlt",
    position: [1.5, 0, 0],
    mobilePosition: [0, -0.8, 0],
    weight: 0.9555,
  },
  {
    id: "saddle",
    position: [-1.8, 0.6, 0],
    mobilePosition: [0, -0.8, 0],
    weight: 0.9555,
  },
  {
    id: "matrixAlt",
    position: [0.8, -0.6, 0],
    mobilePosition: [0, -0.8, 0],
    weight: 0.9555,
  },
  {
    id: "therefore",
    position: [-0.5, 0, 0],
    mobilePosition: [0, -0.8, 0],
    weight: 0.9554,
  },
];

const SHAPE_WEIGHTS = SHAPES.map((s) => s.weight ?? 1);
const TOTAL_WEIGHT = SHAPE_WEIGHTS.reduce((a, b) => a + b, 0);
const CUMULATIVE_WEIGHTS: number[] = [];
let cumulative = 0;
for (const w of SHAPE_WEIGHTS) {
  CUMULATIVE_WEIGHTS.push(cumulative);
  cumulative += w;
}

function progressToWeightedIndex(progress: number): {
  index: number;
  localProgress: number;
} {
  const scaledProgress = progress * TOTAL_WEIGHT;
  let index = 0;
  for (let i = 0; i < SHAPES.length; i++) {
    if (scaledProgress < CUMULATIVE_WEIGHTS[i] + SHAPE_WEIGHTS[i]) {
      index = i;
      break;
    }
    index = i;
  }
  const localProgress =
    (scaledProgress - CUMULATIVE_WEIGHTS[index]) / SHAPE_WEIGHTS[index];
  return {
    index: Math.min(index, SHAPES.length - 1),
    localProgress: Math.min(localProgress, 1),
  };
}

function getShapePosition(
  shape: ShapeConfig,
  isMobile: boolean,
): [number, number, number] {
  return isMobile ? shape.mobilePosition : shape.position;
}

function smoothstep(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return clamped * clamped * (3 - 2 * clamped);
}

function getShapeVisibilities(progress: number): number[] {
  const visibilities = new Array(SHAPES.length).fill(0);
  const { index: currentIndex, localProgress } =
    progressToWeightedIndex(progress);
  const crossfade = currentIndex === 1 ? CROSSFADE_FAST : CROSSFADE;

  if (currentIndex === 0) {
    visibilities[0] = 1;
  } else if (localProgress < crossfade) {
    visibilities[currentIndex] = smoothstep(localProgress / crossfade);
    visibilities[currentIndex - 1] = 1 - smoothstep(localProgress / crossfade);
  } else {
    visibilities[currentIndex] = 1;
  }

  return visibilities;
}

function getInterpolatedPosition(
  progress: number,
  isMobile: boolean,
): [number, number, number] {
  const { index: currentIndex, localProgress } =
    progressToWeightedIndex(progress);
  const currentShape = SHAPES[currentIndex];
  const currentPos = getShapePosition(currentShape, isMobile);
  const crossfade = currentIndex === 1 ? CROSSFADE_FAST : CROSSFADE;

  if (currentIndex > 0 && localProgress < crossfade) {
    const prevShape = SHAPES[currentIndex - 1];
    const prevPos = getShapePosition(prevShape, isMobile);
    const t = smoothstep(localProgress / crossfade);
    return [
      prevPos[0] + (currentPos[0] - prevPos[0]) * t,
      prevPos[1] + (currentPos[1] - prevPos[1]) * t,
      prevPos[2] + (currentPos[2] - prevPos[2]) * t,
    ];
  }

  return currentPos;
}

function createInitialVisibilities(): number[] {
  const arr = new Array(SHAPES.length).fill(0);
  arr[0] = 1;
  return arr;
}

function MorphingVisualization() {
  const groupRef = useRef<THREE.Group>(null);
  const currentProgress = useRef(0);
  const currentPosition = useRef(new THREE.Vector3(0, 0, 0));
  const visibilitiesRef = useRef<number[]>(createInitialVisibilities());
  const footerOffset = useRef(0);

  const { viewport } = useThree();
  const isMobile = viewport.width < 6;

  useFrame((_, delta) => {
    if (!groupRef.current) return;

    const targetProgress = scrollState.progress;
    const lerpFactor = 1 - Math.exp(-8 * delta);
    currentProgress.current +=
      (targetProgress - currentProgress.current) * lerpFactor;

    const newVisibilities = getShapeVisibilities(currentProgress.current);
    for (let i = 0; i < 13; i++) {
      visibilitiesRef.current[i] +=
        (newVisibilities[i] - visibilitiesRef.current[i]) * lerpFactor;
    }

    const targetPos = getInterpolatedPosition(
      currentProgress.current,
      isMobile,
    );

    const footerSpeed = isMobile
      ? FOOTER_SCROLL_SPEED_MOBILE
      : FOOTER_SCROLL_SPEED;
    const targetFooterOffset =
      targetProgress > FOOTER_SCROLL_START
        ? (targetProgress - FOOTER_SCROLL_START) * footerSpeed
        : 0;
    footerOffset.current +=
      (targetFooterOffset - footerOffset.current) * lerpFactor;

    const targetVec = new THREE.Vector3(
      targetPos[0],
      targetPos[1] + footerOffset.current,
      targetPos[2],
    );
    currentPosition.current.lerp(targetVec, lerpFactor);
    groupRef.current.position.copy(currentPosition.current);
  });

  return (
    <group ref={groupRef}>
      <ShapeWrapper
        index={0}
        visibilitiesRef={visibilitiesRef}
        isMobile={isMobile}
      >
        {(opacity, scale) => <TorusKnotShape opacity={opacity} scale={scale} />}
      </ShapeWrapper>
      <ShapeWrapper
        index={1}
        visibilitiesRef={visibilitiesRef}
        isMobile={isMobile}
      >
        {(opacity, scale) => (
          <IcosahedronShape opacity={opacity} scale={scale} />
        )}
      </ShapeWrapper>
      <ShapeWrapper
        index={2}
        visibilitiesRef={visibilitiesRef}
        isMobile={isMobile}
      >
        {(opacity, scale) => <ParametricWave opacity={opacity} scale={scale} />}
      </ShapeWrapper>
      <ShapeWrapper
        index={3}
        visibilitiesRef={visibilitiesRef}
        isMobile={isMobile}
      >
        {(opacity, scale) => <MatrixCube opacity={opacity} scale={scale} />}
      </ShapeWrapper>
      <ShapeWrapper
        index={4}
        visibilitiesRef={visibilitiesRef}
        isMobile={isMobile}
      >
        {(opacity, scale) => (
          <AttractorShape opacity={opacity} scale={scale} color="#ff00d4" />
        )}
      </ShapeWrapper>
      <ShapeWrapper
        index={5}
        visibilitiesRef={visibilitiesRef}
        isMobile={isMobile}
      >
        {(opacity, scale) => <TangentPlane opacity={opacity} scale={scale} />}
      </ShapeWrapper>
      <ShapeWrapper
        index={6}
        visibilitiesRef={visibilitiesRef}
        isMobile={isMobile}
      >
        {(opacity, scale) => (
          <MobiusShape opacity={opacity} scale={scale} color="#ffa500" />
        )}
      </ShapeWrapper>
      <ShapeWrapper
        index={7}
        visibilitiesRef={visibilitiesRef}
        isMobile={isMobile}
      >
        {(opacity, scale) => (
          <OctahedronShape opacity={opacity} scale={scale} />
        )}
      </ShapeWrapper>
      <ShapeWrapper
        index={8}
        visibilitiesRef={visibilitiesRef}
        isMobile={isMobile}
      >
        {(opacity, scale) => (
          <AttractorShape opacity={opacity} scale={scale} color="#ff6b6b" />
        )}
      </ShapeWrapper>
      <ShapeWrapper
        index={9}
        visibilitiesRef={visibilitiesRef}
        isMobile={isMobile}
      >
        {(opacity, scale) => (
          <MobiusShape opacity={opacity} scale={scale} color="#00d4ff" />
        )}
      </ShapeWrapper>
      <ShapeWrapper
        index={10}
        visibilitiesRef={visibilitiesRef}
        isMobile={isMobile}
      >
        {(opacity, scale) => <SaddleSurface opacity={opacity} scale={scale} />}
      </ShapeWrapper>
      <ShapeWrapper
        index={11}
        visibilitiesRef={visibilitiesRef}
        isMobile={isMobile}
      >
        {(opacity, scale) => <MatrixRotation opacity={opacity} scale={scale} />}
      </ShapeWrapper>
      <ShapeWrapper
        index={12}
        visibilitiesRef={visibilitiesRef}
        isMobile={isMobile}
      >
        {(opacity, scale) => <ThereforeShape opacity={opacity} scale={scale} />}
      </ShapeWrapper>
    </group>
  );
}

interface ShapeWrapperProps {
  index: number;
  visibilitiesRef: React.RefObject<number[]>;
  isMobile: boolean;
  children: (opacity: number, scale: number) => React.ReactNode;
}

function ShapeWrapper({
  index,
  visibilitiesRef,
  isMobile,
  children,
}: ShapeWrapperProps) {
  const groupRef = useRef<THREE.Group>(null);
  const mobileScale = isMobile ? 0.7 : 1;

  useFrame((state) => {
    if (!groupRef.current) return;

    const visibility = visibilitiesRef.current[index];
    const isVisible = visibility > 0.01;

    groupRef.current.visible = isVisible;

    if (isVisible) {
      const scaleValue = visibility * mobileScale;
      groupRef.current.scale.setScalar(scaleValue);
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.08;
    }
  });

  return (
    <group ref={groupRef}>
      {children(0.9, 1)}
      <mesh>
        <sphereGeometry args={[0.05, 16, 16]} />
        <meshBasicMaterial color="#000000" />
      </mesh>
    </group>
  );
}

interface ShapeProps {
  opacity: number;
  scale: number;
  color?: string;
}

function TorusKnotShape({ opacity, scale }: ShapeProps) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.z = state.clock.elapsedTime * 0.05;
      meshRef.current.rotation.x =
        Math.sin(state.clock.elapsedTime * 0.1) * 0.1;
    }
  });

  return (
    <mesh ref={meshRef} scale={scale}>
      <torusKnotGeometry args={[1, 0.35, 200, 32, 2, 3]} />
      <meshBasicMaterial
        color="#d4ff00"
        wireframe
        transparent
        opacity={opacity}
      />
    </mesh>
  );
}

function IcosahedronShape({ opacity, scale }: ShapeProps) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = state.clock.elapsedTime * 0.15;
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.1;
    }
  });

  return (
    <mesh ref={meshRef} scale={scale * 1.5}>
      <icosahedronGeometry args={[1, 1]} />
      <meshBasicMaterial
        color="#a855f7"
        wireframe
        transparent
        opacity={opacity}
      />
    </mesh>
  );
}

function OctahedronShape({ opacity, scale }: ShapeProps) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = state.clock.elapsedTime * 0.12;
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.08;
    }
  });

  return (
    <mesh ref={meshRef} scale={scale * 1.8}>
      <octahedronGeometry args={[1, 0]} />
      <meshBasicMaterial
        color="#ff00d4"
        wireframe
        transparent
        opacity={opacity}
      />
    </mesh>
  );
}

function ParametricWave({ opacity, scale }: ShapeProps) {
  const meshRef = useRef<THREE.Mesh>(null);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const size = 40;
    const vertices: number[] = [];
    const indices: number[] = [];

    for (let i = 0; i <= size; i++) {
      for (let j = 0; j <= size; j++) {
        const u = (i / size - 0.5) * 4;
        const v = (j / size - 0.5) * 4;
        const z = Math.sin(u * 1.5) * Math.cos(v * 1.5) * 0.5;
        vertices.push(u * 0.5, z, v * 0.5);
      }
    }

    for (let i = 0; i < size; i++) {
      for (let j = 0; j < size; j++) {
        const a = i * (size + 1) + j;
        const b = a + 1;
        const c = a + (size + 1);
        const d = c + 1;
        indices.push(a, b, c, b, d, c);
      }
    }

    geo.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }, []);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = -0.5;
      meshRef.current.rotation.z = state.clock.elapsedTime * 0.1;
    }
  });

  return (
    <mesh ref={meshRef} geometry={geometry} scale={scale}>
      <meshBasicMaterial
        color="#00d4ff"
        wireframe
        transparent
        opacity={opacity}
      />
    </mesh>
  );
}

function MatrixCube({ opacity, scale }: ShapeProps) {
  const groupRef = useRef<THREE.Group>(null);
  const innerRef = useRef<THREE.Mesh>(null);
  const axesRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (innerRef.current) {
      const pulseScale = 1 + Math.sin(state.clock.elapsedTime * 1.5) * 0.2;
      innerRef.current.scale.setScalar(pulseScale);

      const t = state.clock.elapsedTime * 0.3;
      innerRef.current.rotation.x = Math.sin(t) * 0.3;
      innerRef.current.rotation.z = Math.cos(t * 0.7) * 0.2;
    }

    // Counter-rotate to cancel parent's rotation from ShapeWrapper
    if (axesRef.current) {
      axesRef.current.rotation.y = -state.clock.elapsedTime * 0.08;
    }
  });

  return (
    <group ref={groupRef} scale={scale}>
      <mesh ref={innerRef}>
        <boxGeometry args={[1.4, 1.4, 1.4, 3, 3, 3]} />
        <meshBasicMaterial
          color="#ff6b6b"
          wireframe
          transparent
          opacity={opacity}
        />
      </mesh>
      <group ref={axesRef}>
        <arrowHelper
          args={[
            new THREE.Vector3(1, 0, 0),
            new THREE.Vector3(0, 0, 0),
            1.1,
            0xff4444,
          ]}
        />
        <arrowHelper
          args={[
            new THREE.Vector3(0, 1, 0),
            new THREE.Vector3(0, 0, 0),
            1.1,
            0x44ff44,
          ]}
        />
        <arrowHelper
          args={[
            new THREE.Vector3(0, 0, 1),
            new THREE.Vector3(0, 0, 0),
            1.1,
            0x4488ff,
          ]}
        />
      </group>
    </group>
  );
}

function MatrixRotation({ opacity, scale }: ShapeProps) {
  const innerRef = useRef<THREE.Mesh>(null);
  const axesRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (innerRef.current) {
      const t = state.clock.elapsedTime * 0.5;
      innerRef.current.rotation.x = t * 0.4;
      innerRef.current.rotation.y = t * 0.3;
    }

    // Counter-rotate to cancel parent's rotation from ShapeWrapper
    if (axesRef.current) {
      axesRef.current.rotation.y = -state.clock.elapsedTime * 0.08;
    }
  });

  return (
    <group scale={scale}>
      <mesh ref={innerRef}>
        <boxGeometry args={[1.4, 1.4, 1.4, 3, 3, 3]} />
        <meshBasicMaterial
          color="#ff6b6b"
          wireframe
          transparent
          opacity={opacity}
        />
      </mesh>
      <group ref={axesRef}>
        <arrowHelper
          args={[
            new THREE.Vector3(1, 0, 0),
            new THREE.Vector3(0, 0, 0),
            1.1,
            0xff4444,
          ]}
        />
        <arrowHelper
          args={[
            new THREE.Vector3(0, 1, 0),
            new THREE.Vector3(0, 0, 0),
            1.1,
            0x44ff44,
          ]}
        />
        <arrowHelper
          args={[
            new THREE.Vector3(0, 0, 1),
            new THREE.Vector3(0, 0, 0),
            1.1,
            0x4488ff,
          ]}
        />
      </group>
    </group>
  );
}

function AttractorShape({ opacity, scale, color = "#ff00d4" }: ShapeProps) {
  const pointsRef = useRef<THREE.Points>(null);

  const geometry = useMemo(() => {
    const points: number[] = [];
    let x = 0.1,
      y = 0,
      z = 0;
    const sigma = 10,
      rho = 28,
      beta = 8 / 3;
    const dt = 0.005;

    for (let i = 0; i < 6000; i++) {
      const dx = sigma * (y - x);
      const dy = x * (rho - z) - y;
      const dz = x * y - beta * z;
      x += dx * dt;
      y += dy * dt;
      z += dz * dt;
      points.push(x * 0.04, (z - 25) * 0.04, y * 0.04);
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
    return geo;
  }, []);

  useFrame((state) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y = state.clock.elapsedTime * 0.1;
      pointsRef.current.rotation.x =
        Math.sin(state.clock.elapsedTime * 0.05) * 0.2;
    }
  });

  return (
    <points ref={pointsRef} geometry={geometry} scale={scale}>
      <pointsMaterial
        color={color}
        size={0.018}
        transparent
        opacity={opacity}
      />
    </points>
  );
}

function TangentPlane({ opacity, scale }: ShapeProps) {
  const groupRef = useRef<THREE.Group>(null);

  const surfaceGeometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const size = 30;
    const vertices: number[] = [];
    const indices: number[] = [];

    for (let i = 0; i <= size; i++) {
      for (let j = 0; j <= size; j++) {
        const x = (i / size - 0.5) * 3;
        const y = (j / size - 0.5) * 3;
        const z = Math.sin(x) * Math.cos(y) * 0.5;
        vertices.push(x * 0.6, z, y * 0.6);
      }
    }

    for (let i = 0; i < size; i++) {
      for (let j = 0; j < size; j++) {
        const a = i * (size + 1) + j;
        const b = a + 1;
        const c = a + (size + 1);
        const d = c + 1;
        indices.push(a, b, c, b, d, c);
      }
    }

    geo.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }, []);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.12;
    }
  });

  return (
    <group ref={groupRef} scale={scale}>
      <mesh geometry={surfaceGeometry}>
        <meshBasicMaterial
          color="#00ff88"
          wireframe
          transparent
          opacity={opacity * 0.7}
        />
      </mesh>
      <mesh position={[0.3, 0.35, 0.3]} rotation={[0.3, 0.2, 0.1]}>
        <planeGeometry args={[0.7, 0.7]} />
        <meshBasicMaterial
          color="#ffa500"
          transparent
          opacity={opacity * 0.4}
          side={THREE.DoubleSide}
        />
      </mesh>
      <arrowHelper
        args={[
          new THREE.Vector3(0.3, 1, 0.2).normalize(),
          new THREE.Vector3(0.3, 0.35, 0.3),
          0.5,
          0xffa500,
        ]}
      />
    </group>
  );
}

function MobiusShape({ opacity, scale, color = "#ffa500" }: ShapeProps) {
  const meshRef = useRef<THREE.Mesh>(null);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const vertices: number[] = [];
    const indices: number[] = [];
    const uSegments = 80;
    const vSegments = 20;

    for (let i = 0; i <= uSegments; i++) {
      const u = (i / uSegments) * Math.PI * 2;
      for (let j = 0; j <= vSegments; j++) {
        const v = (j / vSegments - 0.5) * 1.5;
        const x = (1 + (v / 2) * Math.cos(u / 2)) * Math.cos(u);
        const y = (1 + (v / 2) * Math.cos(u / 2)) * Math.sin(u);
        const z = (v / 2) * Math.sin(u / 2);
        vertices.push(x, z, y);
      }
    }

    for (let i = 0; i < uSegments; i++) {
      for (let j = 0; j < vSegments; j++) {
        const a = i * (vSegments + 1) + j;
        const b = a + 1;
        const c = a + (vSegments + 1);
        const d = c + 1;
        indices.push(a, b, c, b, d, c);
      }
    }

    geo.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }, []);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = state.clock.elapsedTime * 0.1;
      meshRef.current.rotation.z = Math.PI * 0.1;
    }
  });

  return (
    <mesh ref={meshRef} geometry={geometry} scale={scale * 1.2}>
      <meshBasicMaterial
        color={color}
        wireframe
        transparent
        opacity={opacity}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

function SaddleSurface({ opacity, scale }: ShapeProps) {
  const meshRef = useRef<THREE.Mesh>(null);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const size = 35;
    const vertices: number[] = [];
    const indices: number[] = [];

    for (let i = 0; i <= size; i++) {
      for (let j = 0; j <= size; j++) {
        const x = (i / size - 0.5) * 2.5;
        const y = (j / size - 0.5) * 2.5;
        const z = (x * x - y * y) * 0.4;
        vertices.push(x * 0.6, z, y * 0.6);
      }
    }

    for (let i = 0; i < size; i++) {
      for (let j = 0; j < size; j++) {
        const a = i * (size + 1) + j;
        const b = a + 1;
        const c = a + (size + 1);
        const d = c + 1;
        indices.push(a, b, c, b, d, c);
      }
    }

    geo.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }, []);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.1;
      meshRef.current.rotation.x = -0.3;
    }
  });

  return (
    <mesh ref={meshRef} geometry={geometry} scale={scale}>
      <meshBasicMaterial
        color="#ffcc00"
        wireframe
        transparent
        opacity={opacity}
      />
    </mesh>
  );
}

function ThereforeShape({ opacity, scale }: ShapeProps) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.z =
        Math.sin(state.clock.elapsedTime * 0.3) * 0.1;
    }
  });

  const sphereRadius = 0.25;
  const spacing = 0.7;

  return (
    <group ref={groupRef} scale={scale}>
      <mesh position={[0, spacing * 0.5, 0]}>
        <sphereGeometry args={[sphereRadius, 32, 32]} />
        <meshBasicMaterial
          color="#6366f1"
          wireframe
          transparent
          opacity={opacity}
        />
      </mesh>
      <mesh position={[-spacing * 0.5, -spacing * 0.4, 0]}>
        <sphereGeometry args={[sphereRadius, 32, 32]} />
        <meshBasicMaterial
          color="#6366f1"
          wireframe
          transparent
          opacity={opacity}
        />
      </mesh>
      <mesh position={[spacing * 0.5, -spacing * 0.4, 0]}>
        <sphereGeometry args={[sphereRadius, 32, 32]} />
        <meshBasicMaterial
          color="#6366f1"
          wireframe
          transparent
          opacity={opacity}
        />
      </mesh>
    </group>
  );
}

function GridBackground() {
  const groupRef = useRef<THREE.Group>(null);
  const { camera } = useThree();

  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.quaternion.copy(camera.quaternion);
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, -4]}>
      <gridHelper
        args={[20, 40, "#333333", "#1a1a1a"]}
        rotation={[Math.PI / 2, 0, 0]}
      />
    </group>
  );
}

function CameraController() {
  const { camera } = useThree();

  useFrame((state) => {
    /* eslint-disable react-hooks/immutability -- R3F pattern: camera mutation in useFrame is standard */
    camera.position.x = Math.sin(state.clock.elapsedTime * 0.02) * 0.4;
    camera.position.y = Math.cos(state.clock.elapsedTime * 0.015) * 0.25;
    camera.lookAt(0, 0, 0);
    /* eslint-enable react-hooks/immutability */
  });

  return null;
}

function Scene() {
  return (
    <>
      <color attach="background" args={["#0a0a0a"]} />
      <fog attach="fog" args={["#0a0a0a", 4, 12]} />
      <ambientLight intensity={0.3} />
      <pointLight position={[10, 10, 10]} intensity={0.5} />
      <pointLight position={[-10, -10, -10]} intensity={0.3} color="#d4ff00" />
      <MorphingVisualization />
      <GridBackground />
      <CameraController />
    </>
  );
}

export default function LandingScene() {
  return (
    <div className="fixed inset-0 z-0">
      <Canvas camera={{ position: [0, 0, 4.5], fov: 50 }}>
        <Scene />
      </Canvas>
    </div>
  );
}
