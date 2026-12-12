export type BiomeId = "overworld" | "cherry" | "desert" | "nether" | "end";

export interface Biome {
  id: BiomeId;
  index: string;
  name: string;
  tagline: string;
  description: string;
  palette: { sky: string; fog: string; key: string; accent: string; ground: string };
  stats: { label: string; value: string }[];
  points: { title: string; text: string }[];
  soundscape: string;
}

export const BIOMES: Biome[] = [
  {
    id: "overworld",
    index: "01",
    name: "Overworld",
    tagline: "Where every journey begins",
    description:
      "Rolling forests, stacked mountains and rivers carving through stone. The Overworld is the canvas — sunlit, alive, and full of seams to explore.",
    palette: { sky: "#0b1a12", fog: "#0f2417", key: "#fff3d6", accent: "#7AC943", ground: "#4c3423" },
    stats: [
      { label: "Elevation", value: "62 – 190" },
      { label: "Light", value: "Warm sun / soft shadow" },
      { label: "Key material", value: "Grass · Wood · Stone" },
    ],
    points: [
      { title: "Flora", text: "Oak canopies that move with the wind." },
      { title: "Terrain", text: "Floating cliffs stacked from baseline stone." },
      { title: "Water", text: "Animated shader surface catching the low sun." },
    ],
    soundscape: "Wind · leaves · distant birds",
  },
  {
    id: "cherry",
    index: "02",
    name: "Cherry Grove",
    tagline: "A slower kind of wonder",
    description:
      "Petal storms drift over pink canopies. Low fog, soft light and a silence you can almost stand inside — the contemplative corner of the world.",
    palette: { sky: "#2a1520", fog: "#3d1d2b", key: "#ffd9e6", accent: "#ffb7cf", ground: "#7b4a35" },
    stats: [
      { label: "Bloom", value: "Spring / constant" },
      { label: "Light", value: "Diffuse pastel" },
      { label: "Key material", value: "Cherry · Glass" },
    ],
    points: [
      { title: "Petals", text: "Thousands of drifting instanced particles." },
      { title: "Canopy", text: "Layered cherry blocks on living trunks." },
      { title: "Atmosphere", text: "Pink fog swallowing the horizon." },
    ],
    soundscape: "Soft breeze · petals · water",
  },
  {
    id: "desert",
    index: "03",
    name: "Desert",
    tagline: "Heat, time, and hidden temples",
    description:
      "Dunes shift in wide, warm light. Half-buried temples keep their geometry hidden until you find the right angle. Everything here is a mirage, until it isn't.",
    palette: { sky: "#2a1c10", fog: "#3d2a17", key: "#ffd08a", accent: "#FF6B35", ground: "#F2D6A2" },
    stats: [
      { label: "Heat", value: "Extreme / noon" },
      { label: "Light", value: "Hard sun / long shadow" },
      { label: "Key material", value: "Sand · Stone" },
    ],
    points: [
      { title: "Dunes", text: "Stepped voxel dunes catching rim light." },
      { title: "Temple", text: "A monumental stepped temple at the rim." },
      { title: "Sand", text: "Wind-driven particle streaks." },
    ],
    soundscape: "Dry wind · shifting sand",
  },
  {
    id: "nether",
    index: "04",
    name: "Nether",
    tagline: "Architecture of fire",
    description:
      "Obsidian pillars rise from a lava ocean. The air bends with heat and everything glows from below. Not a place to stay — a place to survive.",
    palette: { sky: "#1a0806", fog: "#2b0c07", key: "#ff9a5c", accent: "#FF6B35", ground: "#2a1210" },
    stats: [
      { label: "Temperature", value: "4 8 15 16 23 42" },
      { label: "Light", value: "Emissive lava / smoke" },
      { label: "Key material", value: "Obsidian · Lava" },
    ],
    points: [
      { title: "Lava", text: "Emissive surface with an animated crust." },
      { title: "Fortress", text: "Obsidian towers connected by bridges." },
      { title: "Embers", text: "Particles rising against gravity." },
    ],
    soundscape: "Low rumble · bubbles · fire",
  },
  {
    id: "end",
    index: "05",
    name: "The End",
    tagline: "The last architecture",
    description:
      "Broken islands suspended in a violet void. No ground, no horizon — only geometry that should not be floating, and light with no source.",
    palette: { sky: "#04060f", fog: "#0a0d20", key: "#cfd8ff", accent: "#43D9D0", ground: "#26243a" },
    stats: [
      { label: "Gravity", value: "Disputed" },
      { label: "Light", value: "Void glow / cold" },
      { label: "Key material", value: "End stone · Obsidian" },
    ],
    points: [
      { title: "Islands", text: "Suspended fragments with no visible support." },
      { title: "Pillars", text: "Monumental obsidian towers on the rim." },
      { title: "Void", text: "Deep space, stars, and strange light." },
    ],
    soundscape: "Void hum · distant chimes",
  },
];

export const biomeById = (id: BiomeId) => BIOMES.find((b) => b.id === id)!;
