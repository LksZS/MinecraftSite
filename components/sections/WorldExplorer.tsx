"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "motion/react";
import { BIOMES, type BiomeId } from "@/lib/data/biomes";
import { cn } from "@/lib/utils";
import type { Hotspot } from "@/components/three/BiomeScene";
import SectionHeading from "@/components/ui/SectionHeading";

const BiomeScene = dynamic(() => import("@/components/three/BiomeScene"), {
  ssr: false,
  loading: () => <div className="absolute inset-0 bg-obsidian-soft" />,
});

/**
 * WORLD EXPLORER
 * Full-bleed 3D biome stage. Switching a biome re-mounts the scene group and
 * changes camera, lighting, fog and particles — a spatial cut, not a fade.
 */
export default function WorldExplorer({ standalone = false }: { standalone?: boolean }) {
  const [active, setActive] = useState<BiomeId>("overworld");
  const [prevActive, setPrevActive] = useState<BiomeId | null>(null);
  const [key, setKey] = useState(0);
  const [hotspot, setHotspot] = useState<Hotspot | null>(null);
  const [loading, setLoading] = useState(false);
  const timer = useRef<number | null>(null);
  const biome = BIOMES.find((b) => b.id === active)!;

  const change = useCallback((id: BiomeId) => {
    setActive((current) => {
      if (id === current) return current;
      setLoading(true);
      setHotspot(null);
      setPrevActive(current);
      window.setTimeout(() => {
        setKey((k) => k + 1);
        setLoading(false);
      }, 360);
      if (timer.current) window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setPrevActive(null), 1100);
      return id;
    });
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const i = BIOMES.findIndex((b) => b.id === active);
      if (e.key === "ArrowRight") change(BIOMES[(i + 1) % BIOMES.length].id);
      if (e.key === "ArrowLeft") change(BIOMES[(i - 1 + BIOMES.length) % BIOMES.length].id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, change]);

  const content = (
    <div className="relative h-full w-full overflow-hidden">
      <div className="absolute inset-0">
        <BiomeScene biome={active} transitionKey={key} onHotspot={setHotspot} />
      </div>

      <div
        className="pointer-events-none absolute inset-0 transition-[background] duration-[1400ms]"
        style={{
          background: `radial-gradient(ellipse at 30% 40%, transparent 30%, ${biome.palette.fog}cc 100%)`,
        }}
      />

      <AnimatePresence>
        {loading && (
          <motion.div
            className="pointer-events-none absolute inset-0 z-30"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
          >
            <div className="absolute inset-0 bg-obsidian-deep/60" />
            <div className="absolute inset-0 grid grid-cols-8">
              {Array.from({ length: 32 }).map((_, i) => (
                <motion.span
                  key={i}
                  className="origin-top border-[0.5px] border-grass/20 bg-obsidian-deep"
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  transition={{ duration: 0.22, delay: (i % 8) * 0.014 }}
                />
              ))}
            </div>
            <div className="absolute inset-x-0 top-1/2 flex -translate-y-1/2 justify-center">
              <span className="font-display text-[10px] tracking-[0.4em] text-grass">
                LOADING BIOME — {biome.index}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="pointer-events-none absolute left-[var(--gutter)] top-24 z-20 hidden md:block">
        <div className="flex items-center gap-3">
          <span className="h-px w-8 bg-grass" />
          <span className="eyebrow">World Explorer</span>
        </div>
        <p className="mt-3 max-w-[220px] font-body text-[11px] leading-relaxed text-white/40">
          Five biomes, five atmospheres. Choose a world, then touch the markers inside the scene.
        </p>
      </div>

      <nav
        aria-label="Biomes"
        className="absolute right-[var(--gutter)] top-1/2 z-20 hidden -translate-y-1/2 flex-col items-end gap-1 md:flex"
      >
        {BIOMES.map((b) => {
          const isActive = b.id === active;
          return (
            <button
              key={b.id}
              onClick={() => change(b.id)}
              data-cursor="link"
              data-cursor-label={b.name}
              className="group flex items-center gap-4 py-2"
              aria-current={isActive}
            >
              <span
                className={cn(
                  "font-ui text-[9px] uppercase tracking-[0.22em] transition-all duration-500",
                  isActive ? "text-grass opacity-100" : "text-white/40 opacity-0 group-hover:opacity-100",
                )}
              >
                {b.tagline}
              </span>
              <span
                className={cn(
                  "font-display text-[11px] tracking-[0.2em] transition-colors",
                  isActive ? "text-grass" : "text-white/30 group-hover:text-white/70",
                )}
              >
                {b.index}
              </span>
              <span
                className={cn(
                  "block h-px transition-all duration-500",
                  isActive ? "w-14 bg-grass" : "w-6 bg-white/20 group-hover:w-10 group-hover:bg-white/50",
                )}
              />
            </button>
          );
        })}
      </nav>

      <div className="absolute inset-x-0 bottom-0 z-20 px-[var(--gutter)] pb-8">
        <div className="grid items-end gap-6 border-t border-white/10 pt-6 md:grid-cols-[1.1fr_1fr_auto]">
          <AnimatePresence mode="wait">
            <motion.div
              key={biome.id + "-title"}
              initial={{ opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            >
              <p className="mb-2 font-display text-[10px] tracking-[0.3em] text-white/35">BIOME {biome.index} / 05</p>
              <h3 className="display text-[clamp(38px,6vw,84px)] leading-[0.9]">{biome.name}</h3>
              <p className="mt-2 font-ui text-[11px] uppercase tracking-[0.2em] text-grass">{biome.tagline}</p>
            </motion.div>
          </AnimatePresence>

          <AnimatePresence mode="wait">
            <motion.div
              key={biome.id + "-desc"}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, delay: 0.05 }}
              className="max-w-[460px]"
            >
              <p className="font-body text-[13px] leading-relaxed text-white/60">{biome.description}</p>
              <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
                {biome.stats.map((s) => (
                  <div key={s.label}>
                    <p className="font-ui text-[8px] uppercase tracking-[0.2em] text-white/30">{s.label}</p>
                    <p className="mt-0.5 font-display text-[12px] text-white/80">{s.value}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="flex items-center gap-3">
            <button
              onClick={() => change(BIOMES[(BIOMES.findIndex((b) => b.id === active) - 1 + 5) % 5].id)}
              className="flex h-12 w-12 items-center justify-center border border-white/15 font-display text-sm transition-colors hover:border-grass hover:text-grass"
              aria-label="Previous biome"
              data-cursor="link"
            >
              ←
            </button>
            <button
              onClick={() => change(BIOMES[(BIOMES.findIndex((b) => b.id === active) + 1) % 5].id)}
              className="flex h-12 w-12 items-center justify-center border border-white/15 font-display text-sm transition-colors hover:border-grass hover:text-grass"
              aria-label="Next biome"
              data-cursor="link"
            >
              →
            </button>
          </div>
        </div>

        <div className="thin-scroll mt-5 flex gap-2 overflow-x-auto pb-1 md:hidden">
          {BIOMES.map((b) => (
            <button
              key={b.id}
              onClick={() => change(b.id)}
              className={cn(
                "shrink-0 border px-3 py-2 font-ui text-[9px] uppercase tracking-[0.16em]",
                b.id === active ? "border-grass text-grass" : "border-white/15 text-white/50",
              )}
            >
              {b.index} · {b.name}
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {hotspot && (
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="glass clip-corner absolute bottom-44 left-[var(--gutter)] z-30 w-[min(320px,calc(100vw-40px))] p-5 md:bottom-48"
          >
            <div className="flex items-start justify-between">
              <span className="eyebrow">Scene marker</span>
              <button
                onClick={() => setHotspot(null)}
                className="text-white/40 transition-colors hover:text-white"
                aria-label="Close marker"
              >
                ×
              </button>
            </div>
            <p className="mt-3 font-display text-lg text-bone">{hotspot.label}</p>
            <p className="mt-2 font-body text-[12px] leading-relaxed text-white/55">{hotspot.text}</p>
            <p className="mt-4 font-display text-[9px] tracking-[0.22em] text-grass">{biome.soundscape.toUpperCase()}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  if (standalone) {
    return (
      <main className="relative pt-[var(--nav-h)]">
        <div className="relative h-[calc(100svh-var(--nav-h))] min-h-[600px]">{content}</div>
      </main>
    );
  }

  return (
    <section id="worlds" className="relative z-10 bg-obsidian">
      <div className="px-[var(--gutter)] pb-14 pt-24 md:pt-32">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <SectionHeading
            index="01"
            eyebrow="World Explorer"
            title={
              <>
                Five worlds.
                <br />
                One <span className="text-grass">worldview.</span>
              </>
            }
          />
          <p className="max-w-[360px] font-body text-[14px] leading-relaxed text-white/50">
            Each biome is a fully-rendered voxel stage with its own lighting, atmosphere, particles and
            interactive markers. Move your cursor to shift perspective. Touch a diamond to read the world.
          </p>
        </div>
      </div>

      <div className="relative h-[86svh] min-h-[620px] w-full overflow-hidden border-y border-white/[0.08] bg-obsidian-deep">
        {content}
      </div>

      <div className="grid border-b border-white/[0.08] md:grid-cols-5">
        {BIOMES.map((b) => (
          <button
            key={b.id}
            onClick={() => change(b.id)}
            data-cursor="link"
            className={cn(
              "group relative border-b border-white/[0.08] px-6 py-6 text-left transition-colors md:border-b-0 md:border-r",
              b.id === active ? "bg-grass text-obsidian" : "hover:bg-white/[0.03]",
            )}
          >
            <span className={cn("font-display text-[9px] tracking-[0.24em]", b.id === active ? "text-obsidian/60" : "text-white/30")}>
              {b.index}
            </span>
            <p className={cn("mt-2 font-display text-lg", b.id === active ? "text-obsidian" : "text-white/80")}>{b.name}</p>
            <p className={cn("mt-1 font-body text-[11px]", b.id === active ? "text-obsidian/60" : "text-white/35")}>
              {b.tagline}
            </p>
          </button>
        ))}
      </div>
    </section>
  );
}
