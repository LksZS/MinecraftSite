import * as THREE from "three";
import { BLOCKS, type BlockType } from "@/lib/data/blocks";
import { hash2 } from "@/lib/utils";

/**
 * BLOCK TEXTURES — faithful 16×16 pixel art, authored in code.
 *
 * These are original textures drawn to match Minecraft's *canonical palette
 * and face grammar* (grass top / dirt side with an irregular green fringe,
 * four horizontal oak planks, diamond clusters embedded in stone, etc.).
 * No Mojang image files are used.
 *
 * TEXTURE PACK HOOK
 * ------------------
 * Drop real 16×16 (or any square) PNGs into
 *   /public/textures/blocks/<type>_top.png
 *   /public/textures/blocks/<type>_side.png
 *   /public/textures/blocks/<type>_bottom.png
 * and `loadTexturePack()` swaps them in for the procedural art at runtime —
 * no code changes. Missing files silently fall back to the authored pixels,
 * so a partial pack (say, only grass + stone) works fine.
 */

const SIZE = 16;
const ATLAS_COLS = 3; // side | top | bottom
const faceCache = new Map<string, THREE.Texture>();
const atlasCache = new Map<string, THREE.Texture>();
const materialCache = new Map<BlockType, THREE.Material[]>();
const iconCache = new Map<BlockType, string>();
/** Types with at least one user-supplied face — those atlases get rebuilt. */
const externalFaces = new Set<BlockType>();
let packLoaded = false;
let packVersion = 0;
const packListeners = new Set<() => void>();

type Px = (x: number, y: number) => string | null;

/* ── canonical palettes ─────────────────────────────────────────── */

const P = {
  grassTop: ["#79C05A", "#74B75F", "#82C46F", "#6CAF57", "#8FD07A"],
  grassSideDirt: ["#866043", "#79553A", "#96704F", "#6F4E36"],
  dirt: ["#866043", "#79553A", "#96704F", "#6F4E36", "#9C7552"],
  stone: ["#7F7F7F", "#757575", "#8A8A8A", "#6E6E6E", "#919191"],
  planks: ["#B08A57", "#A9834F", "#C29A62", "#96733F", "#6B4F2A"],
  /** oak log bark + end grain */
  bark: ["#6B4F2A", "#7C5C33", "#4E3A20", "#8A6A3E"],
  woodTop: ["#C29A62", "#B08A57", "#D0AC74"],
  sand: ["#DBCF9E", "#D5C893", "#E4D9AB", "#CDBF88"],
  diamond: ["#5DE0D6", "#4FD6CB", "#7BEFE6", "#3FB9B0", "#A8FBF4"],
  obsidian: ["#1B1226", "#241833", "#2E2040", "#4B3A66", "#120C1C"],
  leaves: ["#4A8C2A", "#5FA83A", "#3A6E20", "#54992F", "#2F5C1A"],
  cherry: ["#F2A9C0", "#E893B0", "#FBC2D3", "#DE86A6"],
  lava: ["#F2740C", "#FF9A2E", "#C24A05", "#FFD166", "#E85E05"],
  snow: ["#F2FAFF", "#E4F2FA", "#FFFFFF", "#D8E9F5"],
  glass: ["#C8E7EF", "#FFFFFF"],
};

const pick = (arr: string[], n: number) => arr[Math.min(arr.length - 1, Math.floor(n * arr.length))];
const n2 = (x: number, y: number, seed: number) => hash2(x + seed * 13.7, y + seed * 7.3);

/** speckled organic fill: clustered noise, the way vanilla ore/stone reads */
function speckle(x: number, y: number, seed: number, pal: string[], cell = 3) {
  const c = n2(Math.floor(x / cell), Math.floor(y / cell), seed);
  const f = n2(x, y, seed + 5);
  const v = c * 0.68 + f * 0.32;
  return pick(pal, v);
}

function paintTop(type: BlockType): Px {
  const s = type.charCodeAt(0) + type.length * 7;
  switch (type) {
    case "grass":
      return (x, y) => {
        const v = n2(x, y, s);
        if (v > 0.94) return P.grassTop[4];
        return pick(P.grassTop, n2(Math.floor(x / 2), Math.floor(y / 2), s) * 0.7 + v * 0.3);
      };
    case "leaves":
      return (x, y) => {
        const v = n2(x, y, s);
        if (v < 0.1) return null; // canopy holes
        if (v > 0.9) return P.leaves[1];
        return pick(P.leaves, n2(Math.floor(x / 2), Math.floor(y / 2), s) * 0.6 + v * 0.4);
      };
    case "wood": {
      // end-grain: bark rim, then uneven concentric growth rings
      return (x, y) => {
        const dx = x - 7.5;
        const dy = y - 7.5;
        const r = Math.sqrt(dx * dx + dy * dy * 1.08) + n2(x, y, s) * 0.55;
        if (r > 6.9) return P.bark[2];
        if (r > 6.0) return P.bark[0];
        const ring = Math.floor(r * 1.15) % 3;
        return ring === 0 ? P.woodTop[1] : ring === 1 ? P.woodTop[0] : P.woodTop[2];
      };
    }
    case "diamond":
      return (x, y) => {
        const d = Math.hypot(x - 7.5, y - 7.5);
        if (d < 2.4) return d < 1.2 ? P.diamond[4] : P.diamond[0];
        return speckle(x, y, s, P.stone, 3);
      };
    case "lava":
      return (x, y) => {
        const c = n2(Math.floor(x / 3), Math.floor(y / 3), s);
        if (c > 0.72) return P.lava[3];
        return pick([P.lava[0], P.lava[1], P.lava[4], P.lava[2]], n2(x, y, s));
      };
    case "glass":
      return (x, y) => {
        if (x === 0 || y === 0 || x === SIZE - 1 || y === SIZE - 1) return P.glass[0];
        if (x === y || x === y + 1) return "rgba(255,255,255,0.30)";
        return "rgba(200,231,239,0.10)";
      };
    case "obsidian":
      return (x, y) => speckle(x, y, s, P.obsidian, 2);
    case "sand":
      return (x, y) => speckle(x, y, s, P.sand, 2);
    case "stone":
      return (x, y) => speckle(x, y, s, P.stone, 3);
    case "snow":
      return (x, y) => (n2(x, y, s) > 0.9 ? P.snow[3] : pick(P.snow, n2(x, y, s + 2)));
    case "cherry":
      return (x, y) => (n2(x, y, s) < 0.12 ? null : speckle(x, y, s, P.cherry, 2));
    case "dirt":
    default:
      return (x, y) => speckle(x, y, s, P.dirt, 2);
  }
}

function paintSide(type: BlockType, variant: "side" | "bottom"): Px {
  const s = type.charCodeAt(0) + type.length * 7 + (variant === "bottom" ? 91 : 0);
  switch (type) {
    case "grass": {
      if (variant === "bottom") return (x, y) => speckle(x, y, s, P.dirt, 2);
      return (x, y) => {
        // irregular green overhang on top of a dirt face
        const fringe = 3 + Math.floor(n2(x, 0, s) * 3);
        if (y < fringe) {
          const shade = y === fringe - 1 ? 0.55 : 0.75;
          return pick(P.grassTop, n2(x, y, s + 3) * shade);
        }
        if (y === fringe) return P.dirt[3];
        return speckle(x, y, s, P.grassSideDirt, 2);
      };
    }
    case "glass":
      return (x, y) => {
        if (x === 0 || y === 0 || x === SIZE - 1 || y === SIZE - 1) return P.glass[0];
        if ((x + y) % 11 === 0) return "rgba(255,255,255,0.34)";
        return "rgba(200,231,239,0.10)";
      };
    case "leaves":
      return (x, y) => {
        const v = n2(x, y, s);
        if (v < 0.11) return null;
        return pick(P.leaves, n2(Math.floor(x / 2), Math.floor(y / 2), s) * 0.6 + v * 0.4);
      };
    case "cherry":
      return (x, y) => (n2(x, y, s) < 0.13 ? null : speckle(x, y, s, P.cherry, 2));
    case "wood": {
      // bark: vertical grooves, slightly wavy, dark seams every 4–5 columns
      const groove = (x: number) => Math.floor((x + n2(x, 0, s + 11) * 1.6) / 1) % 5;
      return (x, y) => {
        const g = groove(x);
        if (g === 0) return P.bark[2];
        const v = n2(x * 2, Math.floor(y / 5), s);
        if (v > 0.86) return P.bark[1];
        return v > 0.5 ? P.bark[0] : P.bark[3];
      };
    }
    case "diamond":
      return (x, y) => {
        // 3 embedded gem clusters, stone base
        const clusters = [
          [3.5, 4.5],
          [11, 3],
          [7, 11],
          [12.5, 12],
        ];
        for (const [cx, cy] of clusters) {
          const d = Math.hypot(x - cx, y - cy);
          if (d < 1.1) return P.diamond[4];
          if (d < 2.1) return d < 1.7 ? P.diamond[0] : P.diamond[3];
        }
        return speckle(x, y, s, P.stone, 3);
      };
    case "lava":
    case "snow":
    case "sand":
    case "stone":
    case "obsidian":
    case "dirt":
    default:
      if (type === "obsidian") return (x, y) => speckle(x, y, s, P.obsidian, 2);
      if (type === "sand") return (x, y) => speckle(x, y, s, P.sand, 2);
      if (type === "stone") return (x, y) => speckle(x, y, s, P.stone, 3);
      if (type === "lava") return (x, y) => pick([P.lava[0], P.lava[1], P.lava[4], P.lava[2]], n2(x, y, s));
      if (type === "snow") return (x, y) => (n2(x, y, s) > 0.92 ? P.snow[3] : pick(P.snow, n2(x, y, s)));
      return (x, y) => speckle(x, y, s, P.dirt, 2);
  }
}

/** Draws one 16×16 face into an existing canvas context at (ox, oy). */
function paintFace(ctx: CanvasRenderingContext2D, type: BlockType, which: "side" | "top" | "bottom", ox: number, oy: number) {
  const painter = which === "top" ? paintTop(type) : paintSide(type, which);
  const alpha = type === "glass" || type === "leaves" || type === "cherry";
  if (!alpha) {
    ctx.fillStyle = "#000";
    ctx.fillRect(ox, oy, SIZE, SIZE);
  } else {
    ctx.clearRect(ox, oy, SIZE, SIZE);
  }
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const c = painter(x, y);
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(ox + x, oy + y, 1, 1);
    }
  }
  // per-face grime: a few darker pixels for depth, never a full gradient
  const seed = type.charCodeAt(1) + which.length * 17;
  for (let i = 0; i < 9; i++) {
    const px = Math.floor(hash2(i, seed) * SIZE);
    const py = Math.floor(hash2(i + 40, seed) * SIZE);
    ctx.fillStyle = "rgba(0,0,0,0.09)";
    ctx.fillRect(ox + px, oy + py, 1, 1);
  }
}

function texFromCanvas(canvas: HTMLCanvasElement) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

/** Types that ship a texture pack PNG. */
const PACK_TYPES: BlockType[] = ["grass", "dirt", "stone", "wood", "leaves", "sand", "diamond", "obsidian", "glass", "cherry", "lava", "snow"];

function probeImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/**
 * Looks for /textures/blocks/<type>_{top,side,bottom}.png and, for every file
 * that exists, replaces the procedural face. Safe to call more than once.
 */
export async function loadTexturePack(): Promise<boolean> {
  if (packLoaded || typeof document === "undefined") return false;
  packLoaded = true;

  // A manifest keeps a fresh checkout from firing 36 doomed requests.
  let types: BlockType[] = [];
  try {
    const res = await fetch("/textures/blocks/manifest.json", { cache: "no-store" });
    if (!res.ok) return false;
    const json = (await res.json()) as { blocks?: string[] };
    types = (json.blocks ?? []).filter((t): t is BlockType => (PACK_TYPES as string[]).includes(t));
  } catch {
    return false;
  }
  if (!types.length) return false;

  let found = 0;
  await Promise.all(
    types.flatMap((type) =>
      (["top", "side", "bottom"] as const).map(async (which) => {
        const img = await probeImage(`/textures/blocks/${type}_${which}.png`);
        if (!img) return;
        const canvas = document.createElement("canvas");
        canvas.width = SIZE;
        canvas.height = SIZE;
        const ctx = canvas.getContext("2d")!;
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(img, 0, 0, SIZE, SIZE);
        const tex = texFromCanvas(canvas);
        faceCache.set(`${type}:${which}`, tex);
        atlasCache.delete(type);
        materialCache.delete(type);
        iconCache.delete(type);
        externalFaces.add(type);
        found++;
      }),
    ),
  );
  if (found) {
    packVersion += 1;
    packListeners.forEach((cb) => cb());
  }
  return found > 0;
}

/** Counter bumped whenever a texture pack is applied. */
export function getPackVersion() {
  return packVersion;
}

/** Subscribe to pack changes (client-side); returns an unsubscribe. */
export function subscribeTexturePack(cb: () => void) {
  packListeners.add(cb);
  return () => {
    packListeners.delete(cb);
  };
}

/** Types currently fed by a real texture file. */
export function externallyTextured(): BlockType[] {
  return [...externalFaces];
}

/** Per-face textures (used by single-block meshes with a material array). */
export function blockFaceTextures(type: BlockType) {
  return {
    side: blockFaceTexturesRaw(type, "side"),
    top: blockFaceTexturesRaw(type, "top"),
    bottom: blockFaceTexturesRaw(type, "bottom"),
  };
}

function blockFaceTexturesRaw(type: BlockType, which: "side" | "top" | "bottom"): THREE.Texture {
  const key = `${type}:${which}`;
  const hit = faceCache.get(key);
  if (hit) return hit;
  if (typeof document === "undefined") {
    const dummy = new THREE.Texture();
    faceCache.set(key, dummy);
    return dummy;
  }
  const canvas = document.createElement("canvas");
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext("2d")!;
  paintFace(ctx, type, which, 0, 0);
  const tex = texFromCanvas(canvas);
  faceCache.set(key, tex);
  return tex;
}

/** 48×16 atlas: [ side | top | bottom ] for merged builds (1 draw call / type).
 *  Reads from the face cache, so a user texture pack flows through here too. */
export function blockAtlas(type: BlockType): THREE.Texture {
  const hit = atlasCache.get(type);
  if (hit) return hit;
  if (typeof document === "undefined") {
    const dummy = new THREE.Texture();
    atlasCache.set(type, dummy);
    return dummy;
  }
  const canvas = document.createElement("canvas");
  canvas.width = SIZE * ATLAS_COLS;
  canvas.height = SIZE;
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingEnabled = false;
  (["side", "top", "bottom"] as const).forEach((which, col) => {
    const face = blockFaceTexturesRaw(type, which).image as HTMLCanvasElement | undefined;
    if (face) ctx.drawImage(face, col * SIZE, 0);
  });
  const tex = texFromCanvas(canvas);
  atlasCache.set(type, tex);
  return tex;
}

/**
 * Isometric inventory-style icon (64×64, nearest-neighbour) built from the same
 * pixel art as the 3D atlas — this is what the in-game hotbar shows.
 */
export function blockIconDataUrl(type: BlockType): string {
  const hit = iconCache.get(type);
  if (hit) return hit;
  if (typeof document === "undefined") return "";
  const S = 64;
  const canvas = document.createElement("canvas");
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingEnabled = false;

  const atlas = blockAtlas(type) as THREE.CanvasTexture;
  const src = atlas.image as HTMLCanvasElement | undefined;
  if (!src) return "";
  // 16×16 face slices inside the 48×16 atlas
  const faces: { sx: number; poly: [number, number][]; shade: number }[] = [
    { sx: SIZE, poly: [[0, 22], [32, 0], [64, 22], [32, 44]], shade: 1 }, // top
    { sx: 0, poly: [[0, 22], [32, 44], [32, 64], [0, 42]], shade: 0.72 }, // left
    { sx: 0, poly: [[32, 44], [64, 22], [64, 42], [32, 64]], shade: 0.55 }, // right
  ];
  for (const f of faces) {
    const [p0, p1, , p3] = f.poly;
    // affine: unit square -> parallelogram (p0, p1, p3)
    const ux = (p1[0] - p0[0]) / SIZE;
    const uy = (p1[1] - p0[1]) / SIZE;
    const vx = (p3[0] - p0[0]) / SIZE;
    const vy = (p3[1] - p0[1]) / SIZE;
    ctx.save();
    ctx.setTransform(ux, uy, vx, vy, p0[0], p0[1]);
    ctx.drawImage(src, f.sx, 0, SIZE, SIZE, 0, 0, SIZE, SIZE);
    ctx.restore();
    // face shading, clipped to the face polygon
    ctx.save();
    ctx.beginPath();
    f.poly.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    ctx.clip();
    ctx.globalAlpha = 1 - f.shade;
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, S, S);
    ctx.restore();
  }
  const url = canvas.toDataURL("image/png");
  iconCache.set(type, url);
  return url;
}

/** UV column for a face, in atlas space. */
export const ATLAS_U = (col: 0 | 1 | 2): [number, number] => [col / ATLAS_COLS, (col + 1) / ATLAS_COLS];

/** Material set with six faces ordered: +x, -x, +y, -y, +z, -z */
export function blockMaterials(type: BlockType): THREE.Material[] {
  const b = BLOCKS[type];
  const { side, top, bottom } = blockFaceTextures(type);
  const isFoliage = type === "leaves" || type === "cherry";
  const make = (map: THREE.Texture, key: "top" | "side") =>
    new THREE.MeshStandardMaterial({
      map,
      color: new THREE.Color("#ffffff"),
      roughness: b.roughness,
      metalness: b.metalness,
      transparent: type === "glass" || type === "cherry",
      opacity: type === "glass" ? 0.55 : 1,
      alphaTest: type === "leaves" ? 0.45 : 0,
      depthWrite: type !== "glass" && type !== "cherry",
      side: isFoliage ? THREE.DoubleSide : THREE.FrontSide,
      emissive: new THREE.Color(b.accent),
      emissiveIntensity: (b.emissive ?? 0) * (key === "top" ? 0.9 : 0.6),
    });
  return [make(side, "side"), make(side, "side"), make(top, "top"), make(bottom, "side"), make(side, "side"), make(side, "side")];
}

export function cachedBlockMaterials(type: BlockType): THREE.Material[] {
  let m = materialCache.get(type);
  if (!m) {
    m = blockMaterials(type);
    materialCache.set(type, m);
  }
  return m;
}

export function disposeTextureCache() {
  faceCache.forEach((t) => t.dispose());
  faceCache.clear();
  atlasCache.forEach((t) => t.dispose());
  atlasCache.clear();
  materialCache.forEach((arr) => arr.forEach((m) => m.dispose()));
  materialCache.clear();
}

/**
 * ITEM ICONS — 16×16 authored pixel sprites for non-block inventory items
 * (stick, coal, iron ingot, diamond, emerald, string…), drawn in the same
 * palette as the blocks so the inventory reads as one set.
 */
export type ItemIcon =
  | "stick"
  | "coal"
  | "iron"
  | "diamond"
  | "emerald"
  | "glowstone"
  | "string"
  | "wool";

const itemCache = new Map<string, string>();

export function itemIconDataUrl(item: ItemIcon): string {
  const hit = itemCache.get(item);
  if (hit) return hit;
  if (typeof document === "undefined") return "";
  const S = 16;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingEnabled = false;
  const px = (x: number, y: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, 1, 1);
  };

  if (item === "stick") {
    // diagonal oak stick with a lighter highlight and darker underside
    for (let i = 0; i < 10; i++) {
      const x = 3 + i;
      const y = 12 - i;
      px(x, y, P.bark[1]);
      px(x, y - 1, P.bark[3]);
      px(x, y + 1, P.bark[2]);
    }
  } else if (item === "coal") {
    for (let y = 4; y < 13; y++)
      for (let x = 4; x < 13; x++) {
        const d = Math.hypot(x - 8, y - 8);
        if (d > 4.6) continue;
        const n = n2(x, y, 5);
        px(x, y, n > 0.75 ? "#4A4A52" : n > 0.4 ? "#2E2E34" : "#1C1C21");
      }
  } else if (item === "iron") {
    // ingot: trapezoid with a bright top edge
    for (let y = 6; y < 12; y++)
      for (let x = 2; x < 14; x++) {
        const inset = y === 6 ? 3 : y === 11 ? 1 : 2;
        if (x < inset || x > 13 - (y === 6 ? 3 : 1)) continue;
        const n = n2(x, y, 9);
        px(x, y, y === 6 ? "#F2F4F6" : n > 0.7 ? "#C9D0D6" : n > 0.35 ? "#DDE3E8" : "#A8B1B8");
      }
  } else if (item === "diamond") {
    // faceted gem, the classic 4-point silhouette
    const gem = [
      "................",
      "................",
      "................",
      "....XX..XX......",
      "...XAAXXBBX.....",
      "..XAAXXXXBBX....",
      "..XAAXXXXBBX....",
      "...XAAXXBBX.....",
      "....XAABBX......",
      ".....XABX.......",
      "......XX........",
      "................",
      "................",
      "................",
      "................",
      "................",
    ];
    gem.forEach((row, y) =>
      row.split("").forEach((c, x) => {
        if (c === "X") px(x, y, "#2E9E96");
        else if (c === "A") px(x, y, "#8CF2EA");
        else if (c === "B") px(x, y, "#3FB9B0");
      }),
    );
  } else if (item === "emerald") {
    for (let y = 4; y < 13; y++)
      for (let x = 5; x < 12; x++) {
        const d = Math.abs(x - 8) / 3.4 + Math.abs(y - 8) / 4.6;
        if (d > 1) continue;
        const n = n2(x, y, 3);
        px(x, y, d > 0.72 ? "#1E9E5E" : n > 0.6 ? "#39D97F" : n > 0.3 ? "#2BC46C" : "#7BF2A8");
      }
  } else if (item === "glowstone") {
    for (let y = 3; y < 14; y++)
      for (let x = 3; x < 14; x++) {
        const n = n2(x, y, 12);
        px(x, y, n > 0.8 ? "#FFF3B0" : n > 0.5 ? "#FFD166" : n > 0.25 ? "#C89A3A" : "#8A6524");
      }
  } else if (item === "string") {
    for (let y = 3; y < 14; y++) {
      const x = 8 + Math.round(Math.sin(y * 0.9) * 3);
      px(x, y, "#F4F1E8");
      if (y % 3 === 0) px(x + 1, y, "#C9C4B4");
    }
  } else {
    // wool: soft off-white weave
    for (let y = 4; y < 13; y++)
      for (let x = 4; x < 13; x++) {
        const weave = (x + y) % 3 === 0;
        px(x, y, weave ? "#D9D5C8" : "#F4F1E8");
      }
  }

  const url = canvas.toDataURL("image/png");
  itemCache.set(item, url);
  return url;
}
