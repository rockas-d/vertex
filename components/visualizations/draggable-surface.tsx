"use client";

import { useRef, useState, useCallback } from "react";
import { ThreeEvent, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { ParametricSurface, ParametricSurfaceProps } from "./parametric-surface";

export interface DraggableSurfaceProps extends ParametricSurfaceProps {
  position?: [number, number, number];
  onPositionChange?: (position: [number, number, number]) => void;
  onDragStart?: () => void;
  onDragEnd?: () => void;
}

export function DraggableSurface({
  position = [0, 0, 0],
  onPositionChange,
  onDragStart,
  onDragEnd,
  ...surfaceProps
}: DraggableSurfaceProps) {
  const groupRef = useRef<THREE.Group>(null);
  const [isDragging, setIsDragging] = useState(false);
  const { camera, raycaster, gl } = useThree();
  const dragPlane = useRef(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0));
  const dragOffset = useRef(new THREE.Vector3());
  const intersection = useRef(new THREE.Vector3());

  const handlePointerDown = useCallback((e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setIsDragging(true);
    onDragStart?.();
    
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    
    const currentPos = new THREE.Vector3(position[0], position[1], position[2]);
    dragPlane.current.setFromNormalAndCoplanarPoint(
      new THREE.Vector3(0, 1, 0),
      currentPos
    );
    
    const rect = gl.domElement.getBoundingClientRect();
    const mouse = new THREE.Vector2(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1
    );
    
    raycaster.setFromCamera(mouse, camera);
    if (raycaster.ray.intersectPlane(dragPlane.current, intersection.current)) {
      dragOffset.current.copy(currentPos).sub(intersection.current);
    }
  }, [position, onDragStart, camera, raycaster, gl]);

  const handlePointerUp = useCallback((e: ThreeEvent<PointerEvent>) => {
    if (!isDragging) return;
    setIsDragging(false);
    onDragEnd?.();
    (e.target as HTMLElement).releasePointerCapture?.(e.pointerId);
  }, [isDragging, onDragEnd]);

  const handlePointerMove = useCallback((e: ThreeEvent<PointerEvent>) => {
    if (!isDragging || !onPositionChange) return;
    
    const rect = gl.domElement.getBoundingClientRect();
    const mouse = new THREE.Vector2(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1
    );
    
    raycaster.setFromCamera(mouse, camera);
    if (raycaster.ray.intersectPlane(dragPlane.current, intersection.current)) {
      const newPos = intersection.current.clone().add(dragOffset.current);
      onPositionChange([newPos.x, position[1], newPos.z]);
    }
  }, [isDragging, onPositionChange, position, camera, raycaster, gl]);

  const handlePointerLeave = useCallback(() => {
    if (isDragging) {
      setIsDragging(false);
      onDragEnd?.();
    }
  }, [isDragging, onDragEnd]);

  return (
    <group
      ref={groupRef}
      position={position}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <ParametricSurface {...surfaceProps} />
    </group>
  );
}
