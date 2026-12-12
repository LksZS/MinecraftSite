/**
 * Material definitions for the Block Lab & voxel engine.
 * Colors are sRGB hex values designed for the BEYOND THE BLOCK palette.
 */

export type BlockType =
  | "grass"
  | "dirt"
  | "stone"
  | "wood"
  | "diamond"
  | "glass"
  | "obsidian"
  | "sand"
  | "leaves"
  | "cherry"
  | "lava"
  | "snow";

export interface BlockDef {
  id: BlockType;
  label: string;
  /** Top face color */
  top: string;
  /** Side face color */
  side: string;
  /** Emissive-ish accent */
  accent: string;
  roughness: number;
  metalness: number;
  opacity: number;
  emissive?: number;
  /** Small descriptive line for the UI */
  note: string;
  lab: boolean;
}

export const BLOCKS: Record<BlockType, BlockDef> = {
  grass: {
    id: "grass",
    label: "Grass",
    top: "#7AC943",
    side: "#5f4130",
    accent: "#a5e86b",
    roughness: 1,
    metalness: 0,
    opacity: 1,
    note: "Overworld surface",
    lab: true,
  },
  dirt: {
    id: "dirt",
    label: "Dirt",
    top: "#8a5a3b",
    side: "#7a4f34",
    accent: "#a8764f",
    roughness: 1,
    metalness: 0,
    opacity: 1,
    note: "Foundation layer",
    lab: true,
  },
  stone: {
    id: "stone",
    label: "Stone",
    top: "#9aa0a3",
    side: "#8a9093",
    accent: "#c3c8ca",
    roughness: 0.95,
    metalness: 0.05,
    opacity: 1,
    note: "Structure & castles",
    lab: true,
  },
  wood: {
    id: "wood",
    label: "Wood",
    top: "#c99a5b",
    side: "#a97a44",
    accent: "#e2bd85",
    roughness: 0.85,
    metalness: 0,
    opacity: 1,
    note: "Beams & cabins",
    lab: true,
  },
  diamond: {
    id: "diamond",
    label: "Diamond",
    top: "#43D9D0",
    side: "#38beb6",
    accent: "#9ffff9",
    roughness: 0.2,
    metalness: 0.35,
    opacity: 1,
    emissive: 0.18,
    note: "Rare & radiant",
    lab: true,
  },
  glass: {
    id: "glass",
    label: "Glass",
    top: "#bfeaf2",
    side: "#a8dbe5",
    accent: "#ffffff",
    roughness: 0.08,
    metalness: 0.1,
    opacity: 0.32,
    note: "Let the light in",
    lab: true,
  },
  obsidian: {
    id: "obsidian",
    label: "Obsidian",
    top: "#231c33",
    side: "#1b1528",
    accent: "#7b5cff",
    roughness: 0.35,
    metalness: 0.55,
    opacity: 1,
    emissive: 0.05,
    note: "Dense & mysterious",
    lab: true,
  },
  sand: {
    id: "sand",
    label: "Sand",
    top: "#F2D6A2",
    side: "#e5c48d",
    accent: "#fff0cf",
    roughness: 1,
    metalness: 0,
    opacity: 1,
    note: "Dunes & temples",
    lab: false,
  },
  leaves: {
    id: "leaves",
    label: "Leaves",
    top: "#4f9c3d",
    side: "#438a34",
    accent: "#7fd364",
    roughness: 0.95,
    metalness: 0,
    opacity: 1,
    note: "Forest canopy",
    lab: false,
  },
  cherry: {
    id: "cherry",
    label: "Cherry",
    top: "#ffb7cf",
    side: "#f49cbb",
    accent: "#ffe1ec",
    roughness: 0.8,
    metalness: 0,
    opacity: 1,
    note: "Petal bloom",
    lab: true,
  },
  lava: {
    id: "lava",
    label: "Lava",
    top: "#FF6B35",
    side: "#ff4d1c",
    accent: "#ffd166",
    roughness: 0.6,
    metalness: 0,
    opacity: 1,
    emissive: 1.4,
    note: "Nether core",
    lab: false,
  },
  snow: {
    id: "snow",
    label: "Snow",
    top: "#eef6ff",
    side: "#d8e6f2",
    accent: "#ffffff",
    roughness: 0.7,
    metalness: 0,
    opacity: 1,
    note: "Mountain peaks",
    lab: false,
  },
};

export const LAB_BLOCKS: BlockDef[] = Object.values(BLOCKS).filter((b) => b.lab);

export const BLOCK_TYPES = Object.keys(BLOCKS) as BlockType[];

export function isBlockType(v: unknown): v is BlockType {
  return typeof v === "string" && v in BLOCKS;
}
