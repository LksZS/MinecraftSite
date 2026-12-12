import type { BlockType } from "@/lib/data/blocks";
import type { VoxelBlock } from "./Build";
import { hash2, hash3 } from "@/lib/utils";

/**
 * SCULPTED ISLANDS
 * Unlike the raw voxel generator, this builds smooth, terraced island shapes
 * from height profiles — more "stylised diorama" than "procedural chunks".
 */

class Draft {
  map = new Map<string, { x: number; y: number; z: number; type: BlockType }>();
  set(x: number, y: number, z: number, type: BlockType, overwrite = true) {
    const k = `${x},${y},${z}`;
    if (!overwrite && this.map.has(k)) return;
    this.map.set(k, { x, y, z, type });
  }
  has(x: number, y: number, z: number) {
    return this.map.has(`${x},${y},${z}`);
  }
  blocks() {
    return [...this.map.values()];
  }
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/** Smooth height profile for a dome-like island. */
function domeHeight(x: number, z: number, radius: number, amplitude: number, seed: number) {
  const d = Math.hypot(x, z) / radius;
  if (d > 1) return null;
  const falloff = Math.cos(d * Math.PI * 0.5);
  const noise =
    Math.sin(x * 0.42 + seed) * 0.5 +
    Math.cos(z * 0.38 - seed * 0.7) * 0.5 +
    Math.sin((x - z) * 0.19) * 0.4;
  return Math.round((falloff * amplitude) + noise * 0.55 - Math.pow(d, 4) * 2.4);
}

export interface SculptOptions {
  radius?: number;
  seed?: number;
  amplitude?: number;
  depth?: number;
  top?: BlockType;
  subsoil?: BlockType;
  rock?: BlockType;
  rim?: BlockType;
  trees?: number;
  treeKind?: "oak" | "cherry" | "none";
  waterfallAt?: [number, number] | null;
}

function tree(d: Draft, x: number, y: number, z: number, kind: "oak" | "cherry") {
  const h = 3 + Math.floor(hash2(x, z) * 2);
  for (let i = 0; i < h; i++) d.set(x, y + i, z, "wood");
  const leaf: BlockType = kind === "cherry" ? "cherry" : "leaves";
  const top = y + h;
  const layers: [number, number][] = [
    [2.1, 0],
    [1.7, 1],
    [1.0, 2],
    [0.2, 3],
  ];
  layers.forEach(([r, dy]) => {
    const ri = Math.round(r);
    for (let dx = -ri; dx <= ri; dx++)
      for (let dz = -ri; dz <= ri; dz++) {
        if (Math.hypot(dx, dz) > r) continue;
        if (ri > 1 && Math.abs(dx) === ri && Math.abs(dz) === ri) continue;
        d.set(x + dx, top + dy, z + dz, leaf, false);
      }
  });
}

/**
 * A hand-sculpted style floating island: smooth grass plateau, steep dirt
 * cliff, tapered stone keel with hanging strata.
 */
export function sculptedIsland(opts: SculptOptions = {}): VoxelBlock[] {
  const {
    radius = 7,
    seed = 3,
    amplitude = 2.6,
    depth = 2.4,
    top = "grass",
    subsoil = "dirt",
    rock = "stone",
    rim = "grass",
    trees = 3,
    treeKind = "oak",
    waterfallAt = null,
  } = opts;
  const d = new Draft();
  const heights = new Map<string, number>();
  const R = Math.ceil(radius * 1.35);

  for (let x = -R; x <= R; x++) {
    for (let z = -R; z <= R; z++) {
      const h = domeHeight(x, z, radius, amplitude, seed);
      if (h === null) continue;
      heights.set(`${x},${z}`, h);
      d.set(x, h, z, top);
      d.set(x, h - 1, z, subsoil);
      // transition face
      d.set(x, h - 2, z, subsoil);
    }
  }

  // keel — layered, tapered underside from the rim inward
  const maxDown = Math.round(radius * depth);
  for (const [key, h] of heights) {
    const [x, z] = key.split(",").map(Number);
    const dist = Math.hypot(x, z) / radius;
    const down = Math.round((1 - dist) * maxDown + hash3(x, 1, z) * 2.2);
    for (let i = 1; i <= down; i++) {
      const y = h - 2 - i;
      const t = i / Math.max(1, down);
      if (t > 0.45 + hash3(x, i, z) * 0.5) break;
      d.set(x, y, z, i > 2 ? rock : subsoil, false);
    }
  }

  // Rim rocks and a few overhanging grass tufts on the edge
  for (let a = 0; a < Math.PI * 2; a += 0.18) {
    const x = Math.round(Math.cos(a) * (radius + 0.4));
    const z = Math.round(Math.sin(a) * (radius + 0.4));
    if (hash2(x, z) > 0.74) {
      const h = heights.get(`${Math.round(Math.cos(a) * (radius - 0.6))},${Math.round(Math.sin(a) * (radius - 0.6))}`);
      if (h !== undefined) d.set(x, h, z, rim, false);
    }
  }

  // Trees on the high plateau, with spacing
  if (treeKind !== "none" && trees > 0) {
    const placed: [number, number][] = [];
    for (let i = 0; i < trees * 10 && placed.length < trees; i++) {
      const a = hash2(i, seed * 5) * Math.PI * 2;
      const r = radius * 0.15 + hash2(seed, i) * radius * 0.5;
      const x = Math.round(Math.cos(a) * r);
      const z = Math.round(Math.sin(a) * r);
      const h = heights.get(`${x},${z}`);
      if (h === undefined) continue;
      if (placed.some(([px, pz]) => Math.hypot(px - x, pz - z) < 2.8)) continue;
      if (h < 0) continue;
      placed.push([x, z]);
      tree(d, x, h + 1, z, treeKind === "cherry" ? "cherry" : "oak");
    }
  }

  // Carve waterfall notch in the rim
  if (waterfallAt) {
    const [wx, wz] = waterfallAt;
    for (let y = -1; y <= 2; y++) {
      for (let i = 0; i < 2; i++) {
        d.set(wx + i, y, wz, "glass", true);
      }
    }
  }

  return d.blocks();
}

/** A low, wide "shelf" of blocks — used for clouds and distant plateaus. */
export function plateau(width: number, depth: number, seed: number): VoxelBlock[] {
  const d = new Draft();
  for (let x = -width; x <= width; x++) {
    for (let z = -depth; z <= depth; z++) {
      const e = Math.hypot(x / width, z / depth);
      if (e > 1) continue;
      const h = Math.round((1 - e) * 2 + hash2(x + seed, z) * 0.6);
      for (let y = 0; y <= h; y++) d.set(x, y, z, y === h ? "grass" : "dirt");
      if (h > 0) d.set(x, -1, z, "stone");
    }
  }
  return d.blocks();
}

export { smoothstep };
