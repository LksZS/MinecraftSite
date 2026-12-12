"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Voxel } from "@/lib/voxel/Build";
import type { ResultId } from "@/lib/data/recipes";
import { RESULT_META } from "@/lib/data/recipes";
import SceneShell from "./SceneShell";
import Particles from "./Particles";

/**
 * CRAFTING TABLE STAGE
 * A voxel workbench at the centre of the frame. The crafted result hovers
 * above it, rotating; a fresh result triggers a scale-up + particle burst.
 */

/** Vanilla workbench: one block tall, a 16×16 plank top with the 3×3 grid notches. */
const topCache = new Map<string, THREE.Texture>();
function tableTop(board: boolean, grid: boolean, border: string): THREE.Texture {
  const key = `${board}-${grid}-${border}`;
  const hit = topCache.get(key);
  if (hit) return hit;
  if (typeof document === "undefined") {
    const t = new THREE.Texture();
    topCache.set(key, t);
    return t;
  }
  const S = 16;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingEnabled = false;
  const planks = ["#B08A57", "#A9834F", "#C29A62", "#96733F"];
  const seam = "#6B4F2A";
  for (let y = 0; y < S; y++) {
    const row = Math.floor(y / 4);
    for (let x = 0; x < S; x++) {
      let c = planks[(x + row * 3) % planks.length];
      if (y % 4 === 0) c = seam;
      if (board && y >= 6 && y <= 9) c = y === 6 ? "#7C5C33" : "#A9834F";
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  // border trim + the 3×3 notches that read as a crafting grid
  ctx.strokeStyle = border;
  ctx.globalAlpha = 0.55;
  ctx.strokeRect(0.5, 0.5, S - 1, S - 1);
  ctx.globalAlpha = 1;
  if (grid) {
    ctx.fillStyle = "rgba(30,20,10,0.45)";
    for (let gy = 0; gy < 3; gy++)
      for (let gx = 0; gx < 3; gx++) ctx.fillRect(3 + gx * 4, 3 + gy * 4, 3, 3);
  }
  ctx.fillStyle = "#4E3A20";
  [-1, 1].forEach((sx) => {
    ctx.fillRect(sx === -1 ? 0 : 15, 8, 1, 1);
  });
  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  topCache.set(key, tex);
  return tex;
}

function Table() {
  const top = useMemo(() => tableTop(true, true, "#7AC943"), []);
  const side = useMemo(() => tableTop(false, false, "#6B4F2A"), []);
  const mats = useMemo(
    () =>
      [side, side, top, side, side, side].map(
        (map) =>
          new THREE.MeshStandardMaterial({
            map,
            color: "#ffffff",
            roughness: 0.86,
            metalness: 0,
          }),
      ),
    [side, top],
  );
  return (
    <group>
      {/* one cubic metre, like the block itself — top face carries the grid */}
      <mesh position={[0, 0.5, 0]} material={mats} castShadow receiveShadow>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
      {/* saw + hammer hint floating above, as on the vanilla table top */}
      <mesh position={[0.16, 1.06, -0.18]} rotation={[0, 0.5, 0]}>
        <boxGeometry args={[0.34, 0.03, 0.1]} />
        <meshStandardMaterial color="#C9C6BD" roughness={0.35} metalness={0.7} />
      </mesh>
      <mesh position={[-0.2, 1.05, 0.16]} rotation={[0, -0.4, 0]}>
        <boxGeometry args={[0.28, 0.04, 0.06]} />
        <meshStandardMaterial color="#8A6A3E" roughness={0.9} />
      </mesh>
      <mesh position={[-0.2, 1.1, 0.16]}>
        <boxGeometry args={[0.1, 0.1, 0.1]} />
        <meshStandardMaterial color="#7F7F7F" roughness={0.55} metalness={0.35} />
      </mesh>
    </group>
  );
}

function ResultDisplay({ result, version }: { result: ResultId | null; version: number }) {
  const group = useRef<THREE.Group>(null);
  const burst = useRef<number>(0);
  const lastVersion = useRef(version);

  useFrame(({ clock }, delta) => {
    if (!group.current) return;
    if (version !== lastVersion.current) {
      lastVersion.current = version;
      burst.current = 1;
    }
    burst.current = Math.max(0, burst.current - delta * 1.4);
    const t = clock.elapsedTime;
    const base = result ? 1 : 0;
    const s = base * (1 + burst.current * 0.45);
    group.current.scale.setScalar(THREE.MathUtils.damp(group.current.scale.x, s, 7, delta));
    group.current.position.y = 2.05 + Math.sin(t * 1.2) * 0.07 + burst.current * 0.4;
    group.current.rotation.y += delta * (0.6 + burst.current * 3);
    group.current.rotation.x = Math.sin(t * 0.5) * 0.12;
  });

  const meta = result ? RESULT_META[result] : null;

  return (
    <group ref={group} position={[0, 2.0, 0]} scale={0}>
      {meta && (
        <>
          <mesh castShadow>
            <icosahedronGeometry args={[0.5, 0]} />
            <meshStandardMaterial
              color={meta.color}
              emissive={meta.color}
              emissiveIntensity={0.6}
              metalness={0.55}
              roughness={0.18}
              flatShading
            />
          </mesh>
          <mesh rotation-y={Math.PI / 3}>
            <torusGeometry args={[0.85, 0.015, 8, 64]} />
            <meshBasicMaterial color={meta.color} transparent opacity={0.55} />
          </mesh>
          <mesh rotation-x={Math.PI / 2.4}>
            <torusGeometry args={[1.0, 0.01, 8, 64]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.25} />
          </mesh>
        </>
      )}
    </group>
  );
}

function CraftingWorld({ result, version }: { result: ResultId | null; version: number }) {
  const ped = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ped.current) ped.current.rotation.y = Math.sin(clock.elapsedTime * 0.25) * 0.18;
  });
  return (
    <>
      <color attach="background" args={["#0a0f0b"]} />
      <fog attach="fog" args={["#0a0f0b", 14, 36]} />
      <ambientLight intensity={0.62} />
      <spotLight position={[3, 6, 4]} angle={0.8} penumbra={0.85} intensity={80} color="#fff6e0" castShadow />
      <pointLight position={[-4, 2, 2]} intensity={16} color="#43D9D0" distance={14} />
      <pointLight position={[4, 1.5, -2]} intensity={12} color="#FF6B35" distance={12} />
      <group ref={ped} position={[0, 0, 0]}>
        {/* base plinth */}
        {Array.from({ length: 7 }).map((_, x) =>
          Array.from({ length: 7 }).map((__, z) => {
            const d = Math.hypot(x - 3, z - 3);
            if (d > 2.7) return null;
            return <Voxel key={`${x}-${z}`} type={d > 2.2 ? "grass" : "obsidian"} position={[x - 3, -1, z - 3]} receiveShadow />;
          }),
        )}
        <Table />
      </group>
      <ResultDisplay result={result} version={version} />
      <Particles count={80} area={[6, 4, 6]} origin={[0, 1.4, 0]} color="#7AC943" drift="up" size={0.035} opacity={0.4} />
    </>
  );
}

export default function CraftingScene({ result, version }: { result: ResultId | null; version: number }) {
  return (
    <SceneShell
      className="absolute inset-0 h-full w-full"
      camera={{ position: [2.6, 2.2, 3.9], fov: 34, near: 0.1, far: 90 }}
      fallbackLabel="The crafting table requires WebGL"
      dpr={[1, 1.6]}
    >
      <CraftingWorld result={result} version={version} />
    </SceneShell>
  );
}
