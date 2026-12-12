"use client";

import { memo, useMemo } from "react";
import * as THREE from "three";
import { BLOCKS, type BlockType } from "@/lib/data/blocks";
import { blockAtlas, cachedBlockMaterials } from "./textures";
import { useTexturePackVersion } from "./useTexturePack";
import { hash3 } from "@/lib/utils";

/**
 * Merged voxel mesh builder.
 * All blocks of a build are merged into ONE geometry per material with
 * per-face UVs + AO-style vertex shading — thousands of blocks at 1 draw call.
 */

export interface VoxelBlock {
  x: number;
  y: number;
  z: number;
  type: BlockType;
  /** optional uniform scale for decorative fragments */
  scale?: number;
}

const CUBE_FACES: {
  dir: [number, number, number];
  corners: [number, number, number][];
  shade: number;
  /** atlas column: 0 side, 1 top, 2 bottom */
  col: 0 | 1 | 2;
  /** UV corners in the cube's own 0..1 space */
  uv: [number, number][];
}[] = [
  // +x
  { dir: [1, 0, 0], corners: [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]], shade: 0.86, col: 0, uv: [[0, 0], [1, 0], [1, 1], [0, 1]] },
  // -x
  { dir: [-1, 0, 0], corners: [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]], shade: 0.78, col: 0, uv: [[0, 0], [1, 0], [1, 1], [0, 1]] },
  // +y
  { dir: [0, 1, 0], corners: [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]], shade: 1, col: 1, uv: [[0, 0], [1, 0], [1, 1], [0, 1]] },
  // -y
  { dir: [0, -1, 0], corners: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], shade: 0.62, col: 2, uv: [[0, 0], [1, 0], [1, 1], [0, 1]] },
  // +z
  { dir: [0, 0, 1], corners: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], shade: 0.92, col: 0, uv: [[0, 0], [1, 0], [1, 1], [0, 1]] },
  // -z
  { dir: [0, 0, -1], corners: [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]], shade: 0.7, col: 0, uv: [[0, 0], [1, 0], [1, 1], [0, 1]] },
];

/** Atlas layout: 3 columns of 16px — side | top | bottom. */
const COL_U: [number, number][] = [
  [0, 1 / 3],
  [1 / 3, 2 / 3],
  [2 / 3, 1],
];

export function buildGeometry(blocks: VoxelBlock[]): Map<BlockType, THREE.BufferGeometry> {
  const byType = new Map<BlockType, { pos: number[]; uv: number[]; col: number[]; idx: number[]; v: number }>();
  const occupied = new Set(blocks.map((b) => `${b.x},${b.y},${b.z}`));

  for (const block of blocks) {
    const { x, y, z, type, scale = 1 } = block;
    let entry = byType.get(type);
    if (!entry) {
      entry = { pos: [], uv: [], col: [], idx: [], v: 0 };
      byType.set(type, entry);
    }
    // slight per-block luminance jitter keeps large flat builds from banding
    const jitter = 0.955 + hash3(x, y, z) * 0.09;
    const offset = (1 - scale) / 2;
    for (const face of CUBE_FACES) {
      // Face culling against neighbours — huge vertex saving on solid builds.
      if (scale === 1) {
        const nx = x + face.dir[0];
        const ny = y + face.dir[1];
        const nz = z + face.dir[2];
        if (occupied.has(`${nx},${ny},${nz}`)) continue;
      }
      const start = entry.v;
      const shade = face.shade * jitter;
      const [u0, u1] = COL_U[face.col];
      for (let i = 0; i < 4; i++) {
        const [cx, cy, cz] = face.corners[i];
        entry.pos.push(x + offset + cx * scale, y + offset + cy * scale, z + offset + cz * scale);
        entry.col.push(shade, shade, shade);
        const [ux, uy] = face.uv[i];
        entry.uv.push(u0 + ux * (u1 - u0), uy);
        entry.v++;
      }
      entry.idx.push(start, start + 1, start + 2, start, start + 2, start + 3);
    }
  }

  const out = new Map<BlockType, THREE.BufferGeometry>();
  for (const [type, e] of byType) {
    if (e.v === 0) continue;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(e.pos, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(e.uv, 2));
    geo.setAttribute("color", new THREE.Float32BufferAttribute(e.col, 3));
    geo.setIndex(e.idx);
    geo.computeBoundingSphere();
    out.set(type, geo);
  }
  return out;
}

export interface BuildMeshProps {
  blocks: VoxelBlock[];
  castShadow?: boolean;
  receiveShadow?: boolean;
  opacity?: number;
  emissiveBoost?: number;
  vertexColors?: boolean;
}

/** Renders a block list using one mesh per material type. */
export const BuildMesh = memo(function BuildMesh({
  blocks,
  castShadow = true,
  receiveShadow = true,
  opacity,
  vertexColors = true,
}: BuildMeshProps) {
  const geometries = useMemo(() => buildGeometry(blocks), [blocks]);
  const packVersion = useTexturePackVersion();
  const materials = useMemo(() => {
    const map = new Map<BlockType, THREE.Material>();
    for (const [type] of geometries) {
      const def = BLOCKS[type];
      const m = (cachedBlockMaterials(type)[0] as THREE.MeshStandardMaterial).clone();
      if (opacity !== undefined) {
        m.transparent = opacity < 1;
        m.opacity = opacity;
      }
      // full-colour atlas + per-vertex lighting; no hue multiply
      m.map = blockAtlas(type);
      m.color = new THREE.Color("#ffffff");
      m.vertexColors = vertexColors;
      m.side = type === "leaves" || type === "cherry" ? THREE.DoubleSide : m.side;
      m.alphaTest = type === "leaves" ? 0.45 : m.alphaTest;
      m.transparent = type === "glass" || type === "cherry";
      m.opacity = type === "glass" ? 0.55 : 1;
      m.depthWrite = type !== "glass" && type !== "cherry";
      m.emissive = new THREE.Color(def.accent);
      m.emissiveIntensity = (def.emissive ?? 0) * 0.6;
      m.needsUpdate = true;
      map.set(type, m);
    }
    return map;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [geometries, opacity, vertexColors, packVersion]);

  return (
    <group>
      {[...geometries.entries()].map(([type, geo]) => (
        <mesh
          key={type}
          geometry={geo}
          material={materials.get(type)}
          castShadow={castShadow}
          receiveShadow={receiveShadow}
        />
      ))}
    </group>
  );
});

/** A single textured voxel with per-face materials — for hero props. */
export function Voxel({
  type,
  position,
  scale = 1,
  ...rest
}: {
  type: BlockType;
  position: [number, number, number];
  scale?: number;
} & Omit<React.ComponentProps<"mesh">, "position" | "scale">) {
  const packVersion = useTexturePackVersion();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const materials = useMemo(() => cachedBlockMaterials(type), [type, packVersion]);
  return (
    <mesh position={position} scale={scale} material={materials} {...rest}>
      <boxGeometry args={[1, 1, 1]} />
    </mesh>
  );
}
