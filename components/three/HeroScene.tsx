"use client";

import { useMemo, useRef, useState, useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { BuildMesh } from "@/lib/voxel/Build";
import { miniTree } from "@/lib/voxel/terrain";
import { sculptedIsland } from "@/lib/voxel/islands";
import Water from "./Water";
import Waterfall from "./Waterfall";
import Clouds from "./Clouds";
import Particles from "./Particles";
import OrbitingBlocks from "./OrbitingBlocks";
import Sway from "./Sway";
import SceneShell from "./SceneShell";

/**
 * HERO — "Enter the world".
 * An asymmetric composition: the floating island sits right of centre, the
 * typographic lockup occupies the left. The camera dollies with the pointer
 * and dives into the island when `entering` becomes true.
 */

const ISLAND: [number, number, number] = [8.4, 0.6, -8];

function HeroWorld({ entering }: { entering: boolean }) {
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const portrait = size.height > size.width * 1.05;
  const pointer = useRef({ x: 0, y: 0 });
  const smooth = useRef({ x: 0, y: 0 });
  const dive = useRef(0);
  const island = useMemo(
    () => sculptedIsland({ radius: 5.2, seed: 5, amplitude: 2.8, depth: 2.2, trees: 4, waterfallAt: [3, 3] }),
    [],
  );
  const trees = useMemo(
    () => [
      { x: -3, y: 2, z: 1.6, kind: "oak" as const, phase: 0 },
      { x: 2.4, y: 1, z: -1.6, kind: "oak" as const, phase: 1.4 },
    ],
    [],
  );
  const pines = useMemo(() => miniTree(4, 1, 3, "oak"), []);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame((_, delta) => {
    const t = performance.now() / 1000;
    smooth.current.x = THREE.MathUtils.damp(smooth.current.x, pointer.current.x, 2.2, delta);
    smooth.current.y = THREE.MathUtils.damp(smooth.current.y, pointer.current.y, 2.2, delta);
    dive.current = THREE.MathUtils.damp(dive.current, entering ? 1 : 0, 1.35, delta);

    const d = dive.current;
    // portrait screens need a wider shot; the island otherwise swallows the type
    const widen = portrait ? 15 : 0;
    const targetX = -3.4 + smooth.current.x * 2.6 + d * 9.4 + (portrait ? 2.4 : 0);
    const targetY = 9.8 + widen * 0.2 - smooth.current.y * 1.2 + Math.sin(t * 0.35) * 0.16 - d * 4.4;
    const targetZ = 37.0 + widen - d * 22.5;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, targetX, 2.5, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, targetY, 2.5, delta);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, targetZ, 2.0, delta);
    camera.lookAt(4.2 + d * 6.0, 3.2 + d * 1.2 + (portrait ? 1.4 : 0), -7);
    camera.rotation.z = THREE.MathUtils.damp(camera.rotation.z, -smooth.current.x * 0.018 - d * 0.06, 2, delta);
  });

  return (
    <>
      <color attach="background" args={["#0b1410"]} />
      <fog attach="fog" args={["#0b1410", 30, 74]} />
      <hemisphereLight args={["#dff0ff", "#6b7d4a", 2.6]} />
      <directionalLight
        position={[14, 18, 10]}
        intensity={2.6}
        color="#ffeed2"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={18}
        shadow-camera-bottom={-18}
        shadow-bias={-0.0006}
      />
      {/* fill from camera side so the island's underside never crushes to black */}
      <directionalLight position={[-6, -4, 16]} intensity={1.15} color="#9fd8ff" />
      <pointLight position={[2, -2, 12]} intensity={26} color="#43D9D0" distance={40} />
      <pointLight position={[12, 4, 11]} intensity={14} color="#8fe05a" distance={30} />

      <group position={ISLAND}>
        <BuildMesh blocks={island} />
        {trees.map((tr, i) => (
          <Sway key={i} amplitude={0.02} speed={0.9} phase={tr.phase} position={[tr.x, tr.y, tr.z]}>
            <BuildMesh blocks={miniTree(0, 0, 0, tr.kind)} />
          </Sway>
        ))}
        <BuildMesh blocks={pines} />
        <Waterfall position={[ISLAND[0] - 2.2, -5.6, ISLAND[2] + 4.2]} width={1.4} height={12} rotation={Math.PI / 4} />
      </group>

      <Satellite position={[15.5, 7.6, -26]} scale={0.42} seed={21} />
      <Satellite position={[19.5, 2.2, -16]} scale={0.38} seed={33} />
      <Satellite position={[-18.5, -6.2, -11]} scale={0.3} seed={44} />

      <OrbitingBlocks
        center={[ISLAND[0] - 0.8, ISLAND[1] + 4.6, ISLAND[2] + 1.0]}
        tilt={0.5}
        configs={[
          { type: "diamond", radius: 3.2, height: 0.6, speed: 0.32, phase: 0, scale: 0.38 },
          { type: "grass", radius: 4.4, height: 2.1, speed: -0.22, phase: 2.1, scale: 0.3 },
          { type: "obsidian", radius: 5.6, height: -1.1, speed: 0.17, phase: 4.2, scale: 0.26 },
          { type: "sand", radius: 3.9, height: 3.4, speed: 0.26, phase: 1.1, scale: 0.22 },
          { type: "cherry", radius: 6.4, height: 1.0, speed: -0.14, phase: 5.3, scale: 0.19 },
        ]}
      />

      <Clouds count={7} radius={44} height={16} speed={0.5} opacity={0.5} />
      <Particles count={240} area={[36, 18, 36]} origin={[2, 4, 0]} drift="up" size={0.05} color="#c9ffb0" opacity={0.45} />
      <Particles count={90} area={[26, 12, 26]} origin={[2, 3, 0]} drift="wind" size={0.08} color="#5fe6dc" opacity={0.3} speed={0.5} />

      {/* distant sea — reads as depth, anchors the floating island */}
      <Water position={[0, -14, 0]} size={200} shallow="#1b4a4a" deep="#04100f" segments={30} />
    </>
  );
}

function Satellite({ position, scale, seed }: { position: [number, number, number]; scale: number; seed: number }) {
  const blocks = useMemo(
    () => sculptedIsland({ radius: 3.2, seed, amplitude: 1.9, depth: 1.7, trees: 1 }),
    [seed],
  );
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.position.y = position[1] + Math.sin(clock.elapsedTime * 0.5 + seed) * 0.3;
  });
  return (
    <group ref={ref} position={position} scale={scale}>
      <BuildMesh blocks={blocks} castShadow={false} receiveShadow={false} />
    </group>
  );
}

export default function HeroScene({ entering }: { entering: boolean }) {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return (
    <SceneShell
      className="absolute inset-0 h-full w-full"
      camera={{ position: [-3.4, 9.8, 37.0], fov: 30, near: 0.1, far: 240 }}
      fallbackLabel="The floating island needs WebGL"
      forceActive
    >
      {ready && <HeroWorld entering={entering} />}
    </SceneShell>
  );
}
