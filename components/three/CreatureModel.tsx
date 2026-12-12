"use client";

import { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { Creature } from "@/lib/data/creatures";
import { hash2 } from "@/lib/utils";

/**
 * Mob skin — a 16×16 two-tone pixel weave generated from the creature's
 * palette. Same idea as the game's mob_*.png: no flat plastic surfaces.
 */
const skinCache = new Map<string, THREE.Texture>();

function mobSkin(primary: string, secondary: string, key: string): THREE.Texture {
  const id = `${key}:${primary}:${secondary}`;
  const hit = skinCache.get(id);
  if (hit) return hit;
  if (typeof document === "undefined") {
    const t = new THREE.Texture();
    skinCache.set(id, t);
    return t;
  }
  const S = 16;
  const canvas = document.createElement("canvas");
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingEnabled = false;
  const a = new THREE.Color(primary);
  const b = new THREE.Color(secondary);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const n = hash2(x * 3 + 1, y * 5 + 7);
      // compress the noise so most pixels stay on the base tone
      const k = n < 0.42 ? 0 : n < 0.78 ? 0.22 : n < 0.94 ? 0.46 : 0.8;
      const c = a.clone().lerp(b, k);
      ctx.fillStyle = `#${c.getHexString()}`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestMipmapLinearFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  skinCache.set(id, tex);
  return tex;
}

/**
 * Procedural voxel creatures — original geometry authored from boxes, no
 * game assets. Every creature shares the same rig (body/limbs/head) with
 * per-archetype proportions and idle behaviours.
 */

type PartProps = {
  size: [number, number, number];
  position: [number, number, number];
  color: string;
  roughness?: number;
  metalness?: number;
  emissive?: string;
  emissiveIntensity?: number;
  /** optional pixel-weave texture; defaults to a skin keyed on the colour */
  map?: THREE.Texture | null;
  skinKey?: string;
  skinAlt?: string;
  flat?: boolean;
};

function Part({
  size,
  position,
  color,
  roughness = 0.9,
  metalness = 0,
  emissive,
  emissiveIntensity = 0,
  map,
  skinKey,
  skinAlt,
  flat,
}: PartProps) {
  const tex = useMemo(() => {
    if (map !== undefined) return map;
    if (flat) return null;
    return mobSkin(color, skinAlt ?? color, skinKey ?? "mob");
  }, [color, map, skinAlt, skinKey, flat]);
  return (
    <mesh position={position} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial
        color={tex ? "#ffffff" : color}
        map={tex ?? undefined}
        roughness={roughness}
        metalness={metalness}
        emissive={emissive}
        emissiveIntensity={emissiveIntensity}
      />
    </mesh>
  );
}

function Eyes({
  positions,
  color,
  size = [0.16, 0.16, 0.04],
  glow = false,
}: {
  positions: [number, number, number][];
  color: string;
  size?: [number, number, number];
  glow?: boolean;
}) {
  return (
    <>
      {positions.map((p, i) => (
        <mesh key={i} position={p}>
          <boxGeometry args={size} />
          <meshStandardMaterial
            color={color}
            emissive={glow ? color : "#000000"}
            emissiveIntensity={glow ? 2.4 : 0}
            roughness={0.3}
          />
        </mesh>
      ))}
    </>
  );
}

/** Humanoid rig: zombie, skeleton, villager, enderman. */
function Humanoid({ c, hovered }: { c: Creature; hovered: boolean }) {
  const armL = useRef<THREE.Group>(null);
  const armR = useRef<THREE.Group>(null);
  const legL = useRef<THREE.Group>(null);
  const legR = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const isEnderman = c.id === "enderman";
  const isSkeleton = c.id === "skeleton";
  const isVillager = c.id === "villager";
  const skin = c.colors.primary;
  const limbColor = isSkeleton ? c.colors.primary : isVillager ? c.colors.secondary : c.colors.secondary;
  const armLen = isEnderman ? 1.7 : 1.05;
  const armY = isEnderman ? -0.55 : -0.3;
  const bodyY = isEnderman ? 1.15 : 0.95;

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const speed = hovered ? 3.2 : 1.4;
    const swing = Math.sin(t * speed) * (hovered ? 0.35 : 0.08);
    if (armL.current) armL.current.rotation.x = isEnderman ? Math.sin(t * 0.8) * 0.05 : swing;
    if (armR.current) armR.current.rotation.x = isEnderman ? -Math.sin(t * 0.8) * 0.05 : -swing;
    if (legL.current) legL.current.rotation.x = -swing * 0.8;
    if (legR.current) legR.current.rotation.x = swing * 0.8;
    if (head.current) {
      head.current.rotation.y = Math.sin(t * 0.5) * 0.14 + (isEnderman ? Math.sin(t * 0.3) * 0.2 : 0);
      head.current.position.y += Math.sin(t * 1.6) * 0.0008;
    }
  });

  return (
    <group>
      {/* legs */}
      <group ref={legL} position={[-0.2, 0.72, 0]}>
        <Part size={[0.34, 0.72, 0.34]} position={[0, -0.36, 0]} color={limbColor} skinKey={c.id + "limb"} skinAlt={isSkeleton ? c.colors.secondary : c.colors.accent} />
      </group>
      <group ref={legR} position={[0.2, 0.72, 0]}>
        <Part size={[0.34, 0.72, 0.34]} position={[0, -0.36, 0]} color={limbColor} skinKey={c.id + "limb"} skinAlt={isSkeleton ? c.colors.secondary : c.colors.accent} />
      </group>

      {/* body */}
      <Part
        size={isSkeleton ? [0.56, 0.72, 0.28] : isVillager ? [0.62, 0.86, 0.4] : [0.62, 0.82, 0.34]}
        position={[0, bodyY, 0]}
        color={skin}
        skinKey={c.id + "body"}
        skinAlt={c.colors.secondary}
      />
      {isVillager && <Part size={[0.7, 0.22, 0.44]} position={[0, bodyY - 0.3, 0]} color={c.colors.accent} />}
      {isSkeleton && (
        <>
          {[-0.18, 0.18].map((x) => (
            <Part key={x} size={[0.12, 0.6, 0.06]} position={[x, bodyY + 0.05, 0.2]} color={c.colors.primary} />
          ))}
        </>
      )}

      {/* arms */}
      <group ref={armL} position={[-0.46, bodyY + (isEnderman ? 0.55 : 0.34), 0]}>
        <Part size={[0.26, armLen, 0.28]} position={[0, armY, 0]} color={limbColor} skinKey={c.id + "limb"} skinAlt={isSkeleton ? c.colors.secondary : c.colors.accent} />
      </group>
      <group ref={armR} position={[0.46, bodyY + (isEnderman ? 0.55 : 0.34), 0]}>
        <Part size={[0.26, armLen, 0.28]} position={[0, armY, 0]} color={limbColor} skinKey={c.id + "limb"} skinAlt={isSkeleton ? c.colors.secondary : c.colors.accent} />
      </group>

      {/* head */}
      <group ref={head} position={[0, bodyY + (isSkeleton ? 0.6 : 0.66), 0]}>
        <Part
          size={isVillager ? [0.5, 0.62, 0.5] : isEnderman ? [0.42, 0.58, 0.42] : [0.52, 0.52, 0.52]}
          position={[0, 0.25, 0]}
          color={skin}
          skinKey={c.id + "head"}
          skinAlt={isSkeleton ? c.colors.accent : c.colors.secondary}
        />
        {isVillager && <Part size={[0.52, 0.18, 0.52]} position={[0, 0.56, 0]} color={c.colors.secondary} />}
        {isVillager && <Part size={[0.18, 0.28, 0.06]} position={[0, 0.2, 0.27]} color={c.colors.accent} />}
        {!isVillager && (
          <Eyes
            positions={[
              [-0.13, 0.3, isEnderman ? 0.22 : 0.27],
              [0.13, 0.3, isEnderman ? 0.22 : 0.27],
            ]}
            color={isEnderman ? c.colors.eyes : c.colors.eyes}
            size={isEnderman ? [0.13, 0.09, 0.03] : [0.12, 0.12, 0.03]}
            glow={isEnderman}
          />
        )}
        {isSkeleton && (
          <Part size={[0.3, 0.1, 0.05]} position={[0, 0.18, 0.27]} color={c.colors.eyes} />
        )}
      </group>
    </group>
  );
}

function Creeper({ c, hovered }: { c: Creature; hovered: boolean }) {
  const body = useRef<THREE.Group>(null);
  const legA = useRef<THREE.Group>(null);
  const legB = useRef<THREE.Group>(null);
  const legC = useRef<THREE.Group>(null);
  const legD = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const s = hovered ? 4 : 1.8;
    const sw = Math.sin(t * s) * (hovered ? 0.4 : 0.1);
    if (legA.current) legA.current.rotation.x = sw;
    if (legB.current) legB.current.rotation.x = -sw;
    if (legC.current) legC.current.rotation.x = -sw;
    if (legD.current) legD.current.rotation.x = sw;
    if (body.current) {
      body.current.position.y = 0.26 + Math.abs(Math.sin(t * 1.6)) * 0.035;
      body.current.rotation.z = Math.sin(t * 0.9) * 0.02;
    }
    if (head.current) head.current.rotation.y = Math.sin(t * 0.6) * 0.16;
  });

  return (
    <group>
      {[
        [-0.19, 0.13, -0.16],
        [0.19, 0.13, -0.16],
        [-0.19, 0.13, 0.17],
        [0.19, 0.13, 0.17],
      ].map((p, i) => {
        const refs = [legA, legB, legC, legD];
        return (
          <group key={i} ref={refs[i]} position={p as [number, number, number]}>
            <Part size={[0.26, 0.26, 0.28]} position={[0, 0, 0]} color={i % 3 === 0 ? c.colors.accent : c.colors.secondary}
              skinKey="creeper-leg"
              skinAlt={c.colors.accent}
            />
          </group>
        );
      })}
      <group ref={body} position={[0, 0.26, 0]}>
        <Part
          size={[0.62, 0.78, 0.4]}
          position={[0, 0.39, 0]}
          color={c.colors.secondary}
          skinKey="creeper-body"
          skinAlt={c.colors.primary}
        />
        <group ref={head} position={[0, 1.16, 0]}>
          <Part
            size={[0.82, 0.82, 0.82]}
            position={[0, 0, 0]}
            color={c.colors.primary}
            skinKey="creeper-head"
            skinAlt={c.colors.secondary}
          />
          {/* creeper face */}
          <Part size={[0.2, 0.2, 0.03]} position={[-0.19, 0.1, 0.42]} color={c.colors.eyes} flat />
          <Part size={[0.2, 0.2, 0.03]} position={[0.19, 0.1, 0.42]} color={c.colors.eyes} flat />
          <Part size={[0.16, 0.26, 0.03]} position={[-0.11, -0.2, 0.42]} color={c.colors.eyes} flat />
          <Part size={[0.16, 0.26, 0.03]} position={[0.11, -0.2, 0.42]} color={c.colors.eyes} flat />
          <Part size={[0.18, 0.16, 0.03]} position={[0, -0.5, 0.42]} color={c.colors.eyes} flat />
        </group>
      </group>
    </group>
  );
}

function Quadruped({ c, hovered }: { c: Creature; hovered: boolean }) {
  const legs = [useRef<THREE.Group>(null), useRef<THREE.Group>(null), useRef<THREE.Group>(null), useRef<THREE.Group>(null)];
  const tail = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const s = hovered ? 4.4 : 2;
    const sw = Math.sin(t * s) * (hovered ? 0.5 : 0.18);
    legs.forEach((r, i) => {
      if (r.current) r.current.rotation.x = (i === 0 || i === 3 ? sw : -sw);
    });
    if (tail.current) tail.current.rotation.y = Math.sin(t * 3) * (hovered ? 0.5 : 0.25);
    if (head.current) {
      head.current.rotation.y = Math.sin(t * 0.7) * 0.18;
      head.current.position.y = 0.85 + Math.sin(t * 1.8) * 0.015;
    }
  });
  return (
    <group>
      <Part
        size={[0.72, 0.58, 1.28]}
        position={[0, 0.78, 0]}
        color={c.colors.primary}
        skinKey="wolf-body"
        skinAlt={c.colors.secondary}
      />
      <Part size={[0.74, 0.16, 1.3]} position={[0, 0.52, 0]} color={c.colors.secondary} />
      {[
        [-0.25, 0.28, -0.45],
        [0.25, 0.28, -0.45],
        [-0.25, 0.28, 0.45],
        [0.25, 0.28, 0.45],
      ].map((p, i) => (
        <group key={i} ref={legs[i]} position={p as [number, number, number]}>
          <Part size={[0.18, 0.56, 0.18]} position={[0, 0, 0]} color={c.colors.secondary} skinKey="wolf-leg" skinAlt={c.colors.accent} />
        </group>
      ))}
      <group ref={head} position={[0, 0.85, 0.72]}>
        <Part
          size={[0.56, 0.5, 0.48]}
          position={[0, 0, 0]}
          color={c.colors.primary}
          skinKey="wolf-head"
          skinAlt={c.colors.accent}
        />
        <Part size={[0.3, 0.22, 0.18]} position={[0, -0.1, 0.28]} color={c.colors.secondary} flat />
        <Eyes positions={[[-0.14, 0.1, 0.25], [0.14, 0.1, 0.25]]} color={c.colors.eyes} size={[0.1, 0.1, 0.03]} />
        <Part size={[0.12, 0.2, 0.12]} position={[-0.18, 0.34, 0]} color={c.colors.accent} />
        <Part size={[0.12, 0.2, 0.12]} position={[0.18, 0.34, 0]} color={c.colors.accent} />
      </group>
      <group ref={tail} position={[0, 0.95, -0.72]}>
        <Part size={[0.16, 0.16, 0.5]} position={[0, 0, -0.2]} color={c.colors.accent} />
      </group>
    </group>
  );
}

function Axolotl({ c, hovered }: { c: Creature; hovered: boolean }) {
  const body = useRef<THREE.Group>(null);
  const tail = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (body.current) {
      body.current.position.y = 0.8 + Math.sin(t * (hovered ? 2.6 : 1.4)) * 0.12;
      body.current.rotation.z = Math.sin(t * 0.8) * 0.06;
    }
    if (tail.current) tail.current.rotation.y = Math.sin(t * 2.2) * 0.3;
  });
  return (
    <group ref={body}>
      <Part
        size={[0.5, 0.4, 1.1]}
        position={[0, 0, 0]}
        color={c.colors.primary}
        skinKey="axolotl-body"
        skinAlt={c.colors.accent}
      />
      <Part size={[0.54, 0.16, 0.5]} position={[0, 0.24, 0.24]} color={c.colors.secondary} />
      {/* external gills */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.3, 0.16, 0.52]}>
          <Part size={[0.1, 0.34, 0.1]} position={[0, 0, 0]} color={c.colors.accent} />
          <Part size={[0.1, 0.24, 0.1]} position={[s * 0.06, 0.1, -0.1]} color={c.colors.accent} />
        </group>
      ))}
      <Part size={[0.46, 0.34, 0.42]} position={[0, 0.06, 0.66]} color={c.colors.primary} />
      <Eyes positions={[[-0.13, 0.12, 0.88], [0.13, 0.12, 0.88]]} color={c.colors.eyes} size={[0.09, 0.09, 0.03]} />
      <group ref={tail} position={[0, 0.05, -0.55]}>
        <Part size={[0.3, 0.3, 0.5]} position={[0, 0, -0.2]} color={c.colors.secondary} />
      </group>
    </group>
  );
}

export default function CreatureModel({
  creature,
  scale = 1,
  interactive = true,
  onSelect,
}: {
  creature: Creature;
  scale?: number;
  interactive?: boolean;
  onSelect?: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  const group = useRef<THREE.Group>(null);
  const targetScale = useMemo(() => scale, [scale]);

  useFrame((_, delta) => {
    if (!group.current) return;
    const s = hovered && interactive ? targetScale * 1.07 : targetScale;
    group.current.scale.setScalar(THREE.MathUtils.damp(group.current.scale.x, s, 5, delta));
  });

  const inner = (() => {
    switch (creature.kind) {
      case "creeper":
        return <Creeper c={creature} hovered={hovered} />;
      case "quadruped":
        return <Quadruped c={creature} hovered={hovered} />;
      case "axolotl":
        return <Axolotl c={creature} hovered={hovered} />;
      default:
        return <Humanoid c={creature} hovered={hovered} />;
    }
  })();

  return (
    <group
      ref={group}
      scale={targetScale}
      onPointerOver={(e) => {
        if (!interactive) return;
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = "none";
      }}
      onPointerOut={() => setHovered(false)}
      onClick={(e) => {
        if (!interactive) return;
        e.stopPropagation();
        onSelect?.();
      }}
    >
      {inner}
      {/* hover ring */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, 0]}>
        <ringGeometry args={[0.85, 0.9, 48]} />
        <meshBasicMaterial color={creature.colors.accent} transparent opacity={hovered ? 0.8 : 0.25} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

/** Deterministic decorative scatter of small blocks (pebbles) for the stage. */
export function Pebbles({ color = "#2b3b2f", count = 16 }: { color?: string; count?: number }) {
  const items = useMemo(
    () =>
      Array.from({ length: count }).map((_, i) => {
        const a = hash2(i, 1) * Math.PI * 2;
        const r = 1.4 + hash2(i, 2) * 2.6;
        return {
          pos: [Math.cos(a) * r, 0.06, Math.sin(a) * r] as [number, number, number],
          s: 0.08 + hash2(i, 3) * 0.14,
          rot: hash2(i, 4) * Math.PI,
        };
      }),
    [count],
  );
  return (
    <group>
      {items.map((it, i) => (
        <mesh key={i} position={it.pos} rotation-y={it.rot} castShadow>
          <boxGeometry args={[it.s, it.s, it.s]} />
          <meshStandardMaterial color={color} roughness={1} />
        </mesh>
      ))}
    </group>
  );
}
