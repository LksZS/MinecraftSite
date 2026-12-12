import type { BlockType } from "@/lib/data/blocks";
import type { BuildPlanResponse } from "./schema";

/**
 * DEMO BUILD ENGINE
 * Fully local, deterministic interpretation of a prompt. It identifies a
 * building archetype and a style from keywords, then procedurally composes a
 * voxel plan — the same structured shape the LLM path returns.
 */

type Vec3 = { x: number; y: number; z: number };
type Voxel = Vec3 & { type: BlockType };
type Built = { blocks: Voxel[]; dims: [number, number, number] };

class Draft {
  map = new Map<string, { x: number; y: number; z: number; type: BlockType }>();
  set(x: number, y: number, z: number, type: BlockType) {
    if (y < -8 || y > 70) return;
    this.map.set(`${x},${y},${z}`, { x, y, z, type });
  }
  box(x: number, y: number, z: number, w: number, h: number, d: number, type: BlockType) {
    for (let i = 0; i < w; i++)
      for (let j = 0; j < h; j++)
        for (let k = 0; k < d; k++) this.set(x + i, y + j, z + k, type);
  }
  hollowBox(x: number, y: number, z: number, w: number, h: number, d: number, type: BlockType) {
    for (let i = 0; i < w; i++)
      for (let j = 0; j < h; j++)
        for (let k = 0; k < d; k++) {
          const edge = i === 0 || i === w - 1 || k === 0 || k === d - 1;
          if (edge || j === h - 1) this.set(x + i, y + j, z + k, type);
        }
  }
  blocks() {
    return [...this.map.values()];
  }
}

function disc(d: Draft, cx: number, cz: number, radius: number, y: number, top: BlockType, fill: BlockType) {
  for (let x = -radius - 1; x <= radius + 1; x++) {
    for (let z = -radius - 1; z <= radius + 1; z++) {
      const dist = Math.hypot(x, z);
      if (dist > radius) continue;
      d.set(cx + x, y, cz + z, top);
      d.set(cx + x, y - 1, cz + z, fill);
      if (dist < radius - 2) d.set(cx + x, y - 2, cz + z, "stone");
      if (dist < radius - 4) d.set(cx + x, y - 3, cz + z, "stone");
    }
  }
}

const THEMES: { key: string; words: string[]; palette: BlockType[]; name: string }[] = [
  { key: "medieval", words: ["castle", "medieval", "fort", "keep", "citadel", "kingdom", "palace", "castelo", "medieval", "fortaleza", "reino", "palácio"], palette: ["stone", "wood", "obsidian", "diamond"], name: "Medieval" },
  { key: "cozy", words: ["house", "cabin", "cottage", "home", "hut", "village", "farm", "casa", "cabana", "choupana", "vila", "fazenda"], palette: ["wood", "grass", "glass", "cherry"], name: "Pastoral" },
  { key: "sacred", words: ["temple", "shrine", "church", "cathedral", "monument", "altar", "templo", "santuário", "igreja", "monumento"], palette: ["sand", "stone", "diamond", "glass"], name: "Sacred" },
  { key: "industrial", words: ["factory", "machine", "tower", "lab", "station", "reactor", "skyscraper", "torre", "fábrica", "laboratório", "reator"], palette: ["stone", "obsidian", "glass", "diamond"], name: "Industrial" },
  { key: "nature", words: ["tree", "forest", "garden", "grove", "island", "nature", "cherry", "blossom", "árvore", "floresta", "jardim", "ilha", "cerejeira"], palette: ["grass", "wood", "cherry", "dirt"], name: "Organic" },
  { key: "nether", words: ["nether", "hell", "lava", "fire", "obsidian", "infernal", "fortress", "inferno", "fogo", "fortaleza"], palette: ["obsidian", "stone", "lava", "diamond"], name: "Infernal" },
  { key: "void", words: ["end", "void", "floating", "space", "sky", "flutuante", "espaço", "céu"], palette: ["obsidian", "diamond", "stone", "glass"], name: "Void" },
];

const ARCHETYPES: { key: string; words: string[]; label: string; labelPt: string }[] = [
  { key: "castle", words: ["castle", "fort", "citadel", "fortress", "keep", "castelo", "fortaleza"], label: "A crenellated castle with corner towers", labelPt: "Um castelo ameado com torres nos cantos" },
  { key: "house", words: ["house", "cabin", "cottage", "home", "hut", "casa", "cabana"], label: "A timber-framed cabin with a pitched roof", labelPt: "Uma cabana com estrutura de madeira e telhado inclinado" },
  { key: "tower", words: ["tower", "spire", "obelisk", "lighthouse", "skyscraper", "torre", "obelisco", "farol"], label: "A stepped tower with a beacon crown", labelPt: "Uma torre escalonada coroada por um farol" },
  { key: "temple", words: ["temple", "shrine", "pyramid", "monument", "altar", "templo", "pirâmide", "monumento"], label: "A stepped ceremonial temple", labelPt: "Um templo cerimonial escalonado" },
  { key: "tree", words: ["tree", "grove", "forest", "blossom", "cherry", "árvore", "cerejeira"], label: "A sculptural voxel tree", labelPt: "Uma árvore voxel escultural" },
  { key: "bridge", words: ["bridge", "arch", "gate", "path", "ponte", "arco", "portal"], label: "An arched bridge spanning two supports", labelPt: "Uma ponte em arco entre dois apoios" },
  { key: "garden", words: ["garden", "park", "farm", "island", "jardim", "parque", "ilha"], label: "A terraced garden island", labelPt: "Uma ilha-jardim em terraços" },
];

function detectTheme(prompt: string) {
  const p = prompt.toLowerCase();
  let best = THEMES[THEMES.length - 1];
  let score = 0;
  for (const t of THEMES) {
    const s = t.words.reduce((acc, w) => acc + (p.includes(w) ? 1 : 0), 0);
    if (s > score) {
      score = s;
      best = t;
    }
  }
  return best;
}

function detectArchetype(prompt: string) {
  const p = prompt.toLowerCase();
  for (const a of ARCHETYPES) if (a.words.some((w) => p.includes(w))) return a;
  return { key: "house", words: [], label: "A compact cabin with a pitched roof", labelPt: "Uma cabana compacta com telhado inclinado" };
}

function paletteFor(prompt: string, theme: ReturnType<typeof detectTheme>): BlockType[] {
  const p = prompt.toLowerCase();
  const wanted: BlockType[] = [];
  const map: [string, BlockType][] = [
    ["diamond", "diamond"],
    ["glass", "glass"],
    ["obsidian", "obsidian"],
    ["stone", "stone"],
    ["wood", "wood"],
    ["grass", "grass"],
    ["sand", "sand"],
    ["cherry", "cherry"],
    ["pink", "cherry"],
    ["lava", "lava"],
  ];
  for (const [word, type] of map) if (p.includes(word) && !wanted.includes(type)) wanted.push(type);
  const merged = [...wanted, ...theme.palette].filter((v, i, a) => a.indexOf(v) === i).slice(0, 5);
  return merged as BlockType[];
}

function buildCastle(pal: BlockType[], floating: boolean): Built {
  const d = new Draft();
  const wall = pal.includes("stone") ? "stone" : pal[0];
  const trim = pal.includes("obsidian") ? "obsidian" : pal[1] ?? "wood";
  const roof = pal.includes("diamond") ? "diamond" : pal.includes("cherry") ? "cherry" : trim;
  const floor = pal.includes("grass") ? "grass" : "stone";
  const lift = floating ? 4 : 0;

  if (floating) {
    disc(d, 0, 0, 11, lift, floor, "dirt");
    // rocky underside
    for (let y = lift - 1; y > lift - 8; y--) {
      const t = (lift - 1 - y) / 8;
      const r = Math.round(11 * Math.pow(1 - t, 1.3));
      for (let x = -r; x <= r; x++)
        for (let z = -r; z <= r; z++) if (Math.hypot(x, z) <= r) d.set(x, y, z, y > lift - 3 ? "dirt" : "stone");
    }
  } else {
    disc(d, 0, 0, 12, 0, floor, "dirt");
  }

  const base = lift + 1;
  const W = 15;
  const half = 7;
  // curtain wall
  d.hollowBox(-half, base, -half, W, 5, W, wall);
  // walkway
  for (let x = -half; x <= half; x++) for (let z = -half; z <= half; z++) d.set(x, base + 4, z, wall);
  // crenellations
  for (let x = -half; x <= half; x += 2) {
    d.set(x, base + 5, -half, wall);
    d.set(x, base + 5, half, wall);
    d.set(-half, base + 5, x, wall);
    d.set(half, base + 5, x, wall);
  }
  // corner towers
  for (const [cx, cz] of [
    [-half, -half],
    [half, -half],
    [-half, half],
    [half, half],
  ] as const) {
    d.box(cx - 1, base, cz - 1, 3, 9, 3, wall);
    d.box(cx - 1, base + 9, cz - 1, 3, 1, 3, trim);
    d.set(cx, base + 10, cz, roof);
    d.set(cx, base + 11, cz, roof);
    d.set(cx, base + 12, cz, roof);
    // windows
    d.set(cx, base + 5, cz - 1, "glass");
    d.set(cx, base + 6, cz + 1, "glass");
  }
  // keep
  d.box(-4, base, -4, 9, 11, 9, wall);
  d.box(-4, base + 11, -4, 9, 1, 9, trim);
  for (let x = -4; x <= 4; x += 2) {
    d.set(x, base + 12, -4, wall);
    d.set(x, base + 12, 4, wall);
    d.set(-4, base + 12, x, wall);
    d.set(4, base + 12, x, wall);
  }
  // keep roof pyramid
  for (let i = 0; i < 5; i++) d.box(-4 + i, base + 12 + i, -4 + i, 9 - i * 2, 1, 9 - i * 2, roof);
  d.set(0, base + 17, 0, trim);
  // gate
  d.box(-1, base, half, 3, 4, 1, "wood");
  d.set(0, base + 4, half, trim);
  d.set(0, base + 4, -half, trim);
  // banners
  for (const [bx, bz] of [
    [-half, half],
    [half, -half],
  ] as const) {
    d.set(bx, base + 13, bz, roof);
    d.set(bx, base + 14, bz, roof);
  }
  // torches / glow accents
  for (const [tx, tz] of [
    [-3, half],
    [3, half],
  ] as const) {
    d.set(tx, base + 5, tz, "diamond");
  }

  return { blocks: d.blocks(), dims: [W + 2, 18 + (floating ? 4 : 0), W + 2] };
}

function buildHouse(pal: BlockType[], floating: boolean): Built {
  const d = new Draft();
  const wall = pal.includes("wood") ? "wood" : pal[0];
  const roof = pal.includes("cherry") ? "cherry" : pal.includes("obsidian") ? "obsidian" : "stone";
  const floor = pal.includes("grass") ? "grass" : "dirt";
  const lift = floating ? 3 : 0;
  if (floating) disc(d, 0, 0, 8, lift, floor, "dirt");
  else disc(d, 0, 0, 9, 0, floor, "dirt");

  const base = lift + 1;
  const W = 7;
  const D = 6;
  d.box(-3, base, -3, W, 4, D, wall);
  d.box(-2, base, -2, 5, 3, 4, "dirt"); // hollow-ish interior fill (cheap)
  // windows + door
  d.set(0, base, 3, "glass");
  d.set(-2, base + 2, 3, "glass");
  d.set(2, base + 2, 3, "glass");
  d.set(0, base, -3, "wood");
  // pitched roof
  for (let i = 0; i < 4; i++) {
    d.box(-3 - 1, base + 4 + i, -3 + i, W + 2, 1, 1, roof);
    d.box(-3 - 1, base + 4 + i, 3 - i, W + 2, 1, 1, roof);
  }
  d.box(-4, base + 4, -1, W + 2, 1, 3, roof);
  d.box(-4, base + 5, 0, W + 2, 1, 1, roof);
  // chimney
  d.box(2, base + 4, -1, 1, 5, 1, "stone");
  d.set(2, base + 9, -1, "obsidian");
  // porch + lanterns
  d.box(-1, base, 4, 3, 1, 2, "wood");
  d.set(-1, base + 1, 5, "diamond");
  d.set(1, base + 1, 5, "diamond");
  // garden
  d.set(-4, base, 2, "cherry");
  d.set(-4, base + 1, 2, "cherry");
  d.set(4, base, -2, "grass");
  return { blocks: d.blocks(), dims: [W + 4, 12 + lift, D + 6] };
}

function buildTower(pal: BlockType[], floating: boolean): Built {
  const d = new Draft();
  const body = pal.includes("obsidian") ? "obsidian" : pal.includes("stone") ? "stone" : pal[0];
  const accent = pal.includes("diamond") ? "diamond" : pal.includes("glass") ? "glass" : "sand";
  const lift = floating ? 3 : 0;
  if (floating) disc(d, 0, 0, 7, lift, "grass", "dirt");
  const base = lift + 1;
  d.box(-3, base, -3, 7, 3, 7, body);
  d.box(-2, base + 3, -2, 5, 4, 5, body);
  d.box(-1, base + 7, -1, 3, 5, 3, body);
  for (let i = 0; i < 4; i++) {
    const h = base + 3 + i * 4;
    d.set(0, h, 3, accent);
    d.set(0, h, -3, accent);
    d.set(3, h, 0, accent);
    d.set(-3, h, 0, accent);
  }
  // spire
  for (let i = 0; i < 5; i++) d.set(0, base + 12 + i, 0, i === 4 ? "diamond" : body);
  // crown ring
  for (const [x, z] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ] as const) d.set(x, base + 12, z, accent);
  return { blocks: d.blocks(), dims: [9, 20 + lift, 9] };
}

function buildTemple(pal: BlockType[], floating: boolean): Built {
  const d = new Draft();
  const stone = pal.includes("sand") ? "sand" : pal.includes("stone") ? "stone" : pal[0];
  const accent = pal.includes("diamond") ? "diamond" : pal.includes("glass") ? "glass" : "sand";
  const lift = floating ? 3 : 0;
  if (floating) disc(d, 0, 0, 10, lift, "grass", "dirt");
  const base = lift + 1;
  for (let s = 0; s < 5; s++) {
    const w = 13 - s * 2;
    d.box(-Math.floor(w / 2), base + s, -Math.floor(w / 2), w, 1, w, stone);
  }
  // altar
  d.box(-1, base + 5, -1, 3, 2, 3, accent);
  d.set(0, base + 7, 0, "diamond");
  // pillars around
  for (const [x, z] of [
    [-5, 5],
    [5, 5],
    [-5, -5],
    [5, -5],
  ] as const) {
    d.box(x, base, z, 1, 5, 1, stone);
  }
  // approach stairs
  for (let i = 0; i < 5; i++) d.box(-2, base + i - 5, 8 + i, 5, 1, 1, stone);
  return { blocks: d.blocks(), dims: [15, 12 + lift, 15] };
}

function buildTree(pal: BlockType[], floating: boolean): Built {
  const d = new Draft();
  const leaf: BlockType = pal.includes("cherry") ? "cherry" : "leaves";
  const lift = floating ? 3 : 0;
  if (floating) disc(d, 0, 0, 6, lift, "grass", "dirt");
  const base = lift + 1;
  const H = 8;
  d.box(0, base, 0, 1, H, 1, "wood");
  // branches
  for (let i = 0; i < H; i += 2) {
    d.set(1, base + i, 0, "wood");
    d.set(-1, base + i + 1, 0, "wood");
    d.set(0, base + i, 1, "wood");
    d.set(0, base + i + 1, -1, "wood");
  }
  const blobs: [number, number, number][] = [
    [0, base + H, 0],
    [0, base + H - 2, 0],
    [2, base + H - 3, 0],
    [-2, base + H - 3, 0],
    [0, base + H - 3, 2],
    [0, base + H - 3, -2],
    [1, base + H - 1, 1],
    [-1, base + H - 1, 1],
    [1, base + H - 1, -1],
    [-1, base + H - 1, -1],
  ];
  for (const [x, y, z] of blobs) {
    for (let dx = -1; dx <= 1; dx++)
      for (let dz = -1; dz <= 1; dz++)
        for (let dy = -1; dy <= 1; dy++) {
          if (Math.abs(dx) + Math.abs(dz) + Math.abs(dy) > 2) continue;
          d.set(x + dx, y + dy, z + dz, leaf);
        }
  }
  return { blocks: d.blocks(), dims: [9, H + 8 + lift, 9] };
}

function buildBridge(pal: BlockType[], floating: boolean): Built {
  const d = new Draft();
  const stone = pal.includes("stone") ? "stone" : pal[0];
  const rail = pal.includes("obsidian") ? "obsidian" : "wood";
  const lift = floating ? 3 : 0;
  if (floating) disc(d, -9, 0, 4, lift, "grass", "dirt"), disc(d, 9, 0, 4, lift, "grass", "dirt");
  const base = lift + 1;
  // arch
  for (let x = -9; x <= 9; x++) {
    const t = x / 9;
    const y = Math.round(Math.cos(t * Math.PI * 0.5) * 3);
    d.set(x, base + y, 0, stone);
    d.set(x, base + y + 1, 0, stone);
    for (const z of [-1, 1]) {
      d.set(x, base + y + 2, z, rail);
    }
  }
  // pylons
  for (const px of [-9, 9]) d.box(px, 0, -1, 1, 6 + lift, 3, stone);
  return { blocks: d.blocks(), dims: [21, 10 + lift, 5] };
}

function buildGarden(pal: BlockType[], floating: boolean): Built {
  const d = new Draft();
  const lift = floating ? 5 : 0;
  disc(d, 0, 0, 11, lift, "grass", "dirt");
  const base = lift + 1;
  // terraces
  disc(d, 0, 0, 7, base, "grass", "dirt");
  disc(d, 0, 0, 4, base + 1, "grass", "dirt");
  // water channel
  for (let x = -6; x <= 6; x++) d.set(x, base, 3, "glass");
  // small trees
  for (const [x, z] of [
    [-4, -4],
    [4, -4],
    [-3, 4],
    [5, 2],
  ] as const) {
    d.box(x, base + 1, z, 1, 3, 1, "wood");
    const leaf = pal.includes("cherry") ? "cherry" : "leaves";
    for (let dx = -1; dx <= 1; dx++)
      for (let dz = -1; dz <= 1; dz++)
        for (let dy = 0; dy <= 1; dy++) d.set(x + dx, base + 4 + dy, z + dz, leaf);
  }
  // lanterns
  for (const [x, z] of [
    [0, -6],
    [0, 6],
  ] as const) {
    d.box(x, base + 1, z, 1, 2, 1, "wood");
    d.set(x, base + 3, z, "diamond");
  }
  return { blocks: d.blocks(), dims: [24, 14 + lift, 24] };
}

const BUILDERS: Record<string, (pal: BlockType[], floating: boolean) => Built> = {
  castle: buildCastle,
  house: buildHouse,
  tower: buildTower,
  temple: buildTemple,
  tree: buildTree,
  bridge: buildBridge,
  garden: buildGarden,
};

const SEQUENCES: Record<string, string[]> = {
  castle: [
    "Lay the foundation: a stone ring outlining the curtain wall.",
    "Raise the four corner towers, then crenellate the wall walk.",
    "Build the central keep and its five-step pyramid roof.",
    "Cut the gate, add banners, then light the torches.",
  ],
  house: [
    "Level the plot and lay a dirt footing.",
    "Frame the walls in timber, leaving openings for glass.",
    "Pitch the roof as two mirrored slopes.",
    "Add a chimney, porch lanterns and a small garden.",
  ],
  tower: [
    "Start with a 7×7 footprint for stability.",
    "Stack the body in stepped sections, tapering toward the top.",
    "Insert glass window bands facing each axis.",
    "Crown the tower with a diamond spire.",
  ],
  temple: [
    "Build outward from the altar at the centre.",
    "Stack five concentric platforms, each two blocks narrower.",
    "Place four pillars on the outer corners.",
    "Add the approach stair and the altar crystal.",
  ],
  tree: [
    "Plant a single trunk and grow it upward.",
    "Branch out in alternating directions every other block.",
    "Cluster leaves in rounded blobs around branch ends.",
    "Clear sight-lines so the canopy reads as one silhouette.",
  ],
  bridge: [
    "Anchor pylons on both banks first.",
    "Trace the arch with a cosine curve for a smooth span.",
    "Layer a second course of stone for the deck.",
    "Add railings and connect the walkway.",
  ],
  garden: [
    "Outline the island and ring it with grass.",
    "Raise two concentric terraces toward the centre.",
    "Carve a water channel across the middle terrace.",
    "Plant trees and hang lanterns at the entrances.",
  ],
};

function titleCase(s: string) {
  return s.replace(/\b\w/g, (c) => c.toUpperCase());
}

export function generateDemoPlan(prompt: string): BuildPlanResponse {
  const theme = detectTheme(prompt);
  const archetype = detectArchetype(prompt);
  const palette = paletteFor(prompt, theme);
  const floating =
    /floating|sky|island|suspended|cloud|void|flutuante|ilha|nuvem|suspens/i.test(prompt) ||
    archetype.key === "castle" ||
    archetype.key === "temple";
  const builder = BUILDERS[archetype.key] ?? BUILDERS.house;
  const { blocks, dims } = builder(palette, floating);
  const isPt = /[ãõçáéíóúâêô]|\b(um|uma|com|sobre|ilha|castelo|crie|criar|construir)\b/i.test(prompt) && !/\b(a|the|with|build|create)\b/i.test(prompt);
  const description = isPt
    ? `${archetype.labelPt}, composto em uma paleta ${theme.name.toLowerCase()}${floating ? " sobre uma fundação suspensa" : ""}. Gerado como plano de demonstração — nenhum provedor de IA está configurado, então a estrutura vem do motor procedural local.`
    : `${archetype.label}, composed in a ${theme.name.toLowerCase()} palette${floating ? " on a suspended foundation" : ""}. Generated as a demonstration plan — no external AI provider is configured, so the structure comes from the local procedural engine.`;

  return {
    title: titleCase(archetype.key === "garden" ? "sky garden" : archetype.key),
    description,
    style: `${theme.name}${floating ? " · Floating" : " · Grounded"}`,
    palette: [...new Set([...palette, ...blocks.map((b) => b.type)])].slice(0, 8),
    dimensions: { width: dims[0], height: dims[1], depth: dims[2] },
    sequence: SEQUENCES[archetype.key],
    blocks,
  };
}

export function demoPromptFromInput(prompt: string) {
  return `${prompt.trim() || "Create a castle on a floating island"} — demo mode`;
}

export function demoSummary(prompt: string) {
  const theme = detectTheme(prompt);
  const archetype = detectArchetype(prompt);
  return { theme: theme.name, archetype: archetype.key, label: archetype.label };
}

export { SEQUENCES, BUILDERS };
