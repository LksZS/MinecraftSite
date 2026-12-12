import type { Metadata } from "next";
import Link from "next/link";
import { NAV_ITEMS } from "@/lib/data/nav";

export const metadata: Metadata = {
  title: "About",
  description:
    "BEYOND THE BLOCK is an independent concept experience — a study in voxel art direction, WebGL engineering and playful interaction.",
};

const STACK = [
  { name: "Next.js", detail: "App router · RSC · route handlers" },
  { name: "React Three Fiber", detail: "Declarative WebGL scene graph" },
  { name: "Three.js", detail: "Merged voxel geometry · custom GLSL" },
  { name: "GSAP + Lenis", detail: "Scroll storytelling · smooth motion" },
  { name: "Motion", detail: "Enter/exit choreography · micro-interactions" },
  { name: "Zustand", detail: "Persistent Block Lab state · undo tree" },
  { name: "Zod", detail: "Runtime validation of AI plan payloads" },
  { name: "Tailwind v4", detail: "Design tokens · type system" },
];

export default function AboutPage() {
  return (
    <main className="pt-[var(--nav-h)]">
      <section className="relative overflow-hidden px-[var(--gutter)] pb-20 pt-20 md:pt-28">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_80%_10%,rgba(122,201,67,0.1),transparent_55%)]" />
        <div className="relative">
          <div className="flex items-center gap-4">
            <span className="h-px w-8 bg-grass" />
            <span className="eyebrow">About the project</span>
          </div>
          <h1 className="display mt-8 max-w-[1100px] text-[clamp(44px,8vw,120px)] leading-[0.88]">
            A LOVING,
            <br />
            <span className="text-outline">INDEPENDENT</span> STUDY
            <br />
            OF THE <span className="text-grass">BLOCK.</span>
          </h1>
          <div className="mt-12 grid gap-10 border-t border-white/10 pt-10 md:grid-cols-[1fr_1fr]">
            <div className="prose-btb max-w-[560px] space-y-5">
              <p>
                BEYOND THE BLOCK is an independent, conceptual digital experience built around the
                cultural gravity of Minecraft — the most widely played sandbox in the world. It is
                not affiliated with Mojang or Microsoft, and it does not ship any game assets.
              </p>
              <p>
                Every environment, creature and material in this experience is generated
                procedurally in the browser: terrain from deterministic noise, textures painted on
                16×16 canvases, creatures assembled from authored box geometry. The work here is
                in art direction, systems and interaction design.
              </p>
              <p>
                The premise: what if entering a Minecraft-inspired world felt like walking into a
                gallery? Dense type, restrained palette, cinematic light — and then you realise
                every object responds to you.
              </p>
            </div>
            <div className="space-y-8">
              <Manifesto n="01" title="Make the world touchable" body="Every 3D surface has a pointer reaction, a hover state, or an effect. Nothing is a screenshot." />
              <Manifesto n="02" title="Build real tools, not demos" body="The Block Lab is a working editor with undo history, persistence and PNG export. The crafting table matches real patterns." />
              <Manifesto n="03" title="Keep it honest" body="When there is no LLM configured, the AI assistant says so and falls back to a clearly labelled local engine." />
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-white/[0.08] px-[var(--gutter)] py-16">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="eyebrow">Under the hood</span>
            <h2 className="display mt-4 text-[clamp(30px,4vw,52px)]">The stack.</h2>
          </div>
          <p className="max-w-[360px] font-body text-[13px] leading-relaxed text-white/45">
            Chosen for authoring speed and runtime discipline: zero external model downloads, all
            geometry and textures generated at runtime.
          </p>
        </div>
        <div className="mt-10 grid gap-px border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
          {STACK.map((s) => (
            <div key={s.name} className="bg-obsidian p-5">
              <p className="font-display text-[13px] text-bone">{s.name}</p>
              <p className="mt-1 font-body text-[11px] leading-relaxed text-white/40">{s.detail}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="px-[var(--gutter)] py-20">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <span className="eyebrow">The map</span>
            <h2 className="display mt-4 text-[clamp(30px,4vw,52px)] leading-tight">
              Six rooms,
              <br />
              one world.
            </h2>
          </div>
          <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
            {NAV_ITEMS.slice(1).map((item) => (
              <Link key={item.id} href={item.href} className="group flex items-center justify-between gap-6 py-5" data-cursor="link">
                <span className="flex items-baseline gap-4">
                  <span className="font-display text-[10px] tracking-[0.24em] text-white/30">{item.index}</span>
                  <span className="font-display text-xl text-white/80 transition-colors group-hover:text-grass">{item.label}</span>
                </span>
                <span className="font-display text-sm text-white/25 transition-transform group-hover:translate-x-1 group-hover:text-grass">→</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-white/[0.08] px-[var(--gutter)] py-20 text-center">
        <p className="mx-auto max-w-[760px] font-body text-[15px] leading-relaxed text-white/55">
          Minecraft is a trademark of Mojang Synergies AB. This is a non-commercial fan tribute,
          built with original code and original assets — no game files are redistributed. Creature
          geometry, block textures and biome interpretations here are all authored for this project.
        </p>

        <div className="mx-auto mt-8 max-w-[620px] border border-white/10 bg-white/[0.02] p-5 text-left">
          <p className="font-display text-[9px] tracking-[0.26em] text-grass">OPTIONAL · REAL TEXTURE PACK</p>
          <p className="mt-2.5 font-body text-[13px] leading-relaxed text-white/50">
            The blocks ship as hand-drawn pixel art. If you own the game, drop your own{" "}
            <span className="text-white/75">16×16 block PNGs</span> into{" "}
            <code className="bg-black/40 px-1.5 py-0.5 font-mono text-[11px] text-grass/90">
              public/textures/blocks/
            </code>{" "}
            and list them in that folder&apos;s <code className="font-mono text-[11px] text-white/70">manifest.json</code>.
            The 3D scenes, the atlas and the inventory icons switch over on reload — no code changes,
            and those files stay out of version control.
          </p>
        </div>
        <p className="mt-8 font-display text-[9px] tracking-[0.3em] text-white/25">BEYOND THE BLOCK · EXPLORE. CREATE. DISCOVER. · 2026</p>
      </section>
    </main>
  );
}

function Manifesto({ n, title, body }: { n: string; title: string; body: string }) {
  return (
    <div className="border-l border-white/15 pl-5">
      <p className="font-display text-[9px] tracking-[0.24em] text-grass">{n}</p>
      <p className="mt-2 font-display text-lg text-white/85">{title}</p>
      <p className="mt-1.5 max-w-[380px] font-body text-[12px] leading-relaxed text-white/45">{body}</p>
    </div>
  );
}
