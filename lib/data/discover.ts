export type DiscoverChapterId =
  | "exploration"
  | "construction"
  | "survival"
  | "creativity"
  | "multiplayer"
  | "community";

export interface DiscoverChapter {
  id: DiscoverChapterId;
  index: string;
  eyebrow: string;
  title: string;
  body: string;
  aside: string;
  layout: "split" | "monumental" | "stack";
  stat: { value: string; label: string };
}

export const CHAPTERS: DiscoverChapter[] = [
  {
    id: "exploration",
    index: "01",
    eyebrow: "Exploration",
    title: "The map never ends.",
    body:
      "Every direction is a decision. Terrain generates ahead of you, biome by biome — from flower fields to frozen peaks — and none of it was there before you looked.",
    aside: "Procedural generation means the horizon is a promise, not a boundary.",
    layout: "split",
    stat: { value: "∞", label: "Worlds edge to edge" },
  },
  {
    id: "construction",
    index: "02",
    eyebrow: "Construction",
    title: "One block\nat a time.",
    body:
      "Architecture in this world is granular. A cathedral is just a very long list of very small decisions. Start with a single block and follow it wherever it goes.",
    aside: "No blueprints. No permissions. No final draft.",
    layout: "monumental",
    stat: { value: "1", label: "Block is enough to start" },
  },
  {
    id: "survival",
    index: "03",
    eyebrow: "Survival",
    title: "Night changes\nthe rules.",
    body:
      "Light is safety. Daylight is a resource. Survival turns a sandbox into a story about preparation — inventories, shelters, torches and the quiet arithmetic of morning.",
    aside: "Danger is what turns building into strategy.",
    layout: "stack",
    stat: { value: "09:00", label: "Minutes of daylight left" },
  },
  {
    id: "creativity",
    index: "04",
    eyebrow: "Creativity",
    title: "No wrong\nanswer.",
    body:
      "Creative mode removes the economy and leaves the intention. Redstone contraptions, pixel art, entire cities. The only metric is whether you meant it.",
    aside: "The block is simple on purpose. What you do with it is not.",
    layout: "split",
    stat: { value: "0", label: "Limits that matter" },
  },
  {
    id: "multiplayer",
    index: "05",
    eyebrow: "Multiplayer",
    title: "Built\nbetter together.",
    body:
      "Shared worlds turn construction into collaboration — server maps, cooperative projects, and a distributed architecture that grew out of a single save file.",
    aside: "The same seed, two different cities.",
    layout: "monumental",
    stat: { value: "300M+", label: "Copies, many worlds" },
  },
  {
    id: "community",
    index: "06",
    eyebrow: "Community",
    title: "The world\nbuilds itself.",
    body:
      "Mods, maps, texture packs, redstone computers and decades of tutorials. The community is not the audience — it is the second development team.",
    aside: "Every block you place is in conversation with everyone else's.",
    layout: "stack",
    stat: { value: "15", label: "Years of building" },
  },
];
