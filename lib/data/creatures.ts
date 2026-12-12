export type CreatureId =
  | "creeper"
  | "enderman"
  | "skeleton"
  | "zombie"
  | "villager"
  | "axolotl"
  | "wolf";

export type CreatureKind =
  | "humanoid"
  | "quadruped"
  | "creeper"
  | "axolotl";

/** Verbatim game statistics — sourced from vanilla 1.21 values. */
export interface CreatureStats {
  /** Server-side hitbox in blocks: width, height (Java Edition). */
  hitbox: [number, number];
  /** Health, in half-hearts (20 = 10 hearts). */
  health: number;
  /** Melee damage in half-hearts; 0 when it does not melee. */
  attack: number;
  /** Experience dropped on a player kill. */
  xp: number;
  spawn: string;
  drops: string[];
}

export interface Creature {
  id: CreatureId;
  name: string;
  designation: string;
  category: string;
  temperament: string;
  colors: { primary: string; secondary: string; accent: string; eyes: string };
  kind: CreatureKind;
  height: number;
  scale: number;
  facts: string[];
  behavior: string;
  habitat: string;
  danger: 1 | 2 | 3 | 4 | 5;
  group: "hostile" | "passive" | "neutral";
  /** Long arms for enderman */
  longArms?: boolean;
  /** Short body, flat head */
  flat?: boolean;
  stats: CreatureStats;
}

export const CREATURES: Creature[] = [
  {
    id: "creeper",
    name: "Creeper",
    designation: "Silent Botanist",
    category: "Hostile",
    temperament: "Patient",
    colors: { primary: "#5fa83a", secondary: "#468a2b", accent: "#3c7a24", eyes: "#101711" },
    kind: "creeper",
    height: 1.7,
    scale: 1,
    facts: [
      "Moves without a sound until it is close enough.",
      "Charges with a faint hiss — the only warning you get.",
      "Was reportedly born from a modeling accident.",
    ],
    behavior: "Stalks the player, then detonates.",
    habitat: "Overworld · night",
    danger: 4,
    group: "hostile",
    stats: {
      hitbox: [0.6, 1.7],
      health: 20,
      attack: 0,
      xp: 5,
      spawn: "Light level 0 · surface at night",
      drops: ["Gunpowder ×2", "Music Disc (if struck by skeleton arrow)", "Creeper Head (charged only)"],
    },
  },
  {
    id: "enderman",
    name: "Enderman",
    designation: "Void Courier",
    category: "Neutral",
    temperament: "Unpredictable",
    colors: { primary: "#16121f", secondary: "#0c0a12", accent: "#6b4fd8", eyes: "#c9b7ff" },
    kind: "humanoid",
    height: 2.9,
    scale: 1.15,
    facts: [
      "Teleports short distances when observed too long.",
      "Carries blocks it should not be able to lift.",
      "Eye contact is read as a challenge.",
    ],
    behavior: "Neutral until stared at, then relentlessly hostile.",
    habitat: "The End · Overworld nights",
    danger: 4,
    group: "neutral",
    longArms: true,
    stats: {
      hitbox: [0.6, 2.9],
      health: 40,
      attack: 7,
      xp: 5,
      spawn: "Light level 0 · Overworld, Nether, the End",
      drops: ["Ender Pearl ×1"],
    },
  },
  {
    id: "skeleton",
    name: "Skeleton",
    designation: "Bone Archer",
    category: "Hostile",
    temperament: "Precise",
    colors: { primary: "#d9d6c8", secondary: "#b9b6a8", accent: "#8f8c80", eyes: "#f2f2e6" },
    kind: "humanoid",
    height: 1.8,
    scale: 1,
    facts: [
      "Fires arrows with unsettling accuracy.",
      "Burns in direct daylight.",
      "Its bones rattle a warning before it shoots.",
    ],
    behavior: "Keeps distance and fires from range.",
    habitat: "Caverns · Overworld nights",
    danger: 3,
    group: "hostile",
    stats: {
      hitbox: [0.6, 1.99],
      health: 20,
      attack: 4,
      xp: 5,
      spawn: "Light level 0 · burns above light level 11 in daylight",
      drops: ["Bone ×2", "Arrow ×2", "Bow (8.5%)"],
    },
  },
  {
    id: "zombie",
    name: "Zombie",
    designation: "The Unfinished",
    category: "Hostile",
    temperament: "Persistent",
    colors: { primary: "#4a8a5c", secondary: "#3b6e4a", accent: "#2c5338", eyes: "#101711" },
    kind: "humanoid",
    height: 1.85,
    scale: 1,
    facts: [
      "Slow, but never stops.",
      "Travels in loose groups that gather over time.",
      "Can break down doors in pursuit.",
    ],
    behavior: "Relentless melee pursuit.",
    habitat: "Almost everywhere at night",
    danger: 2,
    group: "hostile",
    stats: {
      hitbox: [0.6, 1.95],
      health: 20,
      attack: 3,
      xp: 5,
      spawn: "Light level 0 · surface at night, or any light underground",
      drops: ["Rotten Flesh ×2", "Iron Ingot (rare)", "Carrot / Potato (rare)"],
    },
  },
  {
    id: "villager",
    name: "Villager",
    designation: "Trade Architect",
    category: "Passive",
    temperament: "Curious",
    colors: { primary: "#b5865d", secondary: "#7a5b3f", accent: "#8b5a3c", eyes: "#2b2118" },
    kind: "humanoid",
    height: 1.9,
    scale: 1,
    facts: [
      "Trades crafted goods for emeralds.",
      "Changes profession based on nearby workstations.",
      "Makes a sound that is impossible to describe.",
    ],
    behavior: "Wanders, gathers, trades.",
    habitat: "Villages · all biomes",
    danger: 1,
    group: "passive",
    stats: {
      hitbox: [0.6, 1.95],
      health: 20,
      attack: 0,
      xp: 0,
      spawn: "Village structures · must have a bed and a workstation",
      drops: ["Nothing"],
    },
  },
  {
    id: "axolotl",
    name: "Axolotl",
    designation: "Pink Regenerator",
    category: "Passive",
    temperament: "Playful",
    colors: { primary: "#f2a7c3", secondary: "#e08aae", accent: "#c76d94", eyes: "#2b1530" },
    kind: "axolotl",
    height: 0.7,
    scale: 1,
    facts: [
      "Regenerates health at an alarming rate.",
      "Plays dead when hit — convincingly.",
      "Strikes nearby aquatic hostiles on sight.",
    ],
    behavior: "Swims in playful arcs.",
    habitat: "Lush caves · underground water",
    danger: 1,
    group: "passive",
    flat: true,
    stats: {
      hitbox: [0.75, 0.42],
      health: 14,
      attack: 2,
      xp: 1,
      spawn: "Lush caves · clay blocks below Y=30 in water",
      drops: ["Nothing (capture with a bucket)"],
    },
  },
  {
    id: "wolf",
    name: "Wolf",
    designation: "Loyal Companion",
    category: "Neutral",
    temperament: "Devoted",
    colors: { primary: "#c9c6bd", secondary: "#9e9a90", accent: "#6f6c64", eyes: "#2b2118" },
    kind: "quadruped",
    height: 1.2,
    scale: 1,
    facts: [
      "Bonded to the player through a single bone.",
      "Attacks anything that harms its owner.",
      "Sits — and waits — with enormous patience.",
    ],
    behavior: "Protective, pack-oriented.",
    habitat: "Forests · taiga · mountains",
    danger: 2,
    group: "neutral",
    stats: {
      hitbox: [0.6, 0.85],
      health: 20,
      attack: 4,
      xp: 1,
      spawn: "Taiga, forest, savanna, jungle · light level 7+",
      drops: ["Nothing"],
    },
  },
];

export const creatureById = (id: CreatureId) =>
  CREATURES.find((c) => c.id === id)!;

export const DANGER_SLOTS = 5;
