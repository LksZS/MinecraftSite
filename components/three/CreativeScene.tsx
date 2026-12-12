"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { BuildMesh } from "@/lib/voxel/Build";
import { sculptedIsland } from "@/lib/voxel/islands";
import SceneShell from "./SceneShell";
import Particles from "./Particles";

/** Ambient mini-world used inside editorial sections. Slow, quiet, decorative. */
function MiniWorld({ accent = "#7AC943" }: { accent?: string }) {
  const island = useMemo(
    () => sculptedIsland({ radius: 5.2, seed: 9, amplitude: 2.6, depth: 2.2, trees: 3, treeKind: "cherry" }),
    [],
  );
  const camera = useThree((s) => s.camera);
  const group = useRef<THREE.Group>(null);
  useFrame(({ clock }, delta) => {
    if (group.current) group.current.rotation.y = clock.elapsedTime * 0.12;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, 12.4 + Math.sin(clock.elapsedTime * 0.2) * 0.9, 1.4, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, 8.2 + Math.sin(clock.elapsedTime * 0.35) * 0.35, 1.4, delta);
    camera.lookAt(0, -0.4, 0);
  });
  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight position={[5, 8, 4]} intensity={2} castShadow color="#ffe9c4" />
      <pointLight position={[-4, -2, 3]} intensity={12} color={accent} distance={18} />
      <group ref={group}>
        <BuildMesh blocks={island} />
      </group>
      <Particles count={120} area={[14, 8, 14]} origin={[0, 1, 0]} color={accent} drift="up" size={0.05} opacity={0.5} />
    </>
  );
}

export default function CreativeScene({
  accent = "#7AC943",
  className,
}: {
  accent?: string;
  className?: string;
}) {
  return (
    <SceneShell
      className={className ?? "h-full w-full"}
      camera={{ position: [12.4, 8.2, 14.5], fov: 32, near: 0.1, far: 90 }}
      shadows
      fallbackLabel="Mini world requires WebGL"
      dpr={[1, 1.5]}
    >
      <MiniWorld accent={accent} />
    </SceneShell>
  );
}
