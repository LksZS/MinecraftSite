"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/** Gently rotates children around a pivot to simulate foliage in wind. */
export default function Sway({
  children,
  amplitude = 0.03,
  speed = 0.8,
  phase = 0,
  position,
  scale,
}: {
  children: React.ReactNode;
  amplitude?: number;
  speed?: number;
  phase?: number;
  position?: [number, number, number];
  scale?: number;
}) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.elapsedTime * speed + phase;
    ref.current.rotation.z = Math.sin(t) * amplitude;
    ref.current.rotation.x = Math.cos(t * 0.7) * amplitude * 0.6;
  });
  return (
    <group ref={ref} position={position} scale={scale}>
      {children}
    </group>
  );
}
