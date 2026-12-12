# Architecture

```
app/                 routes (App Router) + /api/ai-build
components/
  layout/            navigation, preloader, cursor, page transition, easter egg, texture-pack boot, chrome gate
  ui/                heading, magnetic button, WebGL fallback
  sections/          homepage narrative sections
  lab/               voxel editor, AI assistant, starter build
  creatures/         bestiary UI
  crafting/          crafting grid UI
  three/             R3F scenes (hero, biomes, bestiary, crafting, editor)
lib/
  data/              game facts: blocks, recipes, creatures, biomes
  voxel/             texture generation, merged-build geometry, island generators
  store/             Zustand stores (lab persistence)
  ai/                schema + demo planner
public/textures/blocks/  optional user texture pack (not in git)
```

## Rendering model

`components/three/SceneShell.tsx` owns every canvas. It lazily mounts, keeps the
canvas alive while it is on screen (so scroll-linked scenes don't recompile
shaders), pauses the loop when off screen, and renders `WebGLFallback` when
WebGL is unavailable.

## Geometry

`lib/voxel/Build.tsx` turns a `VoxelBlock[]` into one merged `BufferGeometry`
per block type:

- faces between two solid neighbours are culled (a 20×20 floor is 80 quads, not 2400)
- UVs point into the 48×16 atlas column matching the face (side / top / bottom)
- a per-block hash jitter is baked into the vertex colour, so large flats don't band
- one `MeshStandardMaterial` per type, white base colour, texture carries hue

`Voxel` is the single-block variant used for props; it keeps six materials so a
log can have a different top than its sides.

## Textures

`lib/voxel/textures.ts` is the whole art department:

1. `paintTop` / `paintSide` — pure functions from (x, y) to a colour, one per block type
2. `paintFace` — draws a face into a canvas, plus 9 grime pixels for depth
3. `blockAtlas` — packs side/top/bottom into 48×16, cached per type
4. `blockIconDataUrl` — affine-maps the atlas into an isometric 64×64 inventory icon
5. `loadTexturePack` — probes `public/textures/blocks/manifest.json`; for each
   declared block and face that exists, replaces the cached face and invalidates
   the atlas, materials and icons. `subscribeTexturePack` notifies meshes.

All of this is client-only; on the server the cache holds inert `THREE.Texture`
dummies so imports never touch `document`.

## State

`lib/store/lab.ts` is a persisted Zustand store (`btb:lab:v1`) with time-travel:
`voxels` plus `history`/`future` stacks capped at 40 entries. Hydration is
reported through a `hydrated` flag so the editor doesn't paint before the
localStorage snapshot lands.

## AI build assistant

`app/api/ai-build/route.ts` asks an OpenAI-compatible model for JSON and
validates it with Zod (`lib/ai/schema.ts`). With no key configured it serves
`lib/ai/demo.ts`, a deterministic three.js-driven castle plan, so the demo works
offline. The editor frames the generated plan by computing its bounds and
choosing a camera direction that keeps the whole build in frustum.

## The login route

`app/login/` is a self-contained title-screen pastiche that opts out of the site
chrome. `components/layout/ChromeGate.tsx` reads the pathname and unmounts the
navigation, preloader and footer for `/login`, so the screen owns the viewport.

Everything is CSS + a canvas-generated dirt tile (`app/login/pixel.ts`):

- `dirtTile` / `stoneTile` → 16×16 data-URLs, `image-rendering: pixelated`
- `.mc-panel`, `.mc-field`, `.mc-button` in `globals.css` — the bevel is two
  inset box-shadows, light top-left over dark bottom-right
- text uses Silkscreen (OFL) rather than the game's font, and every line carries
  a hard 2px black text-shadow
- skins are generated 8×8 faces, not assets

The form validates locally and then writes `btb:player` to localStorage (or
sessionStorage when "remember me" is off). No network call, no auth.

## Motion

- Lenis drives smooth scroll; sections use `whileInView` reveals
- `PageTransition` masks route changes
- Every animated scene checks `prefers-reduced-motion`
