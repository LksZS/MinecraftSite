/**
 * Chapter content. Everything here is descriptive of the real product — no
 * invented SKUs, prices, dates or features. Marketplace and Community are
 * described by what they are, with all commerce routed to official channels.
 */

export interface BuildIdea {
  title: string;
  body: string;
  material: { top: string; side: string };
}

export const MARKETPLACE_IDEAS: BuildIdea[] = [
  {
    title: "Adventure maps",
    body: "Hand-built worlds with their own rules, puzzles and stories, sold as a pack you drop straight into.",
    material: { top: "#79c05a", side: "#8b6547" },
  },
  {
    title: "Skin packs",
    body: "Character sets that change how you look, from historical kits to fully original casts.",
    material: { top: "#f2d6a2", side: "#8a6a3e" },
  },
  {
    title: "Texture packs",
    body: "Re-skins for every block and item in the game — painterly, photoreal, or deliberately 8-bit.",
    material: { top: "#c9c9c9", side: "#555555" },
  },
  {
    title: "Worlds & spawns",
    body: "Pre-generated maps — cities, islands, parkour courses — that skip the blank canvas.",
    material: { top: "#43d9d0", side: "#3f5a58" },
  },
];

export const COMMUNITY_STATS = [
  { value: "2009", label: "First public release", detail: "Classic, browser-based, one block at a time." },
  { value: "300M+", label: "Copies sold", detail: "The best-selling video game of all time." },
  { value: "∞", label: "Seeds", detail: "Every world generates from a number." },
];

export const COMMUNITY_STRANDS = [
  {
    title: "Servers",
    body: "Persistent shared worlds running everything from vanilla survival to minigames with their own economies.",
  },
  {
    title: "Builds",
    body: "Mega-projects measured in millions of blocks: cities, cathedrals, working computers.",
  },
  {
    title: "Redstone",
    body: "The game's own circuitry. Players have built calculators, clocks, and playable games inside the game.",
  },
  {
    title: "Modding",
    body: "Java Edition's openness produced entire ecosystems of tools, maps and total conversions.",
  },
];

/** Editions, described factually. Purchase links point at official channels. */
export const EDITIONS = [
  {
    id: "java",
    name: "Java Edition",
    platform: "Windows · macOS · Linux",
    tagline: "The original, and the one modders build on.",
    points: ["Infinite worlds, full modding", "Cross-play with Bedrock via Realms", "The version this project studies"],
    href: "https://www.minecraft.net/en-us/store/minecraft-java-bedrock-edition-pc",
    cta: "Official store",
    top: "#79c05a",
    side: "#4c8c2e",
  },
  {
    id: "bedrock",
    name: "Bedrock Edition",
    platform: "Windows · Xbox · PlayStation · Switch · Mobile",
    tagline: "One version, every screen, playing together.",
    points: ["Cross-platform multiplayer", "Marketplace access", "Split-screen on consoles"],
    href: "https://www.minecraft.net/en-us/store/minecraft-deluxe-collection-pc",
    cta: "Official store",
    top: "#43d9d0",
    side: "#2f7d78",
  },
  {
    id: "education",
    name: "Education Edition",
    platform: "Chromebook · Windows · iPad",
    tagline: "The classroom version.",
    points: ["Classroom management", "Lesson-ready worlds", "Licensed per seat"],
    href: "https://education.minecraft.net/",
    cta: "education.minecraft.net",
    top: "#f2d6a2",
    side: "#8a6a3e",
  },
];

export const OFFICIAL_LINKS = [
  { label: "minecraft.net", href: "https://www.minecraft.net/", note: "The official site" },
  { label: "Minecraft on Xbox", href: "https://www.xbox.com/games/minecraft", note: "Store listing" },
  { label: "Minecraft on PlayStation", href: "https://www.playstation.com/games/minecraft/", note: "Store listing" },
  { label: "Minecraft on Nintendo", href: "https://www.nintendo.com/us/store/products/minecraft-switch/", note: "Store listing" },
  { label: "Minecraft on Google Play", href: "https://play.google.com/store/apps/details?id=com.mojang.minecraftpe", note: "Android" },
  { label: "Minecraft on the App Store", href: "https://apps.apple.com/app/minecraft/id479516143", note: "iOS" },
];

export const DISCLAIMER =
  "An independent, non-commercial fan project. Not affiliated with Mojang Studios or Microsoft. Minecraft is a trademark of Mojang Synergies AB. All purchases are handled by the official channels linked above.";
