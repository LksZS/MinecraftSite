/**
 * A few 16×16 tiles as data-URLs, drawn once on a canvas so the login screen
 * can use real pixel art instead of flat colour. Nearest-neighbour scaling in
 * CSS keeps them crisp.
 */

type Px = (x: number, y: number) => string;

function tile(paint: Px, size = 16): string {
  if (typeof document === "undefined") return "";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingEnabled = false;
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      ctx.fillStyle = paint(x, y);
      ctx.fillRect(x, y, 1, 1);
    }
  return canvas.toDataURL("image/png");
}

function hash(x: number, y: number, seed: number) {
  const s = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
  return s - Math.floor(s);
}

/** Dirt: clumped browns with the occasional dark pebble — the classic backdrop. */
export function dirtTile(seed = 3): string {
  const clay = ["#9a7150", "#8b6547", "#a57c58", "#7d5c3d", "#b08861"];
  const pick = (v: number) => clay[Math.min(clay.length - 1, Math.floor(v * clay.length))];
  return tile((x, y) => {
    const clump = hash(Math.floor(x / 2), Math.floor(y / 2), seed);
    const grain = hash(x, y, seed + 9);
    const v = clump * 0.72 + grain * 0.28;
    if (grain > 0.965) return "#6b4c2c";
    return pick(v);
  });
}

/** Stone: the button face, grey with a light top-left bias baked in later by CSS. */
export function stoneTile(): string {
  const greys = ["#8a8a8a", "#7d7d7d", "#9c9c9c", "#707070", "#b0b0b0"];
  return tile((x, y) => {
    const clump = hash(Math.floor(x / 3), Math.floor(y / 3), 5);
    const grain = hash(x, y, 11);
    const v = clump * 0.65 + grain * 0.35;
    if (grain > 0.94) return "#636363";
    return greys[Math.min(greys.length - 1, Math.floor(v * greys.length))];
  });
}

/** Splash lines: the yellow quips that hang off the title logo. */
export const splashes = [
  "Now in 3D!",
  "Made by a fan!",
  "100% voxels!",
  "Also try the Block Lab!",
  "One more block…",
  "No diamonds? Dig deeper!",
  "Creepers are shy!",
  "Built in a browser!",
  "Say hi to the axolotl!",
  "64 bits, 16 pixels!",
  "Legally distinct!",
  "Press G. Just saying.",
];
