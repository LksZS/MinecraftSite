"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { BuildMesh } from "@/lib/voxel/Build";
import { voxelCloud } from "@/lib/voxel/terrain";

export default function Clouds({
  count = 7,
  radius = 26,
  height = 8,
  speed = 0.35,
  opacity = 0.9,
}: {
  count?: number;
  radius?: number;
  height?: number;
  speed?: number;
  opacity?: number;
}) {
  const group = useRef<THREE.Group>(null);
  const clouds = useMemo(
    () =>
      Array.from({ length: count }).map((_, i) => {
        const angle = (i / count) * Math.PI * 2 + i * 0.7;
        return {
          blocks: voxelCloud(i + 1, 0.7 + (i % 3) * 0.3),
          x: Math.cos(angle) * radius,
          z: Math.sin(angle) * radius,
          y: height + (i % 3) * 2.2,
          scale: 0.85 + (i % 4) * 0.22,
        };
      }),
    [count, radius, height],
  );

  useFrame((state, delta) => {
    if (!group.current) return;
    group.current.rotation.y += delta * speed * 0.04;
    group.current.children.forEach((child, i) => {
      child.position.y += Math.sin(state.clock.elapsedTime * 0.5 + i) * 0.0015;
    });
  });

  return (
    <group ref={group}>
      {clouds.map((c, i) => (
        <group key={i} position={[c.x, c.y, c.z]} scale={c.scale}>
          <BuildMesh blocks={c.blocks} castShadow={false} vertexColors={false} opacity={opacity} />
        </group>
      ))}
    </group>
  );
}
