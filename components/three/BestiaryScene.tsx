"use client";

import { useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { CREATURES, type CreatureId } from "@/lib/data/creatures";
import CreatureModel, { Pebbles } from "./CreatureModel";
import Particles from "./Particles";
import Stars from "./Stars";
import SceneShell from "./SceneShell";
import { Voxel } from "@/lib/voxel/Build";

/**
 * BESTIARY STAGE
 * Creatures stand on a voxel plinth ring. Selecting one pulls the camera in
 * and darkens the others; each creature keeps its own idle animation.
 */

function CreatureSlot({
  id,
  index,
  total,
  selected,
  onSelect,
}: {
  id: CreatureId;
  index: number;
  total: number;
  selected: CreatureId;
  onSelect: (id: CreatureId) => void;
}) {
  const c = CREATURES.find((x) => x.id === id)!;
  const angle = (index / total) * Math.PI * 2;
  const isSelected = selected === id;
  const group = useRef<THREE.Group>(null);

  useFrame(({ clock }, delta) => {
    if (!group.current) return;
    const t = clock.elapsedTime;
    // the selected specimen steps forward to the front of the ring
    const radius = isSelected ? 3.9 : 2.35;
    group.current.position.x = THREE.MathUtils.damp(group.current.position.x, Math.cos(angle) * radius, 3, delta);
    group.current.position.z = THREE.MathUtils.damp(group.current.position.z, Math.sin(angle) * radius, 3, delta);
    group.current.position.y = Math.sin(t * 0.9 + index) * 0.04;
    const scalar = isSelected ? 1.04 : 0.72;
    const s = THREE.MathUtils.damp(group.current.scale.x, scalar, 3, delta);
    group.current.scale.setScalar(s);
    // local +Z is the creature's face; aim it at the camera axis
    const targetRot = isSelected ? Math.PI / 2 - angle + Math.sin(t * 0.2) * 0.16 : Math.PI / 2 - angle;
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, targetRot, 2.5, delta);
  });

  return (
    <group
      position={[Math.cos(angle) * 2.35, 0, Math.sin(angle) * 2.35]}
      ref={group}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(id);
      }}
    >
      <group>
        <CreatureModel creature={c} interactive onSelect={() => onSelect(id)} />
      </group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.01, 0]}>
        <ringGeometry args={[0.5, 0.54, 40]} />
        <meshBasicMaterial color={isSelected ? c.colors.accent : "#ffffff"} transparent opacity={isSelected ? 0.9 : 0.12} />
      </mesh>
    </group>
  );
}

function Plinth() {
  const blocks = useMemo(() => {
    const out: { x: number; y: number; z: number; type: "stone" | "obsidian" }[] = [];
    for (let x = -6; x <= 6; x++) {
      for (let z = -6; z <= 6; z++) {
        const d = Math.hypot(x, z);
        if (d > 6.05) continue;
        out.push({ x, y: 0, z, type: d < 4.9 ? "stone" : "obsidian" });
        out.push({ x, y: -1, z, type: "obsidian" });
        if (d < 4.2) out.push({ x, y: -2, z, type: "obsidian" });
      }
    }
    return out;
  }, []);

  return (
    <group>
      {blocks.map((b, i) => (
        <Voxel key={i} type={b.type} position={[b.x, b.y, b.z]} castShadow receiveShadow />
      ))}
      {/* engraved stage rings */}
      <mesh position={[0, 0.512, 0]} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[4.86, 4.94, 96]} />
        <meshBasicMaterial color="#43D9D0" transparent opacity={0.32} />
      </mesh>
      <mesh position={[0, 0.512, 0]} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[1.62, 1.66, 72]} />
        <meshBasicMaterial color="#7AC943" transparent opacity={0.22} />
      </mesh>
      <Pebbles count={18} />
    </group>
  );
}

function BestiaryWorld({
  selected,
  onSelect,
}: {
  selected: CreatureId;
  onSelect: (id: CreatureId) => void;
}) {
  const camera = useThree((s) => s.camera);
  const pointer = useRef({ x: 0, y: 0 });
  const [ready, setReady] = useState(false);
  useFrame(({ clock }, delta) => {
    const idx = CREATURES.findIndex((x) => x.id === selected);
    const angle = (idx / CREATURES.length) * Math.PI * 2;
    const radius = 2.9;
    // stand radially outside the selected specimen, at eye height
    const target = new THREE.Vector3(
      Math.cos(angle) * (radius + 8.2),
      3.9,
      Math.sin(angle) * (radius + 8.2),
    );
    camera.position.lerp(target, 1 - Math.exp(-1.8 * delta));
    camera.lookAt(new THREE.Vector3(Math.cos(angle) * radius * 0.92, 1.45, Math.sin(angle) * radius * 0.92));
  });
  if (!ready) setReady(true);
  void pointer;
  return (
    <>
      <color attach="background" args={["#080d09"]} />
      <fog attach="fog" args={["#080d09", 20, 46]} />
      <Stars count={900} radius={70} color="#cfe6ff" />
      <ambientLight intensity={0.78} />
      <hemisphereLight args={["#d9ecff", "#18221a", 0.7]} />
      <spotLight
        position={[3, 16, 8]}
        angle={1.0}
        penumbra={0.85}
        intensity={420}
        color="#f4ffe6"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <pointLight position={[5, 3, 5]} intensity={30} color="#43D9D0" distance={20} />
      <pointLight position={[-5, 2.5, -3]} intensity={26} color="#7AC943" distance={18} />
      <pointLight position={[0, 2.2, 12]} intensity={18} color="#cfe6ff" distance={22} />
      <Plinth />
      {CREATURES.map((c, i) => (
        <CreatureSlot key={c.id} id={c.id} index={i} total={CREATURES.length} selected={selected} onSelect={onSelect} />
      ))}
      <Particles count={140} area={[18, 10, 18]} origin={[0, 3, 0]} color="#9fe870" drift="up" size={0.05} opacity={0.5} />
    </>
  );
}

export default function BestiaryScene({
  selected,
  onSelect,
}: {
  selected: CreatureId;
  onSelect: (id: CreatureId) => void;
}) {
  return (
    <SceneShell
      className="absolute inset-0 h-full w-full"
      camera={{ position: [14.2, 5.2, 0.4], fov: 32, near: 0.1, far: 90 }}
      fallbackLabel="The bestiary requires WebGL"
      dpr={[1, 1.6]}
    >
      <BestiaryWorld selected={selected} onSelect={onSelect} />
    </SceneShell>
  );
}
