"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Voxel } from "@/lib/voxel/Build";
import type { BlockType } from "@/lib/data/blocks";

/**
 * Blocks orbiting a focal point with individual radius, speed and phase.
 * Hovering a block makes it enlarge — a small, legible cursor interaction.
 */
export interface OrbitConfig {
  type: BlockType;
  radius: number;
  height: number;
  speed: number;
  phase: number;
  scale: number;
}

export default function OrbitingBlocks({
  center = [0, 1.4, 0],
  configs,
  tilt = 0.45,
}: {
  center?: [number, number, number];
  configs: OrbitConfig[];
  tilt?: number;
}) {
  const group = useRef<THREE.Group>(null);
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  const hovered = useRef<boolean[]>(configs.map(() => false));
  const scales = useMemo(() => configs.map((c) => c.scale), [configs]);

  useFrame(({ clock }, delta) => {
    if (!group.current) return;
    group.current.rotation.y = clock.elapsedTime * 0.04;
    refs.current.forEach((mesh, i) => {
      if (!mesh) return;
      const c = configs[i];
      const t = clock.elapsedTime * c.speed + c.phase;
      mesh.position.set(
        Math.cos(t) * c.radius,
        Math.sin(t * 1.3) * 0.8 + c.height,
        Math.sin(t) * c.radius * Math.cos(tilt),
      );
      mesh.rotation.x += delta * 0.35;
      mesh.rotation.y += delta * 0.5;
      const target = hovered.current[i] ? scales[i] * 1.45 : scales[i];
      mesh.scale.setScalar(THREE.MathUtils.damp(mesh.scale.x, target, 6, delta));
    });
  });

  return (
    <group ref={group} position={center}>
      {configs.map((c, i) => (
        <Voxel
          key={i}
          type={c.type}
          position={[0, 0, 0]}
          scale={c.scale}
          ref={(el: THREE.Mesh | null) => {
            refs.current[i] = el;
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            hovered.current[i] = true;
          }}
          onPointerOut={() => {
            hovered.current[i] = false;
          }}
        />
      ))}
    </group>
  );
}
