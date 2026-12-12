"use client";

import { useMemo, useRef, useEffect, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { BuildMesh } from "@/lib/voxel/Build";
import {
  overworldScene,
  cherryScene,
  desertScene,
  netherScene,
  endScene,
} from "@/lib/voxel/scenes";
import { sculptedIsland } from "@/lib/voxel/islands";
import type { BiomeId } from "@/lib/data/biomes";
import { biomeById } from "@/lib/data/biomes";
import Water from "./Water";
import Particles from "./Particles";
import Stars from "./Stars";
import SceneShell from "./SceneShell";
import { hash3 } from "@/lib/utils";

const CAMS: Record<BiomeId, { pos: [number, number, number]; look: [number, number, number]; fov: number }> = {
  overworld: { pos: [27, 23, 33], look: [0, 3.5, 0], fov: 35 },
  cherry: { pos: [25, 20, 32], look: [0, 1.5, 0], fov: 36 },
  desert: { pos: [28, 21, 33], look: [0, 0, 0], fov: 38 },
  nether: { pos: [26, 20, 32], look: [0, 3, 0], fov: 40 },
  end: { pos: [30, 22, 36], look: [0, 0, 0], fov: 34 },
};

function useSceneBlocks(id: BiomeId) {
  return useMemo(() => {
    switch (id) {
      case "overworld":
        return overworldScene();
      case "cherry":
        return cherryScene();
      case "desert":
        return desertScene();
      case "nether":
        return netherScene();
      case "end":
        return endScene();
    }
  }, [id]);
}

export interface Hotspot {
  id: string;
  position: [number, number, number];
  label: string;
  text: string;
}

function hotspotFor(id: BiomeId): Hotspot[] {
  const b = biomeById(id);
  return b.points.map((p, i) => {
    const angle = i * 2.1 + 0.6;
    const r = 4.5 + i * 2.1;
    return {
      id: `${id}-${i}`,
      position: [Math.cos(angle) * r, -0.8 + (i % 3) * 1.7, Math.sin(angle) * r],
      label: p.title,
      text: p.text,
    };
  });
}

function HotspotMarker({
  hotspot,
  index,
  accent,
  onSelect,
}: {
  hotspot: Hotspot;
  index: number;
  accent: string;
  onSelect: (h: Hotspot) => void;
}) {
  const ref = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  useFrame(({ clock }, delta) => {
    if (!ref.current) return;
    const t = clock.elapsedTime;
    ref.current.position.y = hotspot.position[1] + Math.sin(t * 1.1 + index * 1.7) * 0.22;
    ref.current.rotation.y = t * 0.7;
    const s = hovered ? 1.45 : 1;
    ref.current.scale.setScalar(THREE.MathUtils.damp(ref.current.scale.x, s, 8, delta));
  });
  return (
    <group ref={ref} position={hotspot.position}>
      <mesh
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(hotspot);
        }}
      >
        <octahedronGeometry args={[0.34, 0]} />
        <meshStandardMaterial
          color={accent}
          emissive={accent}
          emissiveIntensity={hovered ? 2.4 : 1.1}
          roughness={0.25}
          metalness={0.5}
        />
      </mesh>
      <mesh>
        <torusGeometry args={[0.7, 0.012, 6, 40]} />
        <meshBasicMaterial color={accent} transparent opacity={0.5} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.06, 8, 8]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
    </group>
  );
}

function BiomeWorld({
  biome,
  transitionKey,
  onHotspot,
}: {
  biome: BiomeId;
  transitionKey: number;
  onHotspot: (h: Hotspot) => void;
}) {
  const blocks = useSceneBlocks(biome);
  const meta = biomeById(biome);
  const hotspots = useMemo(() => hotspotFor(biome), [biome]);
  const group = useRef<THREE.Group>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const smooth = useRef({ x: 0, y: 0 });
  const camera = useThree((s) => s.camera);
  const cam = CAMS[biome];
  const fov = cam.fov;

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    smooth.current.x = THREE.MathUtils.damp(smooth.current.x, pointer.current.x, 2, delta);
    smooth.current.y = THREE.MathUtils.damp(smooth.current.y, pointer.current.y, 2, delta);
    if (group.current) {
      group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, t * 0.035, 1.1, delta);
      group.current.position.y = Math.sin(t * 0.4) * 0.18;
    }
    camera.position.x = THREE.MathUtils.damp(camera.position.x, cam.pos[0] + smooth.current.x * 4.0, 1.6, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, cam.pos[1] - smooth.current.y * 2.6, 1.6, delta);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, cam.pos[2] + smooth.current.x * 1.2, 1.6, delta);
    camera.lookAt(cam.look[0], cam.look[1], cam.look[2]);
  });

  return (
    <>
      <color attach="background" args={[meta.palette.sky]} />
      <fog attach="fog" args={[meta.palette.fog, 40, 96]} />
      <ambientLight intensity={biome === "end" || biome === "nether" ? 0.32 : 0.45} />
      <hemisphereLight args={[meta.palette.key, meta.palette.ground, 0.55]} />
      <directionalLight
        position={biome === "desert" ? [10, 14, 4] : [8, 12, 8]}
        intensity={biome === "nether" ? 0.7 : biome === "end" ? 0.9 : 2.2}
        color={meta.palette.key}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-26}
        shadow-camera-right={26}
        shadow-camera-top={26}
        shadow-camera-bottom={-26}
      />
      <pointLight position={[0, -1, 0]} intensity={biome === "nether" ? 60 : 0} color="#FF6B35" distance={32} />
      <pointLight position={[-6, 4, 4]} intensity={14} color={meta.palette.accent} distance={26} />

      {biome === "cherry" && <pointLight position={[4, 6, 2]} intensity={26} color="#ffb7cf" distance={30} />}
      {biome === "desert" && (
        <>
          <pointLight position={[-8, 3, -6]} intensity={20} color="#FF6B35" distance={30} />
          <spotLight position={[0, 18, 0]} angle={0.8} penumbra={1} intensity={1.4} color="#ffe0a8" />
        </>
      )}
      {biome === "end" && <Stars count={1200} radius={70} />}

      <group key={transitionKey} ref={group}>
        <group position={[0, -4.5, 0]}>
          <BuildMesh blocks={blocks} />
        </group>
        {biome === "overworld" && <Water position={[0, -12, 0]} size={170} shallow="#2e7d7a" deep="#07201f" segments={34} />}
        {biome === "cherry" && <Water position={[0, -11.5, 0]} size={160} shallow="#c98aa4" deep="#48212f" segments={34} />}
        {biome === "nether" && <Water position={[0, -5.4, 0]} size={110} shallow="#ffb347" deep="#b3310b" segments={30} />}
        {hotspots.map((h, i) => (
          <HotspotMarker key={h.id} hotspot={h} index={i} accent={meta.palette.accent} onSelect={onHotspot} />
        ))}
      </group>

      {biome === "overworld" && (
        <Particles count={180} area={[34, 14, 34]} origin={[0, 4, 0]} color="#d6ff9e" drift="wind" size={0.06} opacity={0.6} />
      )}
      {biome === "cherry" && (
        <>
          <Particles count={340} area={[30, 18, 30]} origin={[0, 4, 0]} color="#ffc4d8" drift="down" size={0.09} opacity={0.85} speed={0.55} />
          <Particles count={120} area={[24, 10, 24]} origin={[0, 3, 0]} color="#ffffff" drift="wind" size={0.05} opacity={0.5} />
        </>
      )}
      {biome === "desert" && (
        <Particles count={300} area={[36, 10, 36]} origin={[0, 3, 0]} color="#f2d6a2" drift="wind" size={0.07} opacity={0.6} speed={1.6} />
      )}
      {biome === "nether" && (
        <>
          <Particles count={260} area={[32, 16, 32]} origin={[0, 3, 0]} color="#ff8a4c" drift="up" size={0.1} opacity={0.9} speed={0.7} />
          <Particles count={120} area={[30, 8, 30]} origin={[0, -1, 0]} color="#ffd166" drift="wind" size={0.08} opacity={0.7} />
        </>
      )}
      {biome === "end" && (
        <Particles count={260} area={[36, 24, 36]} origin={[0, 5, 0]} color="#9ef7f1" drift="swirl" size={0.07} opacity={0.55} speed={0.4} />
      )}
      <Fragments biome={biome} />
      <CameraFov fov={fov} />
    </>
  );
}

function CameraFov({ fov }: { fov: number }) {
  const camera = useThree((s) => s.camera);
  useFrame((_, delta) => {
    const cam = camera as THREE.PerspectiveCamera;
    cam.fov = THREE.MathUtils.damp(cam.fov, fov, 2.4, delta);
    cam.updateProjectionMatrix();
  });
  return null;
}

function Fragments({ biome }: { biome: BiomeId }) {
  const fragments = useMemo(() => {
    return Array.from({ length: 6 }).map((_, i) => {
      const seed = biome.charCodeAt(0) * 7 + i * 13;
      const blocks = sculptedIsland({
        radius: 1.8 + (i % 3),
        seed,
        trees: i % 3 === 0 ? 1 : 0,
        amplitude: 1.2,
        depth: 1.4,
      });
      const a = hash3(i, 1, 2) * Math.PI * 2;
      const r = 12 + hash3(i, 3, 4) * 8;
      return {
        blocks,
        pos: [Math.cos(a) * r, 4 + hash3(i, 5, 6) * 8, Math.sin(a) * r] as [number, number, number],
        scale: 0.5 + hash3(i, 7, 8) * 0.7,
        speed: 0.2 + hash3(i, 9, 1) * 0.3,
        phase: hash3(i, 2, 3) * 6,
      };
    });
  }, [biome]);

  return (
    <group>
      {fragments.map((f, i) => (
        <FloatFrag key={i} {...f} />
      ))}
    </group>
  );
}

function FloatFrag({
  blocks,
  pos,
  scale,
  speed,
  phase,
}: {
  blocks: ReturnType<typeof sculptedIsland>;
  pos: [number, number, number];
  scale: number;
  speed: number;
  phase: number;
}) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.position.y = pos[1] + Math.sin(clock.elapsedTime * speed + phase) * 0.6;
    ref.current.rotation.y = clock.elapsedTime * speed * 0.2 + phase;
  });
  return (
    <group ref={ref} position={pos} scale={scale}>
      <BuildMesh blocks={blocks} castShadow={false} receiveShadow={false} />
    </group>
  );
}

export default function BiomeScene({
  biome,
  transitionKey,
  onHotspot,
}: {
  biome: BiomeId;
  transitionKey: number;
  onHotspot: (h: Hotspot) => void;
}) {
  return (
    <SceneShell
      className="absolute inset-0 h-full w-full"
      camera={{ position: [27, 23, 33], fov: 35, near: 0.1, far: 240 }}
      fallbackLabel="World explorer requires WebGL"
      dpr={[1, 1.6]}
    >
      <BiomeWorld biome={biome} transitionKey={transitionKey} onHotspot={onHotspot} />
    </SceneShell>
  );
}
