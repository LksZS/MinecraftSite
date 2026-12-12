import type { BlockType } from "@/lib/data/blocks";
import type { VoxelBlock } from "./Build";
import { sculptedIsland } from "./islands";
import { hash2, hash3 } from "@/lib/utils";

/** Scene-level compositions for the five biomes. */

class Draft {
  map = new Map<string, { x: number; y: number; z: number; type: BlockType }>();
  set(x: number, y: number, z: number, type: BlockType, overwrite = true) {
    const k = `${x},${y},${z}`;
    if (!overwrite && this.map.has(k)) return;
    this.map.set(k, { x, y, z, type });
  }
  box(x: number, y: number, z: number, w: number, h: number, d: number, type: BlockType) {
    for (let i = 0; i < w; i++)
      for (let j = 0; j < h; j++)
        for (let k = 0; k < d; k++) this.set(x + i, y + j, z + k, type);
  }
  add(blocks: VoxelBlock[]) {
    blocks.forEach((b) => this.set(b.x, b.y, b.z, b.type));
  }
  blocks() {
    return [...this.map.values()];
  }
}

function cone(
  d: Draft,
  cx: number,
  cz: number,
  radius: number,
  height: number,
  core: BlockType,
  cap: BlockType,
  capDepth = 2,
) {
  for (let y = 0; y <= height; y++) {
    const t = y / height;
    const r = Math.round(radius * Math.pow(1 - t, 0.85));
    for (let x = -r; x <= r; x++)
      for (let z = -r; z <= r; z++) {
        if (Math.hypot(x, z) > r) continue;
        const type = y > height - capDepth ? cap : core;
        d.set(cx + x, y, cz + z, type, false);
      }
  }
  // jagged vertex
  d.set(cx, height + 1, cz, cap);
}

function cabin(d: Draft, x: number, y: number, z: number) {
  // hollow timber walls with a gabled roof
  for (let i = 0; i < 4; i++)
    for (let k = 0; k < 4; k++)
      for (let j = 0; j < 3; j++) {
        const edge = i === 0 || i === 3 || k === 0 || k === 3;
        if (edge) d.set(x + i, y + j, z + k, "wood");
      }
  // gabled roof along z
  for (let i = 0; i <= 3; i++) {
    const inset = Math.min(i, 3 - i);
    for (let k = -1; k <= 4; k++) d.set(x + i, y + 3 + inset, z + k, "obsidian");
  }
  // windows and door
  d.set(x + 1, y + 1, z + 3, "glass");
  d.set(x + 2, y + 1, z + 3, "glass");
  d.set(x + 1, y, z + 3, "wood");
  d.set(x + 2, y, z + 3, "wood");
  d.set(x + 3, y + 1, z + 1, "glass");
  // chimney + lantern
  d.set(x + 3, y + 4, z, "stone");
  d.set(x + 3, y + 5, z, "stone");
  d.set(x, y + 1, z + 4, "diamond");
  d.set(x + 3, y + 1, z - 1, "diamond");
}

export function overworldScene(): VoxelBlock[] {
  const d = new Draft();
  // main island, asymmetric, with a mountain at the back
  d.add(
    sculptedIsland({
      radius: 8.5,
      seed: 4,
      amplitude: 3.4,
      depth: 2.4,
      trees: 5,
      waterfallAt: [4, 4],
    }),
  );
  cone(d, -3, -5, 3.6, 6, "stone", "snow", 2);
  cone(d, -7, -3, 2.2, 4, "stone", "snow", 1);
  d.add(offsetIsland(17, [11, 1.6, -3], 3.4, 2));
  d.add(offsetIsland(28, [-12, 3.2, 4], 2.6, 1));
  cabin(d, -1, 3, 2);
  return d.blocks();
}

function offsetIsland(seed: number, pos: [number, number, number], radius: number, trees: number): VoxelBlock[] {
  const base = sculptedIsland({ radius, seed, amplitude: 1.9, depth: 1.7, trees, treeKind: "oak" });
  return base.map((b) => ({ ...b, x: b.x + Math.round(pos[0]), y: b.y + Math.round(pos[1]), z: b.z + Math.round(pos[2]) }));
}

export function cherryScene(): VoxelBlock[] {
  const d = new Draft();
  d.add(
    sculptedIsland({
      radius: 8,
      seed: 11,
      amplitude: 3,
      depth: 2.3,
      trees: 6,
      treeKind: "cherry",
    }),
  );
  d.add(offsetCherry(7, [10, 2, -2], 3.6));
  d.add(offsetCherry(15, [-11, 4.5, 3], 2.8));
  // torii arch
  d.box(-1, 5, -3, 1, 4, 1, "cherry");
  d.box(2, 5, -3, 1, 4, 1, "cherry");
  d.box(-2, 9, -3, 5, 1, 1, "obsidian");
  d.box(-2, 6, -3, 4, 1, 1, "cherry");
  // lanterns
  d.box(4, 3, 4, 1, 2, 1, "wood");
  d.set(4, 5, 4, "diamond");
  d.box(-6, 4, 2, 1, 2, 1, "wood");
  d.set(-6, 6, 2, "diamond");
  return d.blocks();
}

function offsetCherry(seed: number, pos: [number, number, number], radius: number): VoxelBlock[] {
  const base = sculptedIsland({ radius, seed, amplitude: 2, depth: 1.9, trees: 2, treeKind: "cherry" });
  return base.map((b) => ({ ...b, x: b.x + Math.round(pos[0]), y: b.y + Math.round(pos[1]), z: b.z + Math.round(pos[2]) }));
}

export function desertScene(): VoxelBlock[] {
  const d = new Draft();
  d.add(
    sculptedIsland({
      radius: 9.5,
      seed: 21,
      amplitude: 2.6,
      depth: 2.6,
      trees: 0,
      top: "sand",
      subsoil: "sand",
      rock: "stone",
      rim: "sand",
    }),
  );
  // stepped temple
  const base = 3;
  for (let s = 0; s < 4; s++) {
    const w = 7 - s * 2;
    d.box(-3 - Math.floor(w / 2) + 1, base + s, -6, w, 1, w, "sand");
  }
  d.set(-2, base + 4, -3, "lava");
  d.set(-2, base + 5, -3, "lava");
  // pillars
  const pillars: [number, number][] = [
    [5, 2],
    [6, 7],
    [-6, 6],
  ];
  pillars.forEach(([x, z]) => {
    d.box(x, 2, z, 1, 3, 1, "sand");
    d.set(x, 5, z, "sand");
  });
  // dead trees
  d.box(2, 2, 5, 1, 3, 1, "wood");
  d.set(3, 4, 5, "wood");
  d.set(2, 5, 5, "wood");
  d.add(offsetIsland(33, [12, 3, -6], 3.2, 0));
  return d.blocks();
}

export function netherScene(): VoxelBlock[] {
  const d = new Draft();
  // obsidian platforms instead of a floating island
  for (let x = -9; x <= 9; x++) {
    for (let z = -9; z <= 9; z++) {
      const dist = Math.hypot(x, z);
      if (dist > 9) continue;
      if (hash3(x, 1, z) > 0.35) d.set(x, 0, z, dist > 7.6 ? "stone" : "obsidian");
      d.set(x, -1, z, "obsidian");
    }
  }
  const tower = (x: number, z: number, h: number) => {
    d.box(x - 1, 0, z - 1, 3, h, 3, "obsidian");
    d.box(x - 2, h, z - 2, 5, 1, 5, "stone");
    for (let dx = -2; dx <= 2; dx += 2) d.set(x + dx, h + 1, z + 2, "lava");
    d.set(x, h + 1, z, "lava");
    d.set(x, h + 2, z, "diamond");
  };
  tower(-6, -3, 8);
  tower(6, 2, 11);
  tower(0, -8, 6);
  // bridge
  for (let x = -5; x <= 5; x++) {
    d.box(x, 7, -3, 1, 1, 4, "obsidian");
    if (x % 3 === 0) d.set(x, 6, -3, "obsidian");
  }
  // basalt spires
  for (let i = 0; i < 14; i++) {
    const a = hash2(i, 5) * Math.PI * 2;
    const r = 4 + hash2(i, 9) * 8;
    const x = Math.round(Math.cos(a) * r);
    const z = Math.round(Math.sin(a) * r);
    const h = 2 + Math.floor(hash2(i, 3) * 6);
    d.box(x, 0, z, 1, h, 1, "obsidian");
    if (h > 5) d.set(x, h, z, "lava");
  }
  return d.blocks();
}

export function endScene(): VoxelBlock[] {
  const d = new Draft();
  const islet = (cx: number, cy: number, cz: number, r: number) => {
    for (let x = -r; x <= r; x++)
      for (let z = -r; z <= r; z++) {
        const dist = Math.hypot(x, z);
        if (dist > r) continue;
        const edge = dist > r - 1 && hash2(cx + x, cz + z) > 0.5;
        if (edge) continue;
        d.set(cx + x, cy, cz + z, "stone");
        if (dist < r - 1) d.set(cx + x, cy - 1, cz + z, "stone");
        if (dist < r - 2) d.set(cx + x, cy - 2, cz + z, "obsidian");
        if (dist < r - 3) d.set(cx + x, cy - 3, cz + z, "obsidian");
      }
  };
  islet(0, 2, 0, 7);
  islet(-11, 6, -7, 3);
  islet(10, 0, 6, 4);
  islet(-8, -4, 8, 2);
  islet(9, 9, -8, 2);
  // obsidian pillars
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    const x = Math.round(Math.cos(a) * 10);
    const z = Math.round(Math.sin(a) * 10);
    const h = 8 + i;
    d.box(x, 0, z, 1, h, 1, "obsidian");
    d.set(x, h, z, "diamond");
  }
  // central altar
  d.box(-1, 3, -1, 3, 1, 3, "obsidian");
  d.set(0, 4, 0, "diamond");
  d.set(0, 5, 0, "glass");
  return d.blocks();
}
