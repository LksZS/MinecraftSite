import type { BlockType } from "@/lib/data/blocks";
import type { VoxelBlock } from "./Build";
import { hash2, hash3 } from "@/lib/utils";

/**
 * Deterministic procedural generators. Every world in the experience is built
 * from these functions at runtime — no external 3D assets.
 */

const idx = (x: number, y: number, z: number) => `${x}|${y}|${z}`;

class VoxelDraft {
  map = new Map<string, VoxelBlock>();
  set(x: number, y: number, z: number, type: BlockType, overwrite = true) {
    const k = idx(x, y, z);
    if (!overwrite && this.map.has(k)) return;
    this.map.set(k, { x, y, z, type });
  }
  has(x: number, y: number, z: number) {
    return this.map.has(idx(x, y, z));
  }
  fillBox(x0: number, y0: number, z0: number, w: number, h: number, d: number, type: BlockType) {
    for (let x = x0; x < x0 + w; x++)
      for (let y = y0; y < y0 + h; y++)
        for (let z = z0; z < z0 + d; z++) this.set(x, y, z, type);
  }
  blocks(): VoxelBlock[] {
    return [...this.map.values()];
  }
}

/* ─────────────────────────── shared helpers ─────────────────────────── */

function oakTree(d: VoxelDraft, x: number, y: number, z: number, height = 4, leaf: BlockType = "leaves") {
  const trunkH = height + Math.floor(hash2(x, z) * 2);
  for (let i = 0; i < trunkH; i++) d.set(x, y + i, z, "wood");
  const top = y + trunkH;
  // canopy: layered cross blobs
  for (let ly = -2; ly <= 1; ly++) {
    const r = ly === 1 ? 0 : ly === 0 ? 1 : 2;
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        if (Math.abs(dx) === r && Math.abs(dz) === r) continue;
        if (r === 2 && Math.abs(dx) + Math.abs(dz) > 3) continue;
        d.set(x + dx, top + ly, z + dz, leaf, false);
      }
    }
  }
  // crown
  d.set(x, top + 1, z, leaf, false);
}

function cherryTree(d: VoxelDraft, x: number, y: number, z: number, height = 5) {
  oakTree(d, x, y, z, height, "cherry");
  // extra blossom skirt
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    d.set(x + Math.round(Math.cos(a) * 3), y + height, z + Math.round(Math.sin(a) * 3), "cherry", false);
  }
}

/** Irregular top surface height for a disc island, with terraced steps. */
function islandHeight(x: number, z: number, radius: number, amplitude = 2, seed = 1) {
  const d = Math.hypot(x, z) / radius;
  if (d > 1) return -999;
  const n =
    Math.sin(x * 0.55 + seed) * 0.5 +
    Math.cos(z * 0.47 - seed * 1.3) * 0.5 +
    Math.sin((x + z) * 0.22) * 0.8;
  const rim = Math.pow(d, 3) * 4;
  return Math.round(n * amplitude - rim);
}

export interface IslandOptions {
  radius?: number;
  seed?: number;
  top?: BlockType;
  subsoil?: BlockType;
  rock?: BlockType;
  trees?: number;
  treeKind?: "oak" | "cherry" | "none";
  water?: boolean;
  amplitude?: number;
  depth?: number;
  jagged?: boolean;
}

/** A floating voxel island with a tapered, jagged underside. */
export function floatingIsland(opts: IslandOptions = {}): VoxelBlock[] {
  const {
    radius = 9,
    seed = 1,
    top = "grass",
    subsoil = "dirt",
    rock = "stone",
    trees = 5,
    treeKind = "oak",
    water = true,
    amplitude = 2,
    depth = 1.4,
    jagged = true,
  } = opts;
  const d = new VoxelDraft();
  const heightMap = new Map<string, number>();

  for (let x = -radius; x <= radius; x++) {
    for (let z = -radius; z <= radius; z++) {
      const h = islandHeight(x, z, radius, amplitude, seed);
      if (h === -999) continue;
      heightMap.set(idx(x, 0, z), h);
      d.set(x, h, z, top);
      d.set(x, h - 1, z, subsoil);
      if (h > -1) d.set(x, h - 2, z, subsoil);
    }
  }

  // Underside cone — each level in, radius shrinks, with jitter for a rocky silhouette.
  const maxDepth = Math.round(radius * depth);
  for (let y = -3; y > -maxDepth; y--) {
    const t = (-y - 2) / maxDepth;
    const rr = radius * Math.pow(1 - t, 1.25);
    for (let x = -radius; x <= radius; x++) {
      for (let z = -radius; z <= radius; z++) {
        const dist = Math.hypot(x, z);
        if (dist > rr) continue;
        const hedge = jagged ? hash3(x, y, z) : 0.9;
        if (hedge < t * 0.55) continue;
        if (!d.has(x, y + 1, z) && dist > rr - 1.2 && hedge < 0.35) continue;
        d.set(x, y, z, rock, false);
      }
    }
  }
  // Hanging crystals/stalactites
  if (jagged) {
    for (let i = 0; i < Math.floor(radius * 1.2); i++) {
      const a = hash2(i, seed) * Math.PI * 2;
      const r = radius * 0.25 + hash2(seed, i) * radius * 0.45;
      let y = -Math.round(maxDepth * 0.55);
      const len = 2 + Math.floor(hash2(i * 3, seed) * 5);
      for (let k = 0; k < len; k++) {
        if (!d.has(Math.round(Math.cos(a) * r), y + k + 1, Math.round(Math.sin(a) * r))) break;
        d.set(Math.round(Math.cos(a) * r), y - k, Math.round(Math.sin(a) * r), k === len - 1 ? "diamond" : rock, false);
      }
    }
  }

  // Water pool carved into a low corner
  if (water) {
    let best: { x: number; z: number; h: number } | null = null;
    for (const [k, h] of heightMap) {
      const [x, , z] = k.split("|").map(Number);
      if (Math.hypot(x, z) > radius * 0.55) continue;
      if (!best || h < best.h) best = { x, z, h };
    }
    if (best) {
      for (let dx = -2; dx <= 2; dx++) {
        for (let dz = -2; dz <= 2; dz++) {
          if (Math.abs(dx) + Math.abs(dz) > 2) continue;
          const key = idx(best.x + dx, 0, best.z + dz);
          const h = heightMap.get(key);
          if (h === undefined) continue;
          if (h <= best.h + 1) {
            d.map.delete(idx(best.x + dx, h, best.z + dz));
            d.set(best.x + dx, h, best.z + dz, "glass");
          }
        }
      }
    }
  }

  // Trees placed with spacing on the upper plateau
  if (treeKind !== "none" && trees > 0) {
    const placed: [number, number][] = [];
    for (let i = 0; i < trees * 6 && placed.length < trees; i++) {
      const a = hash2(i, seed * 7) * Math.PI * 2;
      const r = radius * 0.18 + hash2(seed * 3, i) * radius * 0.58;
      const x = Math.round(Math.cos(a) * r);
      const z = Math.round(Math.sin(a) * r);
      const k = idx(x, 0, z);
      if (!heightMap.has(k)) continue;
      if (placed.some(([px, pz]) => Math.hypot(px - x, pz - z) < 2.6)) continue;
      const h = heightMap.get(k)!;
      if (h > 2) placed.push([x, z]), treeKind === "cherry" ? cherryTree(d, x, h + 1, z) : oakTree(d, x, h + 1, z);
    }
  }

  return d.blocks();
}

/* ─────────────────────────── biome scenes ─────────────────────────── */

export function overworldScene(): VoxelBlock[] {
  const d = new VoxelDraft();
  const island = floatingIsland({ radius: 10, seed: 3, trees: 6, water: true, amplitude: 2.2 });
  island.forEach((b) => d.map.set(idx(b.x, b.y, b.z), b));

  // Stone mountain ridge at the back
  for (let x = -8; x <= 6; x++) {
    const h = Math.max(0, Math.round(5 * Math.sin((x + 8) * 0.35) + 3));
    for (let y = 3; y < 3 + h; y++) {
      d.set(x, y, -6, y > 3 + h - 2 ? "snow" : "stone");
      if (x % 2 === 0) d.set(x, y, -7, y > 3 + h - 2 ? "snow" : "stone");
    }
  }
  // Small cabin
  d.fillBox(3, 3, 3, 3, 2, 3, "wood");
  d.fillBox(3, 5, 3, 3, 1, 3, "wood");
  d.set(4, 6, 4, "wood");
  d.set(4, 4, 5, "glass", false);
  d.set(4, 3, 4, "obsidian");
  d.set(2, 4, 4, "glass");
  return d.blocks();
}

export function cherryScene(): VoxelBlock[] {
  const d = new VoxelDraft();
  const island = floatingIsland({
    radius: 10,
    seed: 11,
    trees: 7,
    treeKind: "cherry",
    water: true,
    amplitude: 2,
    top: "grass",
  });
  island.forEach((b) => d.map.set(idx(b.x, b.y, b.z), b));
  // Torii-like arch
  d.fillBox(-1, 3, -3, 1, 4, 1, "cherry");
  d.fillBox(1, 3, -3, 1, 4, 1, "cherry");
  d.fillBox(-2, 6, -3, 5, 1, 1, "obsidian");
  d.fillBox(-2, 3, -3, 3, 1, 1, "cherry");
  return d.blocks();
}

export function desertScene(): VoxelBlock[] {
  const d = new VoxelDraft();
  const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
  for (let x = -12; x <= 12; x++) {
    for (let z = -12; z <= 12; z++) {
      const r = Math.hypot(x, z);
      if (r > 12) continue;
      const h = Math.round(Math.sin(x * 0.35) * 1.5 + Math.cos(z * 0.28) * 1.5 - Math.pow(r / 12, 3) * 4);
      d.set(x, h, z, "sand");
      d.set(x, h - 1, z, "sand");
      d.set(x, h - 2, z, "stone");
      if (h < -1) d.set(x, h - 3, z, "stone", false);
    }
  }
  // Stepped temple
  const base = 2;
  for (let step = 0; step < 4; step++) {
    const w = 7 - step * 2;
    d.fillBox(base - Math.floor(w / 2), 2 + step, -5 - Math.floor(w / 2), w, 1, w, "sand");
  }
  d.fillBox(0, 6, -7, 1, 1, 1, "lava");
  // Pillars
  for (const [px, pz] of [
    [5, 2],
    [5, 6],
    [-3, 8],
  ] as const) {
    d.fillBox(px, 1, pz, 1, 3, 1, "sand");
    d.set(px, 4, pz, "sand");
  }
  void clamp;
  return d.blocks();
}

export function netherScene(): VoxelBlock[] {
  const d = new VoxelDraft();
  // Lava sea
  for (let x = -13; x <= 13; x++) {
    for (let z = -13; z <= 13; z++) {
      if (Math.hypot(x, z) > 13) continue;
      d.set(x, -2, z, "lava");
      if (hash2(x, z) > 0.9) d.set(x, -1, z, "obsidian");
    }
  }
  // Obsidian fortress towers
  const tower = (x: number, z: number, h: number) => {
    d.fillBox(x - 1, 0, z - 1, 3, h, 3, "obsidian");
    d.fillBox(x - 2, h, z - 2, 5, 1, 5, "obsidian");
    for (let dx = -2; dx <= 2; dx += 2) d.set(x + dx, h - 1, z + 2, "lava");
    d.set(x, h + 1, z, "lava");
  };
  tower(-7, -4, 8);
  tower(6, 3, 11);
  tower(1, -9, 6);
  // Bridge
  for (let x = -6; x <= 5; x++) {
    d.fillBox(x, 6, -4, 1, 1, 3, "obsidian");
    if (x % 3 === 0) d.fillBox(x, 5, -4, 1, 1, 1, "obsidian");
  }
  // Basalt spires
  for (let i = 0; i < 12; i++) {
    const a = hash2(i, 5) * Math.PI * 2;
    const r = 4 + hash2(i, 9) * 8;
    const x = Math.round(Math.cos(a) * r);
    const z = Math.round(Math.sin(a) * r);
    const h = 2 + Math.floor(hash2(i, 3) * 6);
    d.fillBox(x, -1, z, 1, h, 1, "obsidian");
  }
  return d.blocks();
}

export function endScene(): VoxelBlock[] {
  const d = new VoxelDraft();
  const islet = (cx: number, cy: number, cz: number, r: number) => {
    for (let x = -r; x <= r; x++)
      for (let z = -r; z <= r; z++) {
        const dist = Math.hypot(x, z);
        if (dist > r) continue;
        const jag = hash2(cx + x, cz + z) > 0.85;
        d.set(cx + x, cy, cz + z, "stone", !jag);
        if (dist < r - 1) d.set(cx + x, cy - 1, cz + z, "obsidian", false);
        if (dist < r - 2) d.set(cx + x, cy - 2, cz + z, "stone", false);
      }
  };
  islet(0, 0, 0, 6);
  islet(-9, 3, -6, 3);
  islet(8, -2, 5, 4);
  islet(-7, -4, 7, 2);
  islet(7, 6, -7, 2);
  // Obsidian pillars
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const x = Math.round(Math.cos(a) * 9);
    const z = Math.round(Math.sin(a) * 9);
    const h = 7 + i;
    d.fillBox(x, 0, z, 1, h, 1, "obsidian");
    d.set(x, h, z, "diamond");
  }
  return d.blocks();
}

/* ─────────────────────────── prop builders ─────────────────────────── */

export function voxelCloud(seed: number, scale = 1): VoxelBlock[] {
  const d = new VoxelDraft();
  const w = Math.round((5 + hash2(seed, 1) * 5) * scale);
  const dep = Math.round((2 + hash2(seed, 2) * 3) * scale);
  for (let x = -w; x <= w; x++) {
    for (let z = -dep; z <= dep; z++) {
      const el = Math.sqrt((x / w) ** 2 + (z / dep) ** 2);
      if (el > 1) continue;
      if (hash2(x + seed, z) < 0.12) continue;
      d.set(x, 0, z, "snow");
      if (el < 0.55) d.set(x, 1, z, "snow");
    }
  }
  return d.blocks();
}

export function miniTree(x: number, y: number, z: number, kind: "oak" | "cherry" = "oak"): VoxelBlock[] {
  const d = new VoxelDraft();
  if (kind === "cherry") cherryTree(d, x, y, z, 3);
  else oakTree(d, x, y, z, 3);
  return d.blocks();
}
