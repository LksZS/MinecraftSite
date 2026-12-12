# Beyond the Block

An interactive, fan-made showcase for a voxel sandbox game. Everything you see is
original and authored in code — the block textures, the mob models, the world
generators, the audio-free ambience. Nothing is imported from the game.

Not affiliated with Mojang or Microsoft. No commercial use.

---

## What's inside

| Route | What it does |
| --- | --- |
| `/` | Hero scene: a floating island built from real 16×16 textures, pointer-parallax camera, scroll-to-dive, orbiting props |
| `/worlds` | Five biomes as scrollable dioramas, each with its own block palette and atmosphere |
| `/block-lab` | A persistent 3D voxel editor. Place, erase, undo/redo, export PNG, and generate plans with the AI assistant |
| `/creatures` | A bestiary of seven mobs with authentic hitboxes, health, damage, XP and drops |
| `/crafting` | A working 3×3 crafting grid with six real recipes |
| `/login` | A title-screen login shell: dirt backdrop, stone buttons, pixel font, skin picker. Local demo only — no account is created |
| `/about` | The project's position: original work, no game assets |

Easter egg: press **G** anywhere.

The login screen is deliberately chrome-free (no nav, no footer) and stores the
player name in `localStorage` (`btb:player`). The header then shows that name in
place of "Log in". It is a pastiche of the game's title screen, not an
authentication system: nothing is sent to a server and there is no password check.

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
