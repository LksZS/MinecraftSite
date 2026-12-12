# Minecraft — Independent Interactive Experience

An independent, fan-made interactive experience built around **Minecraft** — the
worlds, the building, the creatures and the community. Everything you see is
authored in code: block textures, mob models, world generators, the pixel
wordmark, all of it. No game files are redistributed.

Not affiliated with Mojang Studios or Microsoft. Minecraft is a trademark of
Mojang Synergies AB. Non-commercial.

---

## What's inside

| Route | Chapter | What it does |
| --- | --- | --- |
| `/` | **Minecraft** | The wordmark over a living voxel island; pointer-parallax camera, scroll-to-dive, then the seven chapters |
| `/explore` | **Explore** | Overworld, Nether and End as full-bleed 3D stages, plus the biomes in between |
| `/create` | **Create** | A persistent block editor with real materials, PNG export, and the experimental build assistant |
| `/survive` | **Survive** | Seven mobs at real proportions with vanilla hitbox/health/damage/drop data, and a working 3×3 crafting grid |
| `/marketplace` | **Marketplace** | What Marketplace content *is*, described; all commerce routed to official channels |
| `/community` | **Community** | Servers, mega-builds, redstone, modding — with the numbers that frame them |
| `/get` | **Get Minecraft** | Editions and platforms, linking to the official stores |
| `/login` | — | Title-screen login shell: dirt backdrop, stone buttons, pixel type, skin picker. Local only |

`/login` is chrome-free (no nav, no footer) and stores the player name in
`localStorage` (`btb:player`); the header then shows that name in place of
"Log in". It is a pastiche of the game's title screen, not an authentication
system: nothing is sent to a server and there is no password check.

## The wordmark

`components/brand/WordMark.tsx` draws the name from 5×7 bitmaps on a canvas —
2×2 per source pixel, with a block extrusion and a hard drop shadow — because
the site should read unmistakably as Minecraft without redistributing the
trademark artwork. It sizes itself from the output pixels, so the same component
serves the 24px header mark and the hero lockup.

---

## The art pipeline

Textures are generated at runtime on a canvas — 16×16 pixels each, authored
pixel by pixel in `lib/voxel/textures.ts`. They follow the game's *face grammar*
rather than copying its files:

- grass: an irregular green fringe over a dirt face, 3–5 px deep
- oak log: vertical bark grooves on the sides, concentric growth rings on the end
- diamond ore: four gem clusters embedded in speckled stone
- leaves: scattered alpha holes, no flat colour
- planks: four board rows with a dark seam

Every block type produces three faces (side / top / bottom) which are packed into
a 48×16 atlas, so an entire build renders in one draw call per material. The same
atlas feeds the isometric inventory icons in the UI.

### Using a real texture pack

If you own the game and want its actual look, you don't have to touch the code:

1. Drop square PNGs into `public/textures/blocks/`:
   ```
   grass_top.png  grass_side.png  grass_bottom.png
   stone_top.png  stone_side.png  stone_bottom.png
   ```
2. List the ids you added in `public/textures/blocks/manifest.json`:
   ```json
   { "blocks": ["grass", "stone"] }
   ```
3. Reload. The atlas, the 3D scenes, and the inventory icons all swap over.
   Missing faces fall back to the built-in art, so a partial pack works.

Ids: `grass` `dirt` `stone` `wood` `leaves` `sand` `diamond` `obsidian`
`glass` `cherry` `lava` `snow`. Details in
[`public/textures/blocks/README.md`](public/textures/blocks/README.md).

Those PNGs are gitignored on purpose — they're yours, not the repo's.

---

## The data

`lib/data/` holds the game facts the UI renders. Values are the vanilla Java
Edition 1.21 numbers, stored in blocks (1 block = 1 m) and half-hearts:

```ts
// lib/data/creatures.ts
stats: {
  hitbox: [0.6, 1.7],     // width × height, in blocks
  health: 20,             // half-hearts → 10 hearts
  attack: 0,              // creeper has no melee attack
  xp: 5,
  spawn: "Light level 0 · surface at night",
  drops: ["Gunpowder ×2", "Music Disc (if struck by skeleton arrow)", "Creeper Head (charged only)"],
}
```

`lib/data/recipes.ts` carries the six patterns as strings so `matchRecipe()`
can test a 3×3 grid directly, and `lib/data/blocks.ts` stores the physical
properties used by the 3D materials.

---

## Tech

Next 15 (App Router) · React 19 · React Three Fiber 9 · drei · three.js ·
Tailwind v4 · Motion · GSAP · Lenis · Zustand · Zod.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
```

The AI build assistant runs in demo mode when `AI_API_KEY` is unset — see
`.env.example` for the OpenAI-compatible endpoint it expects.

---

## Independence

The project exists to demonstrate the *idea* of a block world: voxel geometry,
procedural texture, and game-feel interaction. All block art, mob geometry and
copy are original work. The bundled fonts are open source. No game files,
screenshots, or logos are redistributed.
