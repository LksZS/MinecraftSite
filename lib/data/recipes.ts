import type { ComponentType } from "react";

export type ItemId =
  | "wood"
  | "plank"
  | "stick"
  | "stone"
  | "coal"
  | "iron"
  | "diamond"
  | "sand"
  | "string"
  | "wool"
  | "emerald"
  | "glowstone";

export type ResultId = "pickaxe" | "sword" | "torch" | "crafting_table" | "glass_pane" | "beacon";

export interface Recipe {
  id: string;
  pattern: string[];
  key: Record<string, ItemId>;
  result: ResultId;
  name: string;
  note: string;
}

/** Compact 3x3 pattern (rows top → bottom). */
export const RECIPES: Recipe[] = [
  {
    id: "pickaxe",
    pattern: ["xxx", ".y.", ".y."],
    key: { x: "plank", y: "stick" },
    result: "pickaxe",
    name: "Wooden Pickaxe",
    note: "3 planks, 2 sticks — mining, unlocked.",
  },
  {
    id: "sword",
    pattern: ["x", "x", "y"],
    key: { x: "iron", y: "stick" },
    result: "sword",
    name: "Iron Sword",
    note: "2 iron ingots, 1 stick — 6 attack damage.",
  },
  {
    id: "torch",
    pattern: ["x", "y"],
    key: { x: "coal", y: "stick" },
    result: "torch",
    name: "Torch",
    note: "1 coal, 1 stick — light level 14.",
  },
  {
    id: "crafting_table",
    pattern: ["xx", "xx"],
    key: { x: "plank" },
    result: "crafting_table",
    name: "Crafting Table",
    note: "4 planks — unlocks the 3×3 grid.",
  },
  {
    id: "glass_pane",
    pattern: ["xxx"],
    key: { x: "sand" },
    result: "glass_pane",
    name: "Glass",
    note: "Let the light in.",
  },
  {
    id: "beacon",
    pattern: ["xox", "oso", "yyy"],
    key: { x: "diamond", o: "glowstone", s: "emerald", y: "iron" },
    result: "beacon",
    name: "Beacon",
    note: "A monument to preparation.",
  },
];

export interface Item {
  id: string;
  name: string;
  color: string;
  /** Emoji-free procedural glyph, rendered as a cube swatch in UI. */
  glyph: string;
  size: number;
}

export const INGREDIENTS: Item[] = [
  { id: "wood", name: "Oak Log", color: "#a97a44", glyph: "◼", size: 1 },
  { id: "plank", name: "Planks", color: "#c99a5b", glyph: "▬", size: 1 },
  { id: "stick", name: "Stick", color: "#b08a55", glyph: "│", size: 0.6 },
  { id: "stone", name: "Stone", color: "#8a9093", glyph: "◆", size: 1 },
  { id: "coal", name: "Coal", color: "#2a2a2e", glyph: "●", size: 0.8 },
  { id: "iron", name: "Iron", color: "#cdd2d6", glyph: "▰", size: 0.9 },
  { id: "diamond", name: "Diamond", color: "#43D9D0", glyph: "♦", size: 0.8 },
  { id: "sand", name: "Sand", color: "#F2D6A2", glyph: "▪", size: 1 },
  { id: "emerald", name: "Emerald", color: "#3ddc84", glyph: "✦", size: 0.8 },
  { id: "glowstone", name: "Glowstone", color: "#ffd166", glyph: "✶", size: 0.9 },
  { id: "string", name: "String", color: "#e8e4da", glyph: "≈", size: 0.6 },
  { id: "wool", name: "Wool", color: "#f4f1e8", glyph: "▢", size: 1 },
];

export const itemById = (id: string) => INGREDIENTS.find((i) => i.id === id);

/** Trim optional "." columns so patterns can be checked compactly. */
export function normalizePattern(rows: string[]): string[][] {
  return rows.map((r) => r.split(""));
}

export function matchRecipe(
  grid: (string | null)[],
): Recipe | null {
  // grid is 9 cells row-major
  const usedRows = [0, 1, 2].filter((r) => [0, 1, 2].some((c) => grid[r * 3 + c]));
  const usedCols = [0, 1, 2].filter((c) => [0, 1, 2].some((r) => grid[r * 3 + c]));
  if (usedRows.length === 0) return null;
  const minR = Math.min(...usedRows);
  const maxR = Math.max(...usedRows);
  const minC = Math.min(...usedCols);
  const maxC = Math.max(...usedCols);
  const crop = usedRows.map((r) =>
    usedCols.map((c) => grid[r * 3 + c] as string | null),
  );
  const h = maxR - minR + 1;
  const w = maxC - minC + 1;

  for (const recipe of RECIPES) {
    const pat = normalizePattern(recipe.pattern);
    const ph = pat.length;
    const pw = Math.max(...pat.map((r) => r.length));
    if (ph !== h || pw !== w) continue;
    let ok = true;
    for (let r = 0; r < ph && ok; r++) {
      for (let c = 0; c < pw && ok; c++) {
        const cell = pat[r][c] ?? ".";
        const slot = crop[r][c];
        if (cell === ".") {
          if (slot) ok = false;
        } else if (slot !== recipe.key[cell]) {
          ok = false;
        }
      }
    }
    if (ok) return recipe;
  }
  return null;
}

export const RESULT_META: Record<ResultId, { name: string; color: string; rarity: string }> = {
  pickaxe: { name: "Pickaxe", color: "#c99a5b", rarity: "Common" },
  sword: { name: "Sword", color: "#cdd2d6", rarity: "Uncommon" },
  torch: { name: "Torch", color: "#ffd166", rarity: "Common" },
  crafting_table: { name: "Crafting Table", color: "#a97a44", rarity: "Common" },
  glass_pane: { name: "Glass", color: "#bfeaf2", rarity: "Common" },
  beacon: { name: "Beacon", color: "#43D9D0", rarity: "Legendary" },
};
