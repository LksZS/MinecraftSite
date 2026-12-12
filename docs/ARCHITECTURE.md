# Architecture

```
app/                     routes, one per chapter
  page.tsx               /            Minecraft
  explore|create|survive page.tsx      chapters 02–04
  marketplace|community|get page.tsx   chapters 05–07
  login/                 title-screen shell
  api/ai-build/          build assistant endpoint
components/
  brand/                 WordMark (pixel lockup)
  layout/                nav, preloader, cursor, page transition, easter egg, chrome gate
  sections/              Hero, Chapters, ChapterHeader, WorldExplorer
  lab/                   block editor, AI assistant, starter build
  creatures/             bestiary UI
  crafting/              crafting grid UI
  three/                 R3F scenes
lib/
  data/                  nav, chapters, blocks, recipes, creatures, biomes, discover
  voxel/                 textures, merged geometry, island + biome generators
  store/                 Zustand stores
  ai/                    schema + demo planner
public/textures/blocks/  optional user texture pack (gitignored)
```

## Chapter model

`lib/data/nav.ts` is the single source of truth for the seven chapters. The top
bar renders `PRIMARY_NAV`; the spatial menu renders all of them; the homepage
`Chapters` list and the footer both derive from the same array. Adding a chapter
means one entry plus one route.

Every route opens with `ChapterHeader`, which owns the index, the eyebrow, the
display title and the accent colour, so the site reads as one publication.

## Rendering model

`components/three/SceneShell.tsx` owns every canvas. It lazily mounts, keeps the
canvas alive while on screen (no shader recompiles on scroll), pauses the loop
when off screen, and renders `WebGLFallback` without WebGL. Tone mapping is
`NeutralToneMapping` so the greens stay saturated instead of drifting olive.

## Geometry

`lib/voxel/Build.tsx` merges a `VoxelBlock[]` into one `BufferGeometry` per
block type:

- hidden faces between solid neighbours are culled
- UVs point into the 48×16 atlas column matching the face (side / top / bottom)
- a per-block hash jitter is baked into vertex colour to stop large flats banding
- one `MeshStandardMaterial` per type; the texture carries hue, the material is white

`Voxel` is the single-block variant for props.

## Textures

`lib/voxel/textures.ts`: `paintTop` / `paintSide` are pure (x,y) → colour
functions per block; `paintFace` renders a face plus nine grime pixels;
`blockAtlas` packs side/top/bottom; `blockIconDataUrl` affine-maps the atlas into
an isometric inventory icon. `loadTexturePack` optionally swaps in user PNGs
declared in `public/textures/blocks/manifest.json` and notifies subscribers.

All of it is client-only; the server holds inert `THREE.Texture` dummies.

## Brand

`components/brand/WordMark.tsx` renders glyph bitmaps to a canvas at 2×2 per
pixel with extrusion and shadow, then uses the result as a background image.
It draws after mount and reports its own size, so SSR output and hydration agree.

## State

`lib/store/lab.ts` — persisted Zustand (`btb:lab:v1`) with time travel:
`voxels` plus `history`/`future` capped at 40. `hydrated` prevents pre-snapshot paint.

## AI build assistant

`app/api/ai-build/route.ts` asks an OpenAI-compatible model for JSON, validated
with Zod. Without a key it serves `lib/ai/demo.ts` — a deterministic castle plan —
so the demo works offline. The editor frames plans by computing bounds and
choosing a camera direction that keeps the whole build in frustum.

## Motion

Lenis for smooth scroll; `whileInView` reveals; `PageTransition` masks route
changes; every scene checks `prefers-reduced-motion`.
